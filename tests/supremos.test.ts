import { describe, expect, it } from 'vitest';
import { CHARS } from '../src/art/font';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { SUPREMOS } from '../src/data/supremos';
import { compile } from '../src/sim/level';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';
import { luta } from './lutas';

const FIGHTS = [[13, 'gaucho'], [14, 'exigente']] as const;

describe('textos dos chefes finais', () => {
  it('a fonte tem todas as letras usadas e os gritos cabem no balão', () => {
    const all = (o: unknown): string[] => (typeof o === 'string' ? [o] : Object.values(o as object).flatMap(all));
    for (const [k, s] of Object.entries(SUPREMOS)) {
      const { entrada, derrota, ...rest } = s, fusao = 'fusao' in s ? s.fusao : [];
      const texts = [...all({ ...rest, fusao: '' }), ...[...entrada, ...derrota, ...fusao].map(l => l[1])];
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
    const w = luta(13, 1), b = w.boss!;
    expect(b.progress).toBeCloseTo(0);
    b.hp = b.maxHp / 4;
    expect(b.progress).toBeCloseTo(0.75);
  });
});
