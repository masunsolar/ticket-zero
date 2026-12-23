/** Um arquivo de teste por fase: o Vitest roda arquivos em paralelo. */
import { expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { compile } from '../src/sim/level';
import { World } from '../src/sim/world';
import { Bot } from './bot';

export function testaFase(n: number): void {
  const data = LEVELS[n];
  it(`fase ${n + 1} (${data.name}): vai do início à derrota do chefe sem travar`, () => {
      const w = new World(compile(data), newRun(DIFFICULTIES[1]), { god: true });
      const bot = new Bot();
      let steps = 0;
      const log = (): string => `passo ${steps} x=${(w.players[0].x / 16).toFixed(1)} y=${(w.players[0].y / 16).toFixed(1)} estado=${w.state} vidas=${w.players[0].s.lives} arena=${JSON.stringify(w.arena)} chefe=${w.boss?.hp}`;
      while (w.clearT < 200 && steps < 60 * 60 * 8) {
        w.players[0].s.lives = 3;
        w.step([bot.next(w)]);
        w.sounds.length = 0;
        steps++;
        if (bot.stuck) break;
      }
      expect(bot.stuck, `sem caminho: ${log()}`).toBe(false);
      expect(w.state, log()).toBe('clear');
      console.log(`fase ${n + 1}: ${(steps / 60).toFixed(0)} s, ${w.run.stats.kills} atendidos, ${w.run.stats.deaths} quedas`);
    });
}
