import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS } from '../src/data/levels';
import { RITMO } from '../src/data/ritmo';
import type { Enemy } from '../src/sim/enemies';
import { compile } from '../src/sim/level';
import { luta } from './lutas';
import { isSolid } from '../src/sim/physics';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';

const N = LEVELS.findIndex(l => l.fila), lv = (): ReturnType<typeof compile> => compile(LEVELS[N]);
const mundo = (o = {}, diff = 1): World => new World(lv(), newRun(DIFFICULTIES[diff]), o);
/** Passos sem ninguém para atrapalhar. */
const parado = (w: World, n: number): void => { for (let k = 0; k < n; k++) { for (const e of w.enemies.items) if (e.kind !== 'chave' && e.kind !== 'travado') e.active = false; for (const e of w.enemies.items) if (e.kind === 'travado') e.t = 0; w.foeShots.clear(); w.step([noInput()]); w.sounds.length = 0; } };
/** Entra na sala de número `i` da fase, a partir do checkpoint dela. */
function sala(kind: string): World {
  const l = lv(), a = l.arenas.findIndex(z => z.waves.flat().some(f => f.kind === kind));
  const w = mundo({ checkpoint: l.checkpoints.findIndex(k => k.x >= l.arenas[a].x) });
  w.players[0].place(l.arenas[a].x + 110, 224);
  parado(w, 60);
  expect(w.arena).not.toBeNull();
  return w;
}
const chaves = (w: World): Enemy[] => w.enemies.items.filter(e => e.active && e.kind === 'chave').sort((a, b) => +a.param - +b.param);
const aciona = (w: World, id: number): void => { const e = chaves(w)[id]; for (let k = 0; k < 3; k++) { e.t = 10; w.damage(e, 1); } };

describe('fila de chamados', () => {
  it('sobe sozinha, no ritmo da dificuldade, e desce ao atender', () => {
    const sobe = DIFFICULTIES.map((d, i) => { const w = mundo({}, i); parado(w, 200); expect(w.sonda!.fila).toBeCloseTo(200 / RITMO.fila[d.id], 2); return w.sonda!.fila; });
    expect(sobe[0]).toBeLessThan(sobe[1]); expect(sobe[1]).toBeLessThan(sobe[2]);
    const w = mundo(); w.sonda!.fila = 0.5;
    w.killEnemy(w.spawn('urgente', 200, 224));
    expect(w.sonda!.fila).toBeCloseTo(0.5 - RITMO.atendido);
  });
  it('cheia, custa uma vida e volta ao checkpoint com a barra zerada', () => {
    const w = mundo({ checkpoint: 0 }), p = w.players[0], at = w.level.checkpoints[0];
    p.place(at.x + 60, 224); parado(w, 5);
    p.s.cafe = true; p.hits = 3; p.invuln = 100; // nada disso segura uma fila estourada
    w.sonda!.fila = 1; parado(w, 1);
    expect([p.alive, p.s.lives]).toEqual([false, 2]);
    parado(w, 75);
    expect([p.alive, p.x, w.checkpoint]).toEqual([true, at.x, 0]);
    expect(w.sonda!.fila).toBeLessThan(0.01);
  });
  it('morrer de outro jeito e usar continue também zeram; as outras fases não têm fila', () => {
    const w = mundo(), p = w.players[0]; w.sonda!.fila = 0.9; p.kill(w); parado(w, 75);
    expect(w.sonda!.fila).toBeLessThan(0.01);
    w.sonda!.fila = 0.9;
    expect(new World(lv(), w.run, { checkpoint: 0 }).sonda!.fila).toBe(0);
    expect(new World(compile(LEVELS[0]), w.run).sonda).toBeNull();
  });
  it('fica parada em sala travada', () => {
    const w = sala('chave'), f = w.sonda!.fila; parado(w, 100);
    expect(w.sonda!.fila).toBe(f);
  });
  it('F5 limpa os inimigos comuns da tela e poupa o mini-chefe', () => {
    const w = mundo(), x = w.cam.x + 300;
    const [a, b, m, fora] = [w.spawn('urgente', x, 224), w.spawn('jato', x, 224), w.spawn('balanceador', x, 224), w.spawn('urgente', w.cam.x + 560, 224)];
    w.pickup(w.players[0], 'F5');
    expect([a, b, m, fora].map(e => e.active)).toEqual([false, false, true, true]);
    expect(w.players[0].s.weapon).toBe('G');
  });
});

describe('ordem dos serviços', () => {
  it('na ordem do painel, religa os três, alivia a fila e abre a sala', () => {
    const w = sala('chave'), o = w.sonda!; o.fila = 0.9;
    for (const id of o.ordem) aciona(w, id);
    expect(o.feitos).toBe(3); expect(o.fila).toBe(0);
    parado(w, 3); expect(w.arena).toBeNull();
  });
  it('fora de ordem, dá choque com aviso e recomeça só a sala', () => {
    const w = sala('chave'), o = w.sonda!, p = w.players[0], cp = w.checkpoint;
    aciona(w, o.ordem[0]); expect(o.feitos).toBe(1);
    aciona(w, o.ordem[2]); expect(o.feitos).toBe(0);
    expect(chaves(w).every(e => e.state === 0)).toBe(true);
    let k = 0; p.invuln = 0;
    while (p.alive && k < 300) { parado(w, 1); k++; }
    expect(k).toBeGreaterThan(45); expect(k).toBeLessThan(70);
    parado(w, 400);
    expect([w.arena !== null, w.checkpoint, o.choque]).toEqual([true, cp, 0]);
    for (const id of o.ordem) aciona(w, id);
    expect(o.feitos).toBe(3);
  });
  it('dá para pular as descargas; tiro perdido e "reiniciar" não acionam nada', () => {
    const w = sala('chave'), o = w.sonda!, p = w.players[0];
    for (let k = 0; k < 5; k++) { w.damage(chaves(w)[o.ordem[1]], 1); parado(w, 90); }
    for (let k = 0; k < 5; k++) w.damage(chaves(w)[o.ordem[1]], 1); // rajada num instante só
    w.reboot();
    expect([o.choque, chaves(w).length]).toEqual([0, 3]);
    aciona(w, o.ordem[1]);
    for (let k = 0; k < 300; k++) { p.invuln = 0; const j = k % 96; for (const e of w.enemies.items) if (e.kind !== 'chave') e.active = false; w.step([{ ...noInput(), jumpPressed: j === 45, jump: j >= 45 && j < 70 }]); }
    expect(p.alive).toBe(true);
  });
  it.each(['G', 'M', 'S', 'L', 'F'] as const)('a arma %s aciona a chave com tiros de verdade', arma => {
    const w = sala('chave'), o = w.sonda!, p = w.players[0], c = chaves(w)[0]; w.god = true;
    (o.ordem as number[]).splice(0, 3, 0, 1, 2);
    p.place(c.x - 34, c.y); p.dir = 1; p.s.weapon = arma;
    let k = 0;
    for (; k < 400 && !o.feitos; k++) { for (const e of w.enemies.items) if (e.kind !== 'chave') e.active = false; w.step([{ ...noInput(), fire: true, firePressed: k % 8 === 0 }]); }
    expect(o.feitos).toBe(1); expect(o.choque).toBe(0);
  });
  it('a ordem muda de partida para partida', () => {
    expect(new Set(Array.from({ length: 30 }, (_, seed) => mundo({ seed }).sonda!.ordem.join())).size).toBe(6);
  });
});

describe('conexão esgotada', () => {
  it('nunca fecha em cima do Téo', () => {
    const w = mundo({ god: true }), s = w.level.props.find(q => q.t === 'timeout')!, p = w.players[0];
    let fechou = 0;
    for (let k = 0; k < 500; k++) { w.cam.x = s.x * 16 - 200; p.place(s.x * 16 + 8, 224); parado(w, 1); if (isSolid(w.grid.at(s.x, 13))) fechou++; }
    expect(fechou).toBe(0);
    p.place(s.x * 16 - 60, 224); parado(w, 200);
    expect(isSolid(w.grid.at(s.x, 13)) || w.tick % 210 < 90).toBe(true);
  });
});

describe('TSPrint', () => {
  const trava = (): World => { const w = sala('travado'); w.god = true; return w; };
  const solidas = (w: World): number => { const x = w.level.arenas.at(-1)!.x / 16; let n = 0; for (let c = x; c < x + 32; c++) for (let r = 0; r < 14; r++) if (isSolid(w.grid.at(c, r))) n++; return n; };
  const roda = (w: World, n: number): void => { for (let k = 0; k < n; k++) { w.foeShots.clear(); w.step([noInput()]); w.sounds.length = 0; } };
  it('a esteira empurra o Téo; o trabalho cai com aviso, anda nela e vira bloco; quebrar devolve o espaço', () => {
    const w = trava(), p = w.players[0]; p.place(w.cam.x + 300, 224); const x = p.x; parado(w, 60); expect(p.x).toBeLessThan(x - 30);
    p.place(w.cam.x + 400, 224);
    const j = w.spawn('trabalho', w.cam.x + 300, 56); parado(w, 0);
    for (let k = 0; k < 40; k++) { w.step([noInput()]); expect(j.state).toBe(0); }
    for (let k = 0; k < 300 && j.state < 3; k++) w.step([noInput()]);
    expect([j.state, solidas(w)]).toEqual([3, 4]); expect(j.x).toBeLessThan(w.cam.x + 260);
    for (let k = 0; k < 5; k++) w.damage(j, 1);
    expect([j.active, solidas(w)]).toEqual([false, 0]);
  });
  it('não vira bloco em cima do Téo', () => {
    const w = trava(), p = w.players[0], j = w.spawn('trabalho', w.cam.x + 420, 56);
    for (let k = 0; k < 350; k++) { p.place(j.x, 224); w.step([noInput()]); }
    expect(j.state).toBe(2); expect(solidas(w)).toBe(0);
  });
  it('só passa quem destrói o trabalho travado e religa o serviço; nada fica para trás', () => {
    const w = trava(), t = w.enemies.items.find(e => e.kind === 'travado' && e.active) ?? w.spawn('travado', w.cam.x + 440, 224); t.arena = true;
    roda(w, 700); expect(w.arena).not.toBeNull();
    w.damage(t, 999); expect(solidas(w)).toBe(0);
    roda(w, 120); expect(w.arena).not.toBeNull(); expect(w.belt).toBeGreaterThan(0);
    const c = chaves(w)[0]; expect(c.param).toBe('ts');
    for (let k = 0; k < 3; k++) { c.t = 10; w.damage(c, 1); }
    roda(w, 3);
    expect(w.arena).toBeNull(); expect(w.belt).toBeLessThan(0);
    expect(new World(lv(), w.run, { checkpoint: w.checkpoint }).belt).toBeGreaterThan(0); // continue religa tudo do zero
  });
});

describe('chefe em 2 formas', () => {
  const passo = (w: World, n: number): void => { for (let k = 0; k < n; k++) { w.step([noInput()]); w.sounds.length = 0; } };
  it('só o LED vermelho leva dano; no TSPrint, só a bandeja aberta', () => {
    const w = luta(N), b = w.boss!; w.god = true;
    b.go('cabos'); passo(w, 1);
    expect(b.boxes.map(h => h.weak).filter(Boolean)).toHaveLength(1);
    b.go('espera'); passo(w, 1);
    expect(b.boxes.map(h => h.weak)).toEqual([false, true, true, true]);
    b.startAt(2, w); passo(w, 82);
    expect([b.state, b.boxes.filter(h => h.on && h.weak).length]).toEqual(['bandeja', 1]);
    b.go('laudos'); passo(w, 1);
    expect(b.boxes.some(h => h.on && h.weak)).toBe(false);
  });
  it('a Sonda cai, "resolvido!" fica 2 segundos, o TSPrint levanta; só ele encerra a fase', () => {
    const w = luta(N), b = w.boss!; w.god = true;
    w.foeShot('pacote', w.cam.x + 200, 100, 0, 0);
    b.hp = 0; passo(w, 1);
    expect([w.state, b.form, b.name, b.state, w.foeShots.count()]).toEqual(['boss', 2, 'TSPRINT', 'resolvido', 0]);
    passo(w, 118); expect(b.state).toBe('resolvido');
    passo(w, 3); expect(b.state).toBe('levanta');
    expect(b.progress).toBeCloseTo(0.5);
    passo(w, 90); b.hp = 0; passo(w, 2);
    expect(w.state).toBe('clear');
  });
  it('continue volta direto na forma em que caiu', () => {
    const w = luta(N, 2);
    expect([w.boss!.form, w.boss!.hp]).toEqual([2, w.boss!.maxHp]);
  });
  it('pacote apagado não fere; aceso, fere', () => {
    const w = luta(N), p = w.players[0], tiro = (life: number): boolean => { p.invuln = 0; w.foeShots.clear(); w.foeShot('pacote', p.x, p.y - 12, 0, 0); for (const s of w.foeShots.items) if (s.active) s.life = life; passo(w, 1); return p.alive; };
    expect(tiro(60)).toBe(true); expect(tiro(20)).toBe(false);
  });
  it('cópias têm limite e acabam; cair em cima de um atolamento não prende', () => {
    const w = luta(N, 2), p = w.players[0]; w.god = true; w.boss!.go('bandeja');
    w.spawn('copia', w.cam.x + 300, 224); let max = 0;
    for (let k = 0; k < 1500; k++) { w.boss!.t = 0; passo(w, 1); max = Math.max(max, w.enemies.items.filter(e => e.active && e.kind === 'copia').length); }
    expect(max).toBeGreaterThan(1); expect(max).toBeLessThanOrEqual(4);
    p.place(w.cam.x + 100, 224); w.boss!.go('bandeja');
    const j = w.spawn('trabalho', w.cam.x + 200, 56); for (let k = 0; k < 200; k++) { w.boss!.t = 0; passo(w, 1); }
    expect(j.state).toBe(3);
    p.x = j.x; w.sonda!.renasceu(w); expect(j.active).toBe(false); expect(isSolid(w.grid.atPx(p.x, 215))).toBe(false);
  });
});
