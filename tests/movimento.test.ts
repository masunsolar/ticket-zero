import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS } from '../src/data/levels';
import { RITMO } from '../src/data/ritmo';
import { FEEL, TILE } from '../src/sim/const';
import { compile } from '../src/sim/level';
import { T } from '../src/sim/physics';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';

const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });
const run = (w: World, n: number, i: Input = noInput()): void => { for (let k = 0; k < n; k++) w.step([i]); };
/** Fase 1 sem inimigos, no chão liso do começo. */
function world(diff = 1): World {
  const w = new World({ ...compile(LEVELS[0]), foes: [] }, newRun(DIFFICULTIES[diff]));
  run(w, 70);
  return w;
}
const SLIDE = press({ y: 1, jump: true, jumpPressed: true });

describe('deslize', () => {
  it('no chão firme, baixo + pulo desliza rápido e baixo, e termina sozinho', () => {
    const w = world(), p = w.players[0], x = p.x;
    w.step([SLIDE]);
    expect(p.slide).toBeGreaterThan(0);
    run(w, 3);
    expect(p.hurt.h).toBeLessThan(10);
    expect(p.y).toBe(14 * TILE);
    run(w, FEEL.slideSteps + 5);
    expect(p.x - x).toBeGreaterThan(70);
    expect([p.slide, p.h]).toEqual([0, 26]);
  });
  it('na plataforma de atravessar, o mesmo comando desce', () => {
    const w = world(), p = w.players[0];
    for (let c = 2; c < 9; c++) w.grid.set(c, 10, T.ONEWAY);
    p.place(5 * TILE, 10 * TILE); run(w, 3);
    w.step([SLIDE]); run(w, 8);
    expect(p.slide).toBe(0);
    expect(p.y).toBeGreaterThan(10 * TILE + 4);
  });
  it('passa por um vão de um bloco onde em pé não cabe, e nunca fica preso lá dentro', () => {
    for (const [len, wall] of [[8, false], [8, true]] as const) {
      const w = world(), p = w.players[0];
      for (let c = 7; c < 7 + len; c++) for (let r = 8; r < 13; r++) w.grid.set(c, r, T.SOLID);
      if (wall) w.grid.set(14, 13, T.SOLID); // beco sem saída: tem de voltar
      run(w, 60, press({ x: 1 }));
      expect(p.x).toBeLessThan(7 * TILE);
      w.step([press({ x: 1, y: 1, jump: true, jumpPressed: true })]);
      run(w, 160);
      expect(p.h).toBe(26);
      if (wall) expect(p.x).toBeLessThan(7 * TILE + 5); else expect(p.x).toBeGreaterThan(15 * TILE - 6);
    }
  });
  it('morrer deslizando devolve o corpo normal', () => {
    const w = world(), p = w.players[0];
    w.step([SLIDE]); p.kill(w); run(w, 80);
    expect([p.alive, p.slide, p.h]).toEqual([true, 0, 26]);
  });
});

describe('parry', () => {
  /** Tiro parado na frente do Téo no ar; `at` = passo em que o pulo é apertado de novo. */
  const jump = (kind: 'rosa' | 'tinta', again: boolean): World => {
    const w = world(), p = w.players[0];
    p.s.charge = 0; p.invuln = 0;
    w.step([press({ jump: true, jumpPressed: true })]); run(w, 14, press({ jump: true }));
    w.foeShot(kind, p.x + 24, p.y - 12, -2, 0);
    if (again) w.step([press({ jump: true, jumpPressed: true })]);
    run(w, 14, press({ jump: true }));
    return w;
  };
  it('pulo no ar rebate o rosa: some o tiro, dá impulso e carrega o especial', () => {
    const w = jump('rosa', true), p = w.players[0];
    expect(p.alive).toBe(true);
    expect(p.s.charge).toBe(25);
    expect(w.foeShots.count()).toBe(0);
  });
  it('sem apertar, ou se o tiro não for rosa, o toque fere', () => {
    expect(jump('rosa', false).players[0].alive).toBe(false);
    expect(jump('tinta', true).players[0].alive).toBe(false);
  });
});

describe('ritmo', () => {
  it('nenhum trecho lateral passa do limite de distância entre checkpoints por muito', () => {
    LEVELS.filter(l => l.dir === 'right' && !l.final).forEach(l => {
      const lv = compile(l), xs = [lv.start.x, ...lv.checkpoints.map(c => c.x), lv.boss.x].map(x => x / TILE);
      // Uma fila travada inteira pode ficar entre o limite e o próximo chão calmo.
      for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], `${l.name} ${xs[i - 1]}`).toBeLessThan(RITMO.checkpoint + 60);
      expect([...xs].sort((a, b) => a - b)).toEqual(xs);
    });
  });
  it('a dificuldade muda a quantidade de inimigos', () => {
    const alive = (d: number): number => {
      const w = new World(compile(LEVELS[0]), newRun(DIFFICULTIES[d]), { god: true });
      return (w as unknown as { foeDone: boolean[] }).foeDone.filter(x => !x).length;
    };
    expect(alive(0)).toBeLessThan(alive(1));
    expect(RITMO.inimigos.sexta).toBeGreaterThan(1);
  });
  it('inimigo que nasce em cima do Téo pisca sem ferir até ele sair', () => {
    const w = world(), p = w.players[0];
    const e = (w as unknown as { enter(f: object): { born: number } }).enter({ kind: 'matricial', x: p.x, y: p.y, param: '' });
    p.invuln = 0;
    run(w, 120);
    expect(p.alive).toBe(true);
    expect(e.born).toBeGreaterThan(0);
    run(w, 40, press({ x: 1 }));
    expect(e.born).toBe(0);
  });
});
