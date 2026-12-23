import { describe, expect, it } from 'vitest';
import { CHARS } from '../src/art/font';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { SUPREMOS } from '../src/data/supremos';
import { compile } from '../src/sim/level';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';
import { esquiva } from './esquiva';

/** Entra na luta pelo checkpoint, no estágio pedido, com o chefe já na posição de espera. */
export function luta(n: number, stage: number, diff = 1, seed = 7): World {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[diff]), { checkpoint: bossDoor(n), retry: true, god: true, seed });
  for (let k = 0; k < 60; k++) w.step([noInput()]);
  const b = w.boss!;
  for (let s = 1; s < stage; s++) { b.hp = b.maxHp * (1 - s / b.stages) - 1; w.step([noInput()]); }
  b.go('espera');
  w.god = false; w.players[0].invuln = 0;
  return w;
}
const FIGHTS = [[9, 'gaucho'], [10, 'exigente']] as const;

describe('textos dos chefes finais', () => {
  it('a fonte tem todas as letras usadas e os gritos cabem no balão', () => {
    const all = (o: unknown): string[] => (typeof o === 'string' ? [o] : Object.values(o as object).flatMap(all));
    for (const [k, s] of Object.entries(SUPREMOS)) {
      const { entrada, derrota, ...rest } = s;
      const texts = [...all(rest), ...[...entrada, ...derrota].map(l => l[1])];
      for (const t of texts) for (const c of t) expect(c === ' ' || CHARS.includes(c), `"${c}" em ${k}: ${t}`).toBe(true);
      for (const c of Object.values(s.cries)) expect(c.length, c).toBeLessThanOrEqual(24);
    }
  });
});

describe('chefes finais', () => {
  it.each(FIGHTS)('fase %i (%s): checkpoint dentro da arena, 3 estágios e luta em menos de 2 s', n => {
    const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[1]), { checkpoint: bossDoor(n), retry: true });
    let k = 0;
    while (!(w.state === 'boss' && w.bossIntro === 0) && k < 200) { w.step([noInput()]); k++; }
    expect(k).toBeLessThan(60);
    expect(w.boss!.stages).toBe(3);
    expect(LEVELS[n].final).toBe(true);
  });
  it('a barra de progresso cresce com o dano', () => {
    const w = luta(9, 1), b = w.boss!;
    expect(b.progress).toBeCloseTo(0);
    b.hp = b.maxHp / 4;
    expect(b.progress).toBeCloseTo(0.75);
  });
});

// A luta inteira de cada estágio, sem levar um golpe: nenhum ataque nem combinação é sem saída.
describe.each(FIGHTS)('dá para desviar de tudo: fase %i (%s)', n => {
  it.each([[1, 1], [2, 1], [3, 1], [3, 2]])('estágio %i, dificuldade %i', (stage, diff) => {
    const w = luta(n, stage, diff);
    const hp = w.boss!.hp;
    const r = esquiva(w, 1700, b => { b.hp = hp; });
    expect(r.t, `parou em ${r.t} no ataque "${r.end.boss!.state}" t=${r.end.boss!.t}, x=${(r.end.players[0].x - r.end.boss!.bx).toFixed(0)}, ${r.nodes} nós`).toBeGreaterThanOrEqual(1700);
  }, 60_000);
});
