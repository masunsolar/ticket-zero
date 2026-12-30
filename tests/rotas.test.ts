/** Os três jeitos novos de jogar: salas de frente e água (a subida usa as mesmas provas das outras fases). */
import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS as FASES } from '../src/data/levels';
import { TILE } from '../src/sim/const';
import { compile, type FoeSpec } from '../src/sim/level';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';
import { esquiva } from './esquiva';
import { luta } from './lutas';

const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });

describe('salas de frente', () => {
  const tunel = FASES.find(d => d.dir === 'frente')!;
  const parado = (sec: number, d = tunel): World => {
    const w = new World(compile(d), newRun(DIFFICULTIES[1]), sec ? { checkpoint: sec - 1 } : {}), p = w.players[0]; // a sala 0 não tem checkpoint
    for (let k = 0; k < 170; k++) { p.invuln = 60; w.step([noInput()]); }
    return w;
  };
  // Só peças que são função pura do tick: a busca clona o mundo, mas não o estado interno das peças.
  // As demais (garra, queda) têm prova própria em armadilhas.test.ts.
  const PURAS = ['viga', 'rolo'];
  it.each(tunel.sections.flatMap((s, i) => (s.props?.some(q => PURAS.includes(q.t)) ? [i] : [])))('sala %i: com uma câmera atirando, dá para passar 20 segundos sem levar golpe', sec => {
    const sections = tunel.sections.map(s => ({ ...s, foes: [], props: s.props?.filter(q => PURAS.includes(q.t)), arena: s.arena && [[['vigia', 11, 5.6]]] as FoeSpec[][] }));
    const w = parado(sec, { ...tunel, sections });
    w.players[0].invuln = 0;
    expect(w.arena).not.toBeNull();
    expect(esquiva(w, 1200).t).toBeGreaterThanOrEqual(1200);
  }, 60_000);
  it('limpar a sala abre a porta e leva à próxima, sem deixar o jogador preso', () => {
    const w = parado(0), p = w.players[0];
    for (let k = 0; k < 2000 && w.cam.x < 480; k++) { for (const e of w.enemies.items) if (e.active) w.killEnemy(e); w.step([noInput()]); }
    expect([w.cam.x, w.door, Math.round(p.x), p.y]).toEqual([480, 0, 720, 224]);
  });
});
it.each(FASES.flatMap((d, n) => (d.dir === 'up' ? [n] : [])))('fase %i, vertical: o chefe aparece inteiro para quem chega andando', n => {
  const { cam, level } = luta(n);
  expect(cam.y).toBe(level.boss.y);
});
describe('água', () => {
  const lago = (): { w: World; p: World['players'][0] } => {
    const w = new World(compile(FASES.find(d => d.name === 'JARDIM ALAGADO')!), newRun(DIFFICULTIES[1]), {}), p = w.players[0];
    p.place(12 * TILE, 15 * TILE); p.invuln = 0;
    return { w, p };
  };
  it('deitar na água mergulha: o tiro passa por cima', () => {
    for (const y of [0, 1]) {
      const { w, p } = lago();
      for (let k = 0; k < 60; k++) { for (const e of w.enemies.items) e.active = false; if (k === 20) w.foeShot('papel', p.x + 40, p.y - (y ? 5 : 14), -2, 0); w.step([press({ y })]); }
      expect(p.alive, y ? 'mergulhado' : 'em pé').toBe(y === 1);
    }
  });
});
