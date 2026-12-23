/** Um arquivo de teste por fase: o Vitest roda arquivos em paralelo. */
import { expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { compile } from '../src/sim/level';
import { World } from '../src/sim/world';
import { Bot } from './bot';

/** Joga até derrotar o chefe. `god` falso com vidas repostas prova que morrer em qualquer ponto não prende o jogador. */
function joga(n: number, diff: number, god: boolean): void {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[diff]), { god });
  const bot = new Bot();
  let steps = 0;
  const log = (): string => `passo ${steps} x=${(w.players[0].x / 16).toFixed(1)} y=${(w.players[0].y / 16).toFixed(1)} estado=${w.state} quedas=${w.run.stats.deaths} arena=${JSON.stringify(w.arena)} chefe=${w.boss?.hp}`;
  const quedas: Record<string, number> = {};
  while (w.clearT < 200 && steps < 60 * 60 * 12 && !bot.stuck) {
    w.players[0].s.lives = 3;
    const d = w.run.stats.deaths;
    w.step([bot.next(w)]);
    if (w.run.stats.deaths > d) { const k = `${w.boss ? 'chefe' : Math.round(w.players[0].x / 16)},${Math.round(w.players[0].y / 16)}`; quedas[k] = (quedas[k] ?? 0) + 1; }
    w.sounds.length = 0;
    steps++;
  }
  expect(bot.stuck, `sem caminho: ${log()}`).toBe(false);
  expect(w.state, log()).toBe('clear');
  console.log(`fase ${n + 1} ${DIFFICULTIES[diff].id}: ${(steps / 60).toFixed(0)} s, ${w.run.stats.deaths} quedas ${JSON.stringify(quedas)}`);
}
export function testaFase(n: number): void {
  it(`fase ${n + 1} (${LEVELS[n].name}): vai do início à derrota do chefe sem travar`, () => joga(n, 1, true));
  it.each([0, 1, 2])(`fase ${n + 1}: morrer não prende o jogador (dificuldade %i)`, d => joga(n, d, false));
}
