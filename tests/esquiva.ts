/**
 * Prova de que um ataque tem saída: procura, com a física e as hitboxes reais, uma sequência de comandos
 * que atravessa a luta sem levar um golpe. Se nem com busca existe caminho, o padrão é injusto.
 */
import type { Boss } from '../src/sim/bosses';
import { noInput } from '../src/sim/types';
import { Enemy } from '../src/sim/enemies';
import { Bullet, type World } from '../src/sim/world';

/** Cópia profunda que mantém as classes. Só vale em salas sem peças de cenário (elas guardam estado em closures). */
export function cloneWorld(w: World): World {
  // O que não decide se o golpe acerta (enfeites) ou não muda (fase, blocos) é compartilhado entre as cópias.
  const seen = new Map<unknown, unknown>([w.level, w.grid, w.run.diff, w.particles, w.floats, w.shots, w.props, w.surfaces, w.sounds].map(o => [o, o]));
  const copy = (o: unknown): unknown => {
    if (typeof o !== 'object' || o === null) return o;
    const old = seen.get(o);
    if (old) return old;
    if (o instanceof Bullet || o instanceof Enemy) { const c = o instanceof Bullet ? new Bullet() : new Enemy(); if (o.active) Object.assign(c, o); seen.set(o, c); return c; }
    if (ArrayBuffer.isView(o)) { const c = (o as Uint8Array).slice(); seen.set(o, c); return c; }
    const c = (Array.isArray(o) ? [] : Object.create(Object.getPrototypeOf(o))) as Record<string, unknown>;
    seen.set(o, c);
    for (const k of Object.keys(o)) c[k] = copy((o as Record<string, unknown>)[k]);
    return c;
  };
  return copy(w) as World;
}

const SEG = 8;
type Act = [x: number, y: number, jump: boolean];
const STAND: Act[] = [[0, 0, false], [1, 0, false], [-1, 0, false], [0, 1, false], [0, 0, true], [1, 0, true], [-1, 0, true], [1, 1, true], [-1, 1, true]];
const AIR: Act[] = STAND.filter(a => !a[1]);
const FLY: Act[] = [-1, 0, 1].flatMap(x => [-1, 0, 1].map((y): Act => [x, y, false]));
/** Só o que muda o movimento naquela situação: menos ramos, mesma resposta. */
const acts = (w: World): Act[] => (w.sky ? FLY : w.players[0].grounded ? STAND : AIR);

/** Rotas mantidas vivas ao mesmo tempo. */
const BEAM = 16;

/**
 * Busca em feixe: a cada fatia de tempo, tenta todas as ações a partir das melhores rotas e guarda as que sobraram,
 * espalhadas pela arena. Devolve quantos passos seguidos dá para sobreviver.
 */
export function esquiva(start: World, steps: number, hold: (b: Boss) => void = () => { /* luta normal */ }): { t: number; end: World } {
  const hurt = (w: World): boolean => { const p = w.players[0]; return p.dead > 0 || p.hits < 1 || p.snare > 0 || w.run.stats.deaths > 0; };
  const first = cloneWorld(start);
  first.burst = first.float = first.sfx = () => { /* sem enfeites */ };
  let beam = [first];
  for (let t = 0; t < steps; t += SEG) {
    const next: { w: World; k: number; cell: string }[] = [], seen = new Set<string>();
    for (const from of beam) for (const [x, y, jump] of acts(from)) {
      const w = cloneWorld(from);
      let ok = true;
      for (let k = 0; k < SEG && ok; k++) {
        w.step([{ ...noInput(), x, y, jump, jumpPressed: jump && k === 0 }]);
        if (w.boss) hold(w.boss);
        ok = !hurt(w);
      }
      if (!ok) continue;
      const p = w.players[0], dx = p.x - w.cam.x, dy = p.y - w.cam.y;
      const key = [Math.round(dx / 5), Math.round(dy / 5), Math.round(p.vy), Math.round(p.vx)].join();
      if (seen.has(key)) continue;
      seen.add(key);
      // Perto do meio da área livre e com o pé no chão sobra mais opção para o próximo ataque.
      next.push({ w, cell: `${Math.floor(dx / 24)},${Math.floor(dy / 48)}`, k: Math.abs(dx - (w.sky ? 130 : 240)) / 60 + (w.sky ? Math.abs(dy - 155) / 40 : p.grounded ? 0 : 1) });
    }
    if (!next.length) return { t, end: beam[0] };
    next.sort((a, b) => a.k - b.k);
    const cells = new Set<string>(), spread = next.filter(n => !cells.has(n.cell) && cells.add(n.cell));
    beam = [...new Set([...spread, ...next])].slice(0, BEAM).map(n => n.w);
  }
  return { t: steps, end: beam[0] };
}
