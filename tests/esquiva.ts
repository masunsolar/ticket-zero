/**
 * Prova de que um ataque tem saída: procura, com a física e as hitboxes reais, uma sequência de comandos
 * que atravessa a luta sem levar um golpe. Se nem com busca existe caminho, o padrão é injusto.
 */
import type { Boss } from '../src/sim/bosses';
import { noInput, type Input } from '../src/sim/types';
import type { World } from '../src/sim/world';

/** Cópia profunda que mantém as classes. Só vale em salas sem peças de cenário (elas guardam estado em closures). */
export function cloneWorld(w: World): World {
  const seen = new Map<unknown, unknown>([[w.level, w.level], [w.run.diff, w.run.diff]]);
  const copy = (o: unknown): unknown => {
    if (typeof o !== 'object' || o === null) return o;
    const old = seen.get(o);
    if (old) return old;
    if (ArrayBuffer.isView(o)) { const c = (o as Uint8Array).slice(); seen.set(o, c); return c; }
    const c = (Array.isArray(o) ? [] : Object.create(Object.getPrototypeOf(o))) as Record<string, unknown>;
    seen.set(o, c);
    for (const k of Object.keys(o)) c[k] = copy((o as Record<string, unknown>)[k]);
    return c;
  };
  return copy(w) as World;
}

const SEG = 7;
type Act = [x: number, y: number, jump: boolean];
const ACTS: Act[] = [[0, 0, false], [1, 0, false], [-1, 0, false], [0, 1, false], [0, 0, true], [1, 0, true], [-1, 0, true], [1, 1, true], [-1, 1, true], [0, -1, false], [1, -1, false], [-1, -1, false], [1, 1, false], [-1, 1, false]];

interface Node { w: World; act: number; next: number[]; }
/** Quantos passos seguidos dá para sobreviver. Devolve `steps` se passou; senão, até onde chegou. */
export function esquiva(start: World, steps: number, hold: (b: Boss) => void = () => { /* luta normal */ }, limit = 14_000): { t: number; nodes: number; end: World } {
  const hurt = (w: World): boolean => w.players[0].dead > 0 || w.players[0].hits < 1 || w.run.stats.deaths > 0 || w.players[0].snare > 0;
  // Perto do meio e com tempo de reagir é melhor: ordena as ações por isso, mudando a cada nível para variar.
  const order = (w: World, depth: number, last: number): number[] => {
    const mid = w.cam.x + 240, p = w.players[0], side = p.x < mid - 110 ? 1 : p.x > mid + 110 ? -1 : 0;
    return ACTS.map((a, i) => ({ i, k: (a[0] === side ? 0 : 3) + (i === last && !a[2] ? -1 : 0) + ((i * 7 + depth * 5) % 11) / 4 + (a[2] ? 1 : 0) })).sort((a, b) => a.k - b.k).map(a => a.i);
  };
  const first = cloneWorld(start);
  const path: Node[] = [{ w: first, act: 0, next: order(first, 0, 0) }];
  let nodes = 0, best = 0;
  while (path.length && nodes < limit) {
    const n = path[path.length - 1], act = n.next.shift();
    if (act === undefined) { path.pop(); continue; }
    nodes++;
    const w = cloneWorld(n.w), [x, y, jump] = ACTS[act];
    let ok = true;
    for (let k = 0; k < SEG && ok; k++) {
      const i: Input = { ...noInput(), x, y, jump, jumpPressed: jump && k === 0 };
      w.step([i]);
      w.sounds.length = 0;
      if (w.boss) hold(w.boss);
      ok = !hurt(w);
    }
    if (!ok) continue;
    path.push({ w, act, next: order(w, path.length, act) });
    best = Math.max(best, (path.length - 1) * SEG);
    if (best >= steps) return { t: best, nodes, end: w };
  }
  return { t: best, nodes, end: path.at(-1)?.w ?? first };
}
