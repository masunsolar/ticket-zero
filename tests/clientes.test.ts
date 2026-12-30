import { describe, expect, it } from 'vitest';
import { CUTSCENES } from '../src/data/cutscenes';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, CLIENTS, LEVELS } from '../src/data/levels';
import { parseSave } from '../src/save';
import { Cliente } from '../src/sim/bosses/cliente';
import { BUG_WARN, BUGS, type BugId } from '../src/sim/bugs';
import { compile } from '../src/sim/level';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';

const ALL = Object.keys(BUGS) as BugId[];
const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });
const run = (w: World, n: number, i: Input = noInput()): void => { for (let k = 0; k < n; k++) w.step([i]); };

/** Leva o Téo da antessala até a luta. O chefe fica parado (só `t` anda) para o teste controlar os ataques. */
function fight(n: number, still = true): { w: World; b: Cliente } {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[1]), { checkpoint: bossDoor(n), god: true });
  for (let k = 0; k < 600 && w.state !== 'boss'; k++) w.step([press({ x: 1 })]);
  run(w, 200);
  const b = w.boss as Cliente;
  expect(b).toBeInstanceOf(Cliente);
  if (still) { b.go('parado'); (b as unknown as { attack(): void }).attack = () => { /* parado */ }; }
  w.bugs.end(w); w.god = false;
  w.foeShots.clear(); w.enemies.clear();
  w.players[0].place(b.bx + 150, b.floor); w.players[0].invuln = 0;
  run(w, 5);
  return { w, b };
}
const tiles = (w: World): string => w.grid.cells.join('');
const normal = (w: World, before: string): void => {
  expect(w.bugs.kind).toBe(null);
  expect(tiles(w)).toBe(before);
  const p = w.players[0];
  expect(p.flipped).toBe(false);
  const x = p.x;
  run(w, 12, press({ x: 1 }));
  expect(p.x).toBeGreaterThan(x + 8);
};

describe('bugs impossíveis', () => {
  it.each(ALL)('%s: avisa antes e volta ao normal sozinho, sem ferir quem está parado', k => {
    const { w } = fight(7), before = tiles(w);
    w.bugs.start(w, k);
    run(w, BUG_WARN - 2);
    expect(w.bugs.on(k)).toBe(false);
    expect(tiles(w)).toBe(before);
    run(w, 5);
    expect(w.bugs.on(k)).toBe(true);
    run(w, BUGS[k].steps + 60);
    if (k !== 'planilha') expect(w.run.stats.deaths).toBe(0);
    normal(w, before);
  });
  it.each(ALL)('%s: morrer, vencer ou recomeçar desfaz na hora', k => {
    const { w } = fight(9), before = tiles(w), p = w.players[0];
    w.bugs.start(w, k); run(w, BUG_WARN + 20);
    p.kill(w);
    expect(w.bugs.kind).toBe(null);
    expect(p.flipped).toBe(false);
    run(w, 140);
    normal(w, before);
    w.bugs.start(w, k); run(w, BUG_WARN + 20);
    w.boss!.hp = 0; run(w, 30);
    expect(w.state).toBe('clear');
    expect(w.bugs.kind).toBe(null);
    expect(tiles(w)).toBe(before);
    expect(new World(w.level, w.run).bugs.kind).toBe(null);
  });
  it('controles invertidos trocam os lados; no teto dá para andar e pular', () => {
    const { w, b } = fight(7), p = w.players[0];
    w.bugs.start(w, 'invertido'); run(w, BUG_WARN + 2);
    const x = p.x; run(w, 10, press({ x: 1 }));
    expect(p.x).toBeLessThan(x);
    w.bugs.start(w, 'gravidade'); run(w, BUG_WARN + 80);
    expect(p.flipped && p.grounded).toBe(true);
    const top = p.y; expect(top).toBeLessThan(b.floor - 120);
    w.step([press({ jump: true, jumpPressed: true })]); run(w, 10, press({ jump: true }));
    expect(p.y).toBeGreaterThan(top + 20);
  });
  it('tela travada congela o mundo e volta em câmera lenta', () => {
    const { w } = fight(7);
    w.bugs.start(w, 'travado'); run(w, BUG_WARN + 2);
    const t = w.tick; run(w, 20); expect(w.tick).toBe(t);
    run(w, 60); const u = w.tick; run(w, 40); expect(w.tick - u).toBe(20);
  });
  it('voando com o Touro Alado a gravidade invertida não pega', () => {
    const { w } = fight(7), p = w.players[0];
    p.drink(w, 'asas');
    w.bugs.start(w, 'gravidade'); run(w, BUG_WARN + 30);
    expect(p.flipped).toBe(false);
  });
});

describe('clientes', () => {
  const N = [7, 8, 9, 10];
  it('são quatro, antes da última fase, e cada fase tem sua cena', () => {
    expect(CLIENTS).toEqual([7, 10]);
    expect(CUTSCENES).toHaveLength(LEVELS.length + 1);
    // A entrada de cada um tem o pedido; a derrota é mostrada na cena seguinte.
    for (const n of N) {
      expect(CUTSCENES[n].some(s => !s.end && s.title?.startsWith('TICKET #'))).toBe(true);
      expect(CUTSCENES[n + 1][0]).toMatchObject({ end: true, title: expect.stringMatching(/FECHADO$/) });
    }
  });
  it.each(N)('fase %i: janela de erro segura tiro, vira plataforma e fecha no OK', n => {
    const { w, b } = fight(n), p = w.players[0];
    (b as unknown as { addBlock(k: string, x: number, y: number): void }).addBlock('janela', p.x + 70, b.floor);
    run(w, 60);
    const s = w.surfaces.find(q => q.on && Math.abs(q.x + q.w / 2 - p.x - 70) < 1)!;
    expect(s).toBeTruthy();
    const hp = b.hp;
    run(w, 90, press({ fire: true, y: 1 })); // deitado: acerta o botão
    expect(s.on).toBe(false);
    expect(b.hp).toBeGreaterThanOrEqual(hp - 40);
  });
  it.each(N)('fase %i: "faz pra mim?" ignorado cura o chefe', n => {
    const { w, b } = fight(n);
    w.god = true; b.hp = b.maxHp * 0.9;
    b.go('faz'); run(w, 45);
    expect(b.task).toBeTruthy();
    b.task!.t = b.task!.max - 1; b.task!.done = 0; b.task!.spots.forEach(s => { s.x = -999; });
    if (b.task!.id === 'leitor') w.players[0].place(b.bx + 20, b.floor);
    b.go('parado'); run(w, 2);
    expect(b.task).toBe(null);
    expect(b.hp).toBeGreaterThan(b.maxHp * 0.95);
  });
  it('cumprir as amostras na ordem carrega o especial e não cura', () => {
    const { w, b } = fight(9), p = w.players[0];
    b.go('faz'); run(w, 45); b.go('parado');
    expect(b.task!.id).toBe('amostras');
    const hp = b.hp, spots = b.task!.spots.map(s => s.x);
    p.s.charge = 0; w.god = true;
    p.place(spots[2], b.floor); run(w, 2); expect(b.task!.done).toBe(0); // fora de ordem não vale
    for (const x of spots) { p.place(x, b.floor); run(w, 2); }
    expect(b.task).toBe(null);
    expect(p.s.charge).toBeGreaterThanOrEqual(50);
    expect(b.hp).toBe(hp);
  });
  it('Minutinho volta uma vez antes de cair; a Gestora tem três estágios', () => {
    const a = fight(8); a.b.hp = 0; run(a.w, 3);
    expect(a.w.state).toBe('boss'); expect(a.b.hp).toBeGreaterThan(0);
    run(a.w, 20); a.b.hp = 0; run(a.w, 3);
    expect(a.w.state).toBe('clear');
    const g = fight(10);
    expect(g.b.stages).toBe(3);
    g.b.hp = g.b.maxHp * 0.6; run(g.w, 2); expect(g.b.stage).toBe(2);
    g.b.hp = g.b.maxHp * 0.3; run(g.w, 2); expect(g.b.stage).toBe(3);
  });
  it('save antigo: quem estava na última fase continua nela', () => {
    expect(parseSave('{"reached":4}').reached).toBe(12);
    expect(parseSave('{"reached":3}').reached).toBe(5);
    expect(parseSave('{"reached":8,"version":2,"finished":true}').reached).toBe(13);
    expect(parseSave('{"reached":8,"version":2}').reached).toBe(12);
    expect(parseSave('{"reached":4,"version":2}').reached).toBe(7);
    expect(parseSave('{"reached":11,"version":3}').reached).toBe(15);
    expect(parseSave('{"reached":14,"version":4}').reached).toBe(15);
    expect(parseSave('{"reached":10,"version":4}').reached).toBe(10);
    expect(parseSave('{"reached":11,"version":5}').reached).toBe(11);
    expect(parseSave('{"reached":3,"version":4}').reached).toBe(3);
  });
});
