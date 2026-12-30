/** Prova de esquiva das lutas finais. Um arquivo por luta: o Vitest roda arquivos em paralelo. */
import { expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { compile } from '../src/sim/level';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';
import { esquiva } from './esquiva';

/** Entra na luta pelo checkpoint, na forma e no estágio pedidos, com o chefe em espera e o Téo vulnerável. */
export function luta(n: number, form = 1, stage = 1, diff = 1, seed = 7): World {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[diff]), { checkpoint: bossDoor(n), retry: true, form, god: true, seed });
  for (let k = 0; k < 60; k++) w.step([noInput()]);
  if (!w.boss) { // antessala separada da arena: entra e espera a câmera chegar
    const at = w.level.boss, up = w.vertical;
    w.cam.x = at.x;
    w.players[0].place(at.x + (up ? 240 : 100), at.y + (up ? 14.9 : 13.9) * 16);
    for (let k = 0; k < 150; k++) w.step([noInput()]);
  }
  const b = w.boss!;
  for (let s = 1; s < stage; s++) { b.hp = b.end; w.hitstop = 0; w.step([noInput()]); while (b.morph) w.step([noInput()]); }
  (b as unknown as { clean(w: World): void }).clean(w); // nada do que ele fez enquanto o teste se ajeitava
  w.foeShots.clear(); w.enemies.clear();
  if (n === 12 && form === 3) w.players[0].place(b.bx + 250, b.floor); // parado na esteira, ele já teria ido parar na boca do chefe
  b.go('espera');
  w.sounds.length = 0;
  w.god = false; w.players[0].invuln = 0;
  return w;
}
/** Meia luta em cada fase sem levar um golpe: nenhum ataque nem combinação pode ser sem saída. A última também na Sexta. */
export function provaEsquiva(n: number, fases: number[]): void {
  const cases = fases.map(f => [f, 1]).concat([[fases.at(-1)!, 2]]);
  it.each(cases)(`${LEVELS[n].name}: dá para desviar de tudo (fase %i, dificuldade %i)`, (fase, diff) => {
    const w = luta(n, fase, 1, diff);
    // No fim da faixa de vida, onde alguns chefes apertam o ritmo.
    const r = esquiva(w, 1700, b => { b.hp = b.end + 1; }), b = r.end.boss!, p = r.end.players[0];
    expect(b.stage).toBe(fase);
    expect(r.t, `parou em ${r.t} no ataque "${b.state}" t=${b.t}, x=${(p.x - b.bx).toFixed(0)} y=${(p.y - b.floor).toFixed(0)}`).toBeGreaterThanOrEqual(1700);
  }, 180_000);
}
