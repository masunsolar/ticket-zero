import { TILE, VIEW_W } from './const';
import { BACK, FRONT, lane, scaleAt } from './frente';
import { isSolid, T } from './physics';
import type { Prop, Surface } from './props';
import { makeSonda, type SondaSpec } from './sonda';
import type { ItemId, Painter } from './types';
import type { World } from './world';

/**
 * Armadilhas. Todas avisam antes (luz, tremor e som) e deixam uma saída.
 * As que disparam por proximidade guardam o tick do disparo, e não um contador: nada fica "preso" se a fase recomeça.
 */
export type TrapSpec =
  | SondaSpec
  /** Cabo que sai do chão e segura o Téo. Pular várias vezes solta. */
  | { t: 'garra'; x: number; y: number }
  /** Bobina que treme e salta. */
  | { t: 'bobina'; x: number; y: number; period: number; phase?: number }
  /** Piso que racha ao pisar, some e volta. */
  | { t: 'desmorona'; x: number; y: number; w: number }
  /** Impressora na parede: rajada de três na altura da cabeça, a última rosa. Use y = chão - 1.5. */
  | { t: 'torreta'; x: number; y: number; dir: 1 | -1; period: number; phase?: number }
  /** Gaveta que abre de repente. Com y = chão - 1.6, passa por cima de quem deita. */
  | { t: 'gaveta'; x: number; y: number; dir: 1 | -1; len: number; period: number; phase?: number }
  /** Braço de analisador: balança do teto de um lado para o outro. */
  | { t: 'braco'; x: number; y: number; len: number; period: number; phase?: number }
  /** Porta que cospe clientes. */
  | { t: 'porta'; x: number; y: number; period: number; phase?: number }
  /** Peso do teto que cai quando alguém passa embaixo. len = altura da queda. */
  | { t: 'queda'; x: number; y: number; len: number; skin: 'forro' | 'laudos' | 'toner' }
  /** Vazamento de toner em intervalos. */
  | { t: 'goteira'; x: number; y: number; period: number; phase?: number }
  /** Água eletrificada em intervalos: fere quem estiver com o pé nela, mesmo mergulhado. */
  | { t: 'raia'; x: number; y: number; w: number; period: number; phase?: number }
  /** Fase de frente: descarga que vem do fundo pelo piso inteiro. Só pulando. x, y = canto da sala no chão. */
  | { t: 'viga'; x: number; y: number; period: number; phase?: number }
  /** Fase de frente: bobina de cabo que rola do fundo por uma faixa sorteada. Pular ou sair da faixa. */
  | { t: 'rolo'; x: number; y: number; period: number; phase?: number }
  /** Prêmio escondido. */
  | { t: 'segredo'; x: number; y: number; item: ItemId };

export const seen = (w: World, x: number, y: number): boolean => x > w.cam.x - 24 && x < w.cam.x + 504 && y > w.cam.y - 40 && y < w.cam.y + 310;
export const blink = (p: Painter, n = 8): boolean => p.t % n < n / 2;
/** Passos desde o disparo. Disparo "no futuro" (tick rebobinado) vale como nunca. */
const since = (w: World, t0: number): number => (t0 > w.tick ? Infinity : w.tick - t0);

const here = (w: World, x: number): boolean => Math.abs(x - w.cam.x) < 16;
/** Quem está com o pé na água entre x0 e x1 leva o choque. */
export function shockWater(w: World, x0: number, x1: number): void {
  for (const p of w.players) if (p.alive && p.wet && p.x > x0 && p.x < x1) w.hurtPlayer(p);
}
/** level: 1 = aviso, 2 = ligada. */
export function drawShockWater(p: Painter, w: World, x0: number, x1: number, y: number, level: number): void {
  if (!level || (level === 1 && !blink(p))) return;
  const a = Math.max(x0, w.cam.x), b = Math.min(x1, w.cam.x + VIEW_W);
  p.rect(a, y, b - a, 3, level === 2 ? 0xfff27a : 0xff8a30);
  if (level === 2) for (let i = a; i < b; i += 16) p.foot(p.t % 6 < 3 ? 'p_raio0' : 'p_raio1', i + 8, y + 2);
}

const ROLL = 104;
/** Passos da descarga entre o fundo e a frente. */
export const BEAM = 110;
const beamY = (c: number): number => BACK + (FRONT - BACK) * (c / BEAM) ** 1.5;
/** Descarga pelo piso: c = passos desde que saiu do fundo. */
export function stepBeam(w: World, c: number): void {
  if (c === 0) w.sfx('aviso');
  if (c === BEAM - 10) w.sfx('choque');
  const y = beamY(c);
  if (y > FRONT - 7 && y < FRONT + 4) w.hurtRect(w.cam.x, FRONT - 7, VIEW_W, 7);
}
export function drawBeam(p: Painter, w: World, c: number): void {
  const y = beamY(c);
  if (c < 0 || y > FRONT + 40) return;
  const a = lane(w.cam.x + 1, y), b = lane(w.cam.x + VIEW_W - 1, y), k = scaleAt(y), n = 24;
  p.rect(a, y - 1, b - a, 2 + 2 * k, 0xfff27a);
  for (let i = 0; i < n; i++) p.rect(a + ((b - a) * i) / n, y - 2 - ((i * 7 + p.t * 3) % 9) * k, 2, 6 * k, i % 2 ? 0x80e0ff : 0xffffff);
}

export function makeTrap(s: TrapSpec): Prop {
  const x = s.x * TILE, y = s.y * TILE, cx = x + 8;
  const phase = 'phase' in s ? s.phase ?? 0 : 0;
  switch (s.t) {
    case 'garra': {
      const H = 44;
      let t0 = Infinity, c = Infinity, done = false;
      return {
        step(w) {
          c = since(w, t0);
          if (c > 200) for (const p of w.players) if (p.alive && Math.abs(p.x - cx) < 30 && Math.abs(p.y - y) < 40) { t0 = w.tick; c = 0; done = false; w.sfx('aviso'); }
          if (c === 40) w.sfx('gruda');
          if (c < 40 || c > 80 || done) return;
          for (const p of w.players) if (p.alive && p.invuln <= 0 && !p.airborne && Math.abs(p.x - cx) < 12 && p.y > y - H && p.y < y + 4) { done = true; w.snare(p); }
        },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          p.foot('p_tampa', cx, y + 4);
          if (c < 40 && blink(p)) { p.rect(cx - 9, y - 2, 18, 2, 0xff5050); p.text('!', cx, y - 14, 0xff5050); }
          if (c < 40 || c > 90) return;
          const h = H * Math.min(1, (c - 40) / 6, (90 - c) / 10);
          for (let i = 0; i < h; i += 4) p.rect(cx - 2 + Math.sin(i * 0.25 + p.t * 0.3) * 4, y - i - 4, 4, 5, i % 8 ? 0x18c0e0 : 0x0a7aa0);
          p.rect(cx - 5, y - h - 5, 10, 6, 0xd8dce8);
        },
      };
    }
    case 'bobina': {
      let c = 0, oy = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          oy = c > 38 && c < 88 ? Math.sin(((c - 38) / 50) * Math.PI) * 62 : 0;
          if (!seen(w, cx, y)) return;
          if (c === 0) w.sfx('aviso');
          if (c === 38) w.sfx('mola');
          if (c === 88) { w.dust(cx, y); w.sfx('passo'); }
          if (oy) w.hurtRect(cx - 7, y - oy - 17, 14, 14);
        },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          p.rect(cx - 10, y - 2, 20, 2, c < 38 && blink(p) ? 0xff5050 : 0x4a4460);
          if (oy) p.rect(cx - 2, y - oy, 4, oy, 0x9aa0ae, 0.7);
          p.foot('p_bobina', cx + (c < 38 ? (p.t % 4 < 2 ? 1 : -1) : 0), y - 1 - oy);
        },
      };
    }
    case 'desmorona': {
      const f: Surface = { x, y, w: s.w * TILE, dx: 0, dy: 0, on: true, t0: Infinity };
      let c = Infinity;
      return {
        surface: f,
        step(w) {
          c = since(w, f.t0!);
          if (c > 210) for (const p of w.players) if (p.ride === f) { f.t0 = w.tick; c = 0; w.sfx('racha'); }
          if (c === 42) { w.sfx('prensa'); w.burst(x + f.w / 2, y + 6, 'papel', 10, 2); }
          f.on = c < 42 || c > 200;
        },
        draw(p, w) {
          if (!seen(w, x + f.w / 2, y) && !seen(w, x, y)) return;
          for (let i = 0; i < f.w; i += 16) {
            const shake = c < 42 ? (p.t % 4 < 2 ? 1 : -1) : 0, fall = c >= 42 && c < 80 ? (c - 42) ** 2 * 0.12 : 0;
            if (f.on || fall) p.sprite('p_racha', x + i + 8 + shake, y + 5 + fall, false, false, fall ? 1 - (c - 42) / 40 : 1);
            else if (c > 170 && blink(p)) p.rect(x + i + 1, y, 14, 2, 0xf4f4f0, 0.5);
          }
        },
      };
    }
    case 'torreta': {
      let c = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          if (!seen(w, cx, y)) return;
          if (c === 0) w.sfx('aviso');
          if (c < 45 || c > 69 || (c - 45) % 12) return;
          w.foeShot(c === 69 ? 'rosa' : 'pino', cx + s.dir * 14, y + 8, s.dir * 2.5, 0);
          w.sfx('matricial');
        },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          const on = c < 45;
          p.sprite('p_torreta', cx + (on && p.t % 4 < 2 ? 1 : 0), y + 8, s.dir < 0);
          if (on && blink(p)) { p.rect(cx - 3, y - 4, 6, 3, 0xff5050); p.rect(s.dir > 0 ? cx + 12 : cx - 92, y + 8, 80, 1, 0xff5050, 0.6); }
        },
      };
    }
    case 'gaveta': {
      const L = s.len * TILE;
      let c = 0, ext = 0;
      const left = (): number => (s.dir > 0 ? x + 16 : x - ext);
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          const k = c - 45;
          ext = k < 0 ? (c % 6 < 3 ? 2 : 4) : k < 6 ? (L * (k + 1)) / 6 : k < 34 ? L : Math.max(0, L * (1 - (k - 34) / 30));
          if (!seen(w, cx, y)) return;
          if (c === 0) w.sfx('aviso');
          if (k === 0) w.sfx('gaveta');
          if (k >= 0 && k < 50) w.hurtRect(left(), y + 1, ext, 14);
        },
        draw(p, w) {
          if (!seen(w, cx, y) && !seen(w, cx + s.dir * L, y)) return;
          if (c < 45 && blink(p)) p.rect(s.dir > 0 ? x + 16 : x - L, y + 1, L, 14, 0xff5050, 0.25);
          if (ext > 6) { p.rect(left(), y + 2, ext, 12, 0x8a6440); p.rect(left(), y + 2, ext, 3, 0xf4f4f0); p.rect(left(), y + 12, ext, 2, 0x5f3a28); }
          p.sprite('p_gaveta', s.dir > 0 ? x + 14 + ext : x + 2 - ext, y + 8, s.dir < 0);
        },
      };
    }
    case 'braco': {
      const L = s.len * TILE, half = s.period / 2;
      let c = 0, a = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          const k = c % half, from = c < half ? 1 : -1;
          // Parado de um lado (avisando), atravessa em 56 passos e para do outro.
          a = from * 1.15 * Math.cos(Math.min(1, Math.max(0, (k - 45) / 56)) * Math.PI);
          if (!seen(w, cx, y + L)) return;
          if (k === 0) w.sfx('aviso');
          if (k === 45) w.sfx('arremesso');
          if (k > 45 && k < 101) w.hurtRect(cx + Math.sin(a) * L - 10, y + Math.cos(a) * L - 8, 20, 16);
        },
        draw(p, w) {
          if (!seen(w, cx, y + L)) return;
          const warn = c % half < 45 && blink(p);
          for (let i = 8; i < L - 6; i += 7) p.rect(cx + Math.sin(a) * i - 2, y + Math.cos(a) * i - 2, 5, 6, warn ? 0xff5050 : 0xb8c8cc);
          p.rect(cx - 9, y, 18, 7, 0x5b6070);
          p.sprite('p_garra', cx + Math.sin(a) * L, y + Math.cos(a) * L, false, warn);
        },
      };
    }
    case 'porta': {
      let c = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          if (!seen(w, cx, y) || w.state !== 'play') return;
          if (c === 0) w.sfx('batida');
          // Porta não abre na cara de ninguém nem quando a sala já está cheia.
          if (c === 60 && w.enemies.count() < 7 && Math.abs(w.near(cx).x - cx) > 56) { w.spawn('urgente', cx, y); w.sfx('grito'); }
        },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          p.foot(c >= 55 && c < 90 ? 'p_porta1' : 'p_porta0', cx + (c < 55 && p.t % 6 < 3 ? 1 : 0), y);
          if (c < 55 && blink(p)) p.rect(cx - 5, y - 45, 10, 4, 0xff5050);
        },
      };
    }
    case 'queda': {
      const L = s.len * TILE;
      let t0 = Infinity, c = Infinity, d = 0;
      return {
        step(w) {
          c = since(w, t0);
          if (c > 260) for (const p of w.players) if (p.alive && Math.abs(p.x - x - 16) < 34 && p.y > y && p.y < y + L + 40) { t0 = w.tick; c = 0; w.sfx('aviso'); }
          const k = c - 40, was = d;
          d = k < 0 || k > 60 ? 0 : Math.min(L, 0.17 * k * k);
          if (k >= 0 && d > was) w.hurtRect(x + 3, y + d - 12, 26, 12);
          if (d === L && was < L && k < 60) { w.sfx('prensa'); w.shake(2); w.burst(x + 16, y + L, s.skin === 'toner' ? 'toner' : 'papel', 12, 2.5); }
        },
        draw(p, w) {
          if (!seen(w, x + 16, y) && !seen(w, x + 16, y + L)) return;
          if (c < 40) {
            if (blink(p)) p.rect(x + 2, y + L - 2, 28, 2, 0xff5050);
            p.rect(x + 4 + ((p.t * 5) % 22), y + 8 + (p.t % 12), 2, 2, 0xd8dce8);
          }
          if (c > 60 && c < 230 && d === 0) return; // caiu e quebrou: some até ser reposto
          p.foot(`p_${s.skin}`, x + 16 + (c < 40 ? (p.t % 4 < 2 ? 1 : -1) : 0), y + 10 + d - (d ? 10 : 0), false, false, d === L ? 0.6 : 1);
        },
      };
    }
    case 'goteira': {
      let c = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          if (!seen(w, cx, y)) return;
          if (c === 0) w.sfx('aviso');
          if (c === 40) { w.foeShot('toner', cx, y + 8, 0, 0.7); w.sfx('tinta'); }
        },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          p.rect(cx - 7, y, 14, 4, 0x2a2438);
          if (c < 40) { p.rect(cx - 2, y + 4, 4, 2 + c / 6, 0xe03a9a); if (blink(p)) p.rect(cx, y + 14, 1, 120, 0xe03a9a, 0.35); }
        },
      };
    }
    case 'raia': {
      const W = s.w * TILE;
      let c = 0;
      const on = (): boolean => c > s.period * 0.6;
      const view = (w: World): boolean => x + W > w.cam.x && x < w.cam.x + VIEW_W;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          if (view(w)) { if (c === Math.ceil(s.period * 0.6) - 50) w.sfx('aviso'); else if (on() && c % 24 === 0) w.sfx('choque'); }
          if (on()) shockWater(w, x, x + W);
        },
        draw(p, w) { if (view(w)) drawShockWater(p, w, x, x + W, y, on() ? 2 : c > s.period * 0.6 - 50 ? 1 : 0); },
      };
    }
    case 'viga': {
      let c = 0;
      return {
        step(w) { c = (w.tick + phase) % s.period; if (w.arena && here(w, x)) stepBeam(w, c); },
        draw(p, w) { if (w.arena && here(w, x)) drawBeam(p, w, c); },
      };
    }
    case 'rolo': {
      let c = 0, fx = 0, py = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          fx = x + 60 + ((Math.floor((w.tick + phase) / s.period) * 5) % 7) * 60;
          const k = c / ROLL;
          py = BACK + (FRONT - BACK) * k * k;
          if (!w.arena || !here(w, x)) return;
          if (c === 0) w.sfx('aviso');
          if (c === 60) w.sfx('rola');
          if (py > FRONT - 14 && py < FRONT + 8) w.hurtRect(fx - 12, FRONT - 22, 24, 22);
        },
        draw(p, w) {
          if (!w.arena || !here(w, x) || py > 290) return;
          for (let i = 0; i < 6; i++) { const gy = BACK + (FRONT - BACK) * (i / 5); if (blink(p) && gy > py) p.rect(lane(fx, gy) - 8 * scaleAt(gy), gy - 1, 16 * scaleAt(gy), 2, 0xff5050); }
          const k = scaleAt(py);
          p.sprite('p_rolo', lane(fx, py), py - 13 * k, false, false, 1, 0, k);
          p.rect(lane(fx, py) - 11 * k, py - 4 * k - ((c * 2) % Math.ceil(18 * k)), 22 * k, 2, 0x181420, 0.6);
        },
      };
    }
    case 'segredo': {
      let taken = false;
      return {
        step(w) {
          const run = w.run, name = w.level.data.name;
          if (taken) return;
          // Já achado nesta partida: não volta depois de um continue.
          if (run.secrets.includes(name)) { taken = true; return; }
          for (const p of w.players) if (p.alive && Math.abs(p.x - cx) < 14 && Math.abs(p.y - 10 - y) < 18) {
            taken = true;
            run.secrets.push(name);
            w.addScore(3000);
            w.pickup(p, s.item);
            w.sfx('vida');
            w.float('SEGREDO ENCONTRADO!', cx, y - 26);
          }
        },
        draw(p, w) {
          const wall = w.grid.atPx(cx, y);
          if (taken || !seen(w, cx, y) || isSolid(wall) || wall === T.FAKE) return;
          p.sprite('p_disquete', cx, y + 2 + Math.sin(p.t * 0.08) * 2);
        },
      };
    }
    default: return makeSonda(s);
  }
}
