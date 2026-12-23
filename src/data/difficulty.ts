import type { Difficulty, Run } from '../sim/types';

export const DIFFICULTIES: Difficulty[] = [
  { id: 'estagiario', name: 'ESTAGIÁRIO', desc: '5 VIDAS, CADA UMA AGUENTA 2 TOQUES. CLIENTES CALMOS.',
    lives: 5, hits: 2, continues: 9, speed: 0.8, wait: 1.35, bossHp: 0.75, score: 0.5 },
  { id: 'analista', name: 'ANALISTA', desc: '3 VIDAS. UM TOQUE E JÁ ERA.',
    lives: 3, hits: 1, continues: 3, speed: 1, wait: 1, bossHp: 1, score: 1 },
  { id: 'sexta', name: 'SEXTA ÀS 17H59', desc: '3 VIDAS, 1 CONTINUE. TODO MUNDO TEM PRESSA.',
    lives: 3, hits: 1, continues: 1, speed: 1.25, wait: 0.7, bossHp: 1.3, score: 2 },
];

export function newRun(diff: Difficulty, konami = false, coop = false): Run {
  const p = (): Run['players'][number] => ({ lives: konami ? 30 : diff.lives, weapon: 'G' });
  return {
    diff, konami, score: 0, continues: diff.continues,
    players: coop ? [p(), p()] : [p()],
    stats: { kills: 0, shots: 0, hits: 0, deaths: 0, steps: 0, continues: 0 },
  };
}
