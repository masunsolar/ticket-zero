/** Quanto dura cada chefe, da tabela do BALANCEAMENTO.md. */
import { expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { ARMAS, mede } from './medida';

/** [média mínima, média máxima, pior caso = metade do mínimo] em segundos: 60 a 90 s os comuns, 2 min os Ultimate, 4 a 5 min o final. */
const alvo = (n: number): [number, number, number] => (n === 15 ? [240, 300, 120] : n > 12 ? [105, 135, 60] : [60, 90, 30]);

it.each(LEVELS.map((l, n) => [n, l.name] as const))('chefe %i (%s): dura o combinado com qualquer arma, e nada o derruba em menos da metade', n => {
  const [min, max, pior] = alvo(n), t = ARMAS.map(arma => mede(n, { arma })), media = t.reduce((a, b) => a + b) / t.length;
  expect(media, t.map(Math.round).join(' ')).toBeGreaterThan(min);
  expect(media, t.map(Math.round).join(' ')).toBeLessThan(max);
  for (const buff of [undefined, 'cafe', 'monstro', 'asas'] as const) for (const arma of ARMAS)
    expect(mede(n, { arma, buff, perfeito: true }), `${arma} ${buff ?? ''}`).toBeGreaterThan(pior);
}, 60_000);
