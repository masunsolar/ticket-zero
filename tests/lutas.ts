/** Prova de esquiva das lutas finais. Um arquivo por luta: o Vitest roda arquivos em paralelo. */
import { expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { compile } from '../src/sim/level';
import { noInput } from '../src/sim/types';
import { World } from '../src/sim/world';
import { esquiva } from './esquiva';

/** Entra na luta pelo checkpoint, na forma e no estágio pedidos, com o chefe em espera e o Téo vulnerável. */
export function luta(n: number, form = 1, stage = 1, diff = 1): World {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[diff]), { checkpoint: bossDoor(n), retry: true, form, god: true });
  for (let k = 0; k < 60; k++) w.step([noInput()]);
  if (!w.boss) { // antessala separada da arena: entra e espera a câmera chegar
    const at = w.level.boss, up = w.vertical;
    w.cam.x = at.x;
    w.players[0].place(at.x + (up ? 240 : 100), at.y + (up ? 14.9 : 13.9) * 16);
    for (let k = 0; k < 150; k++) w.step([noInput()]);
  }
  const b = w.boss!;
  for (let s = 1; s < stage; s++) { b.hp = b.maxHp * (1 - s / b.stages) - 1; w.step([noInput()]); }
  b.go('espera');
  w.sounds.length = 0;
  w.god = false; w.players[0].invuln = 0;
  return w;
}
/** A luta inteira do estágio sem levar um golpe: nenhum ataque nem combinação pode ser sem saída. */
export function provaEsquiva(n: number, form: number, stages: number): void {
  const cases = Array.from({ length: stages }, (_, i) => [i + 1, 1]).concat([[stages, 2]]);
  it.each(cases)(`${LEVELS[n].name}, forma ${form}: dá para desviar de tudo (estágio %i, dificuldade %i)`, (stage, diff) => {
    const w = luta(n, form, stage, diff), hp = w.boss!.hp, r = esquiva(w, 1700, b => { b.hp = hp; }), b = r.end.boss!, p = r.end.players[0];
    expect(r.t, `parou em ${r.t} no ataque "${b.state}" t=${b.t}, x=${(p.x - b.bx).toFixed(0)} y=${(p.y - b.floor).toFixed(0)}`).toBeGreaterThanOrEqual(1700);
  }, 90_000);
}
