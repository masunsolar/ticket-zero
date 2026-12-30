/**
 * Robô de teste. Planeja o caminho com a física REAL do jogador (busca que prefere avançar)
 * e joga a fase inteira, lutando nas arenas e nos chefes. Serve para provar que ninguém fica preso.
 */
import { Player } from '../src/sim/player';
import { noInput, type Input } from '../src/sim/types';
import type { World } from '../src/sim/world';

interface Node { p: Player; tick: number; from: Node | null; act: number; racha: (number | undefined)[] }
const HOLD = 8;
// [x, y, pulo]
const ACTS: [number, number, boolean][] = [[1, 0, false], [1, 0, true], [0, 0, false], [0, 0, true], [-1, 0, true], [-1, 0, false], [0, 1, true], [1, 1, true], [-1, 1, true]];

function clone(p: Player): Player {
  const c = Object.assign(Object.create(Player.prototype) as Player, p);
  Object.assign(c, { s: { ...p.s }, hurt: { ...p.hurt } });
  return c;
}
function input(act: number, k: number, wasHeld: boolean): Input {
  const [x, y, j] = ACTS[act], i = noInput();
  i.x = x; i.y = y; i.jump = j; i.jumpPressed = j && k === 0 && !wasHeld;
  return i;
}

/** Caminho até avançar `ahead` pixels (ou chegar ao chefe). null = não existe. */
/** Comando de um passo e, no fim de cada ação, onde o jogador deveria estar. */
interface Move extends Input { x1?: number; y1?: number }
/** `safe` recusa caminhos em que uma armadilha acerta; `to` procura um ponto em vez de avançar. */
export function plan(w: World, start: Player, ahead: number, { limit = 400_000, safe = false, to = null as { x: number; y: number } | null } = {}): Move[] | null {
  const up = w.vertical, saved = { tick: w.tick, god: w.god, hit: w.hitstop, stats: { ...w.run.stats }, shake: w.shakeAmt };
  w.god = true;
  // Simular o futuro não pode atirar, chamar cliente nem fazer barulho no presente.
  const real = { foeShot: w.foeShot, spawn: w.spawn, burst: w.burst, sfx: w.sfx };
  const nada = (): never => undefined as never;
  // Cada ramo tem os seus pisos rachados: pisar em um futuro não pode quebrar o piso de outro, nem o de agora.
  const pisos = w.props.flatMap(q => (q.surface?.t0 !== undefined ? [q.surface] : [])), racha = (): (number | undefined)[] => pisos.map(f => f.t0);
  const volta = (r: (number | undefined)[]): void => pisos.forEach((f, i) => { f.t0 = r[i]; });
  const agora = racha();
  let hit = false;
  const all = w.players, ouch = (): void => { hit = true; };
  Object.assign(w, { foeShot: nada, spawn: nada, burst: nada, sfx: nada, ...(safe ? { hurtPlayer: ouch, snare: ouch } : {}) });
  const prog = (p: Player): number => (to ? -Math.hypot(p.x - to.x, p.y - to.y) : up ? -p.y : p.x);
  const end = up ? -(w.level.boss.y + 15 * 16) : w.level.boss.x + 91;
  const goal = to ? -14 : Math.min(prog(start) + ahead, end);
  const open: Node[][] = [];
  const base = prog(start);
  const push = (n: Node): void => { const b = Math.max(0, Math.floor((base + 700 - prog(n.p)) / 8)); (open[b] ??= []).push(n); };
  const seen = new Set<string>();
  push({ p: clone(start), tick: w.tick, from: null, act: 2, racha: agora });
  let found: Node | null = null, count = 0;
  // Um destino só serve se der para ficar parado nele um instante sem apanhar.
  const calm = (from: Player, tick: number): boolean => {
    const p = clone(from);
    (w as { players: Player[] }).players = [p];
    hit = false;
    for (let k = 0; k < 24; k++) { w.tick = ++tick; for (const pr of w.props) pr.step(w); p.step(w, noInput()); }
    return !hit && !p.dead && p.grounded;
  };
  while (count < limit && !found) {
    const b = open.findIndex(q => q && q.length > 0);
    if (b < 0) break;
    const n = open[b].shift()!;
    for (let act = 0; act < ACTS.length; act++) {
      if ((ACTS[act][2] || ACTS[act][1]) && !n.p.grounded && n.p.vy > 1) continue;
      count++;
      const p = clone(n.p);
      let tick = n.tick;
      volta(n.racha);
      const held = ACTS[n.act][2];
      hit = false;
      if (safe) (w as { players: Player[] }).players = [p];
      for (let k = 0; k < HOLD; k++) {
        w.tick = ++tick;
        for (const pr of w.props) pr.step(w);
        p.step(w, input(act, k, held));
        if (up) p.x = Math.max(8, Math.min(472, p.x)); // mesma trava lateral da câmera
      }
      if (hit || p.dead || p.y > w.grid.rows * 16) continue;
      const moving = w.props.some(q => { const s = q.surface ?? q.wind; return s && Math.abs(s.x + s.w / 2 - p.x) < 170 && Math.abs(s.y - p.y) < 190; });
      const key = `${Math.round(p.x / 5)},${Math.round(p.y / 6)},${Math.sign(Math.round(p.vy))},${ACTS[act][2]},${p.slide > 0},${moving || safe ? (tick >> 4) % 16 : 0}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const m: Node = { p, tick, from: n, act, racha: racha() };
      if ((p.grounded || to) && prog(p) >= goal && (!safe || calm(p, tick))) { found = m; break; }
      push(m);
    }
  }
  // Devolve as peças do cenário ao presente antes de religar o dano.
  w.tick = saved.tick;
  volta(agora);
  (w as { players: Player[] }).players = all;
  for (const pr of w.props) pr.step(w);
  Object.assign(w, real);
  if (safe) { delete (w as Partial<World>).hurtPlayer; delete (w as Partial<World>).snare; }
  Object.assign(w, { tick: saved.tick, god: saved.god, hitstop: saved.hit, shakeAmt: saved.shake });
  Object.assign(w.run.stats, saved.stats);
  w.sounds.length = 0;
  if (!found) return null;
  const path: Node[] = [];
  for (let n: Node | null = found; n?.from; n = n.from) path.unshift(n);
  return path.flatMap(n => Array.from({ length: HOLD }, (_, k): Move => ({
    ...input(n.act, k, ACTS[n.from!.act][2]), ...(k === HOLD - 1 ? { x1: n.p.x, y1: n.p.y } : {}),
  })));
}

export class Bot {
  private queue: Move[] = [];
  private last: Move | null = null;
  stuck = false;
  private fails = 0;

  next(w: World): Input {
    const p = w.players[0];
    if (!p.alive || w.state === 'clear' || w.bossIntro > 0) { this.queue = []; this.last = null; return noInput(); }
    if (w.front && (w.door || w.state === 'play')) return w.arena && !w.door ? this.front(w, p) : noInput();
    if (w.front) return this.front(w, p);
    if (w.arena || w.state === 'boss' || p.clingers > 0) { this.queue = []; this.last = null; return this.fight(w, p); }
    if (p.snare > 0) { this.queue = []; this.last = null; return { ...noInput(), jumpPressed: w.tick % 8 === 0, fire: true }; }
    // Se algo empurrou o robô para fora do plano, larga tudo e replaneja quando tocar o chão.
    const l = this.last;
    this.last = null;
    if (l?.x1 !== undefined && Math.hypot(l.x1 - p.x, l.y1! - p.y) > 3) this.queue = [];
    if (!this.queue.length) {
      if (!p.grounded) return noInput();
      const q = plan(w, p, w.vertical ? 90 : 260);
      if (!q) { // pode ser só o momento (cortina d'água caindo): espera um pouco antes de desistir
        if (++this.fails > 30) this.stuck = true;
        this.queue = Array.from({ length: 10 }, noInput);
        return noInput();
      }
      this.fails = 0;
      this.queue = q;
    }
    const m = this.queue.shift()!;
    this.last = m;
    return { ...m, fire: true };
  }

  /** Sala de frente: alinha a faixa com o alvo do fundo, atira e pula de vez em quando. */
  private front(w: World, p: Player): Input {
    const i = noInput(), mid = w.cam.x + 240;
    const alvos = w.state === 'boss' ? w.boss!.boxes.filter(b => b.on && b.weak) : w.enemies.items.filter(e => e.active && e.shootable && (e.kind !== 'disjuntor' || e.state === 1));
    const t = alvos[0] ?? { x: mid, y: 128, h: 0 };
    const k = Math.max(0, Math.min(1, (190 - (t.y - t.h / 2)) / 136)) * 0.6;
    const dx = (t.x - mid * k) / (1 - k) - p.x;
    i.x = Math.abs(dx) > 5 ? Math.sign(dx) : 0;
    i.fire = true;
    i.jump = w.tick % 80 < 24;
    i.jumpPressed = w.tick % 80 === 0;
    return i;
  }

  private fight(w: World, p: Player): Input {
    const i = noInput(), t = w.tick;
    let tx = w.cam.x + 240, ty = p.y - 14, best = Infinity;
    const consider = (x: number, y: number): void => { const d = Math.abs(x - p.x) + Math.abs(y - p.y); if (d < best) { best = d; tx = x; ty = y; } };
    if (w.boss && w.state === 'boss') {
      const order = (w.boss as unknown as { order?: number[] }).order;
      w.boss.boxes.forEach((b, k) => { if (b.on && b.weak && (!order || k === 0 || order[0] === k)) consider(b.x, b.y - b.h / 2); });
    } else for (const e of w.enemies.items) if (e.active && e.shootable && e.x > w.cam.x && (e.kind !== 'chave' || e.param === 'ts' || +e.param === w.sonda!.ordem[w.sonda!.feitos])) consider(e.x, e.y - e.h / 2);
    const dx = tx - p.x, dy = ty - (p.y - 17), dir = Math.sign(dx) || 1;
    i.fire = true;
    if (w.sky) { // luta aérea: mira com o mouse e mantém distância
      i.mouse = true; i.mx = tx - w.cam.x; i.my = ty - w.cam.y;
      i.x = Math.abs(dx) < 110 ? -dir : Math.abs(dx) > 170 ? dir : 0;
      i.y = Math.abs(dy) > 8 ? Math.sign(dy) : 0;
      return i;
    }
    // Alterna quatro táticas simples; alguma delas sempre alcança o alvo.
    switch (Math.floor(t / 90) % 4) {
      case 0: i.x = Math.abs(dx) < 50 ? (t % 90 < 45 ? -dir : t % 90 < 50 ? dir : 0) : Math.abs(dx) > 90 || p.dir !== dir ? dir : 0; break;
      case 1: if (Math.abs(dx) > 10) i.x = dir; else i.y = dy < 0 ? -1 : 0; break;
      case 2: i.y = dy < -20 ? -1 : 0; i.x = dir; i.lock = Math.abs(Math.abs(dx) - Math.abs(dy)) < 40; break;
      case 3: if (dy > 14 && t % 40 < 3) i.y = 1; else i.x = Math.abs(dx) > 30 ? dir : 0; break;
    }
    // Diante das chaves só atira alinhado: de costas ou no pulo, acertaria a errada.
    if (w.arena && w.enemies.items.some(e => e.active && e.kind === 'chave' && e.state === 0)) i.fire = Math.abs(dx) < 16 ? i.y < 0 || Math.abs(dy) < 20 : p.dir === dir && Math.abs(dy) < 20;
    i.jump = t % 70 < 24 || i.y === 1;
    i.jumpPressed = t % 70 === 0 || (i.y === 1 && t % 40 === 1);
    return i;
  }
}
