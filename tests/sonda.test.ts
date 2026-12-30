import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS } from '../src/data/levels';
import { RITMO } from '../src/data/ritmo';
import type { Enemy } from '../src/sim/enemies';
import { compile } from '../src/sim/level';
import { isSolid } from '../src/sim/physics';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';

const N = LEVELS.findIndex(l => l.fila), lv = (): ReturnType<typeof compile> => compile(LEVELS[N]);
const mundo = (o = {}, diff = 1): World => new World(lv(), newRun(DIFFICULTIES[diff]), o);
/** Passos sem ninguém para atrapalhar. */
const parado = (w: World, n: number): void => { for (let k = 0; k < n; k++) { for (const e of w.enemies.items) if (e.kind !== 'chave') e.active = false; w.foeShots.clear(); w.step([noInput()]); w.sounds.length = 0; } };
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
