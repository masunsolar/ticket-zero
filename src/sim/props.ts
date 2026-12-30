import { TILE } from './const';
import type { PropSpec } from './level';
import { makeTrap } from './traps';
import type { Painter } from './types';
import type { World } from './world';

/** Topo onde dá para pisar. x é a borda esquerda, y o topo; dx/dy é o deslocamento no passo. */
export interface Surface { x: number; y: number; w: number; dx: number; dy: number; on: boolean; /** Piso que racha: passo em que alguém pisou. */ t0?: number }

/** Peça de cenário com comportamento. Sempre função do tick, para ser previsível e testável. */
export interface Prop {
  surface?: Surface;
  /** Zona de vento: força somada à velocidade de quem está dentro. */
  wind?: { x: number; y: number; w: number; h: number; fx: number; fy: number };
  step(w: World): void;
  draw(p: Painter, w: World): void;
}

const TAU = Math.PI * 2;
const SKIN = { cadeira: 'p_cadeira', metal: 'p_metal', papel: 'p_papel' } as const;
const inView = (w: World, x0: number, x1: number): boolean => x1 > w.cam.x - 32 && x0 < w.cam.x + 512;

function strip(p: Painter, frame: string, x: number, y: number, w: number): void {
  for (let i = 0; i < w; i += 16) p.sprite(frame, x + i + 8, y + 8);
}

export function makeProp(s: PropSpec): Prop {
  const x = s.x * TILE, y = s.y * TILE;
  const phase = 'phase' in s ? s.phase ?? 0 : 0;
  switch (s.t) {
    case 'mover': {
      const { dx = 0, dy = 0, period } = s;
      const pos = (t: number): number => (1 - Math.cos(((t + phase) / period) * TAU)) / 2;
      const f: Surface = { x, y, w: s.w * TILE, dx: 0, dy: 0, on: true };
      return {
        surface: f,
        step(w) {
          const a = pos(w.tick), b = pos(w.tick - 1);
          f.x = x + a * dx * TILE; f.y = y + a * dy * TILE;
          f.dx = (a - b) * dx * TILE; f.dy = (a - b) * dy * TILE;
        },
        draw(p, w) {
          if (!inView(w, f.x, f.x + f.w)) return;
          if (s.skin === 'cadeira') p.foot('p_cadeira', f.x + f.w / 2, f.y + 34);
          else strip(p, SKIN[s.skin], f.x, f.y, f.w);
        },
      };
    }
    case 'sheet': {
      // Folha que sai da fenda, fica firme, pisca e é recolhida.
      const f: Surface = { x, y, w: s.w * TILE, dx: 0, dy: 0, on: false };
      const on = s.period * 0.68;
      let c = 0;
      return {
        surface: f,
        step(w) { c = (w.tick + phase) % s.period; f.on = c < on; },
        draw(p, w) {
          if (!inView(w, x, x + f.w)) return;
          p.rect(x - 3, y - 2, f.w + 6, 3, 0x2a2438);
          if (f.on && (c < on - 45 || c % 8 < 5)) strip(p, s.skin === 'aba' ? 'p_aba' : 'p_papel', x, y, f.w);
          else if (!f.on && c > s.period - 25) p.rect(x, y, f.w, 2, 0xf4f4f0, 0.5);
        },
      };
    }
    case 'press': {
      const len = s.len * TILE;
      let ext = 0, c = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          // 45 passos de aviso, desce em 6, segura 25, sobe devagar.
          const k = c - 45;
          ext = k < 0 ? 0 : k < 6 ? k / 6 : k < 31 ? 1 : Math.max(0, 1 - (k - 31) / 50);
          if (c === 0 && inView(w, x, x + 32)) w.sfx('aviso');
          if (k === 6 && inView(w, x, x + 32)) { w.sfx('prensa'); w.shake(2); }
          if (ext > 0.15 && k < 50) w.hurtRect(x + 3, y, 26, 8 + ext * len - 2);
        },
        draw(p, w) {
          if (!inView(w, x, x + 32)) return;
          const warn = c < 45 ? (c % 6 < 3 ? 1 : -1) : 0;
          const bottom = y + 16 + ext * (len - 16) + (c < 45 ? 3 : 0);
          for (let i = y; i < bottom - 16; i += 16) p.sprite('p_pistao', x + 16 + warn, i + 8);
          p.foot('p_prensa', x + 16 + warn, bottom);
          p.rect(x + 13, y + 3, 6, 4, c < 45 && c % 10 < 5 ? 0xff4040 : 0x5a1a24);
        },
      };
    }
    case 'shock': {
      const wpx = s.w * TILE;
      let c = 0;
      const on = (): boolean => c > s.period * 0.55;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          if (c === Math.ceil(s.period * 0.55) - 40 && inView(w, x, x + wpx) && Math.abs(y - w.cam.y - 135) < 160) w.sfx('aviso');
          if (on()) {
            w.hurtRect(x + 2, y - 7, wpx - 4, 9);
            if (c % 30 === 0 && inView(w, x, x + wpx) && Math.abs(y - w.cam.y - 135) < 160) w.sfx('choque');
          }
        },
        draw(p, w) {
          if (!inView(w, x, x + wpx)) return;
          const warn = !on() && c > s.period * 0.55 - 40;
          for (let i = 0; i < wpx; i += 32) p.sprite('p_tomada', x + i + 16, y + 9);
          p.rect(x, y - 1, wpx, 2, on() ? 0xfff27a : warn && c % 8 < 4 ? 0xff8a30 : 0x3a5068);
          if (on()) for (let i = 0; i < wpx; i += 16) p.foot(c % 6 < 3 ? 'p_raio0' : 'p_raio1', x + i + 8, y);
          else if (warn) for (let i = 0; i < wpx; i += 16) p.rect(x + i + ((c * 7) % 16), y - 4, 1, 2, 0xfff27a);
        },
      };
    }
    case 'fan': {
      const wind = { x, y, w: s.w * TILE, h: s.h * TILE, fx: 0, fy: 0 };
      const period = s.period ?? 0;
      return {
        wind,
        step(w) {
          const on = !period || w.tick % period < period * 0.6;
          const k = on ? w.windPower : 0;
          wind.fx = (s.fx ?? 0) * k;
          wind.fy = (s.fy ?? 0) * k;
        },
        draw(p, w) {
          if (!inView(w, x, x + wind.w)) return;
          const spin = wind.fx || wind.fy ? Math.floor(p.t / 3) % 2 : 0;
          const f = spin ? 'p_fan1' : 'p_fan0';
          if (s.fy) for (let i = 0; i < wind.w; i += 32) p.foot(f, x + i + 16, y + wind.h);
          else for (let i = 0; i < wind.h; i += 32) p.sprite(f, (s.fx ?? 0) > 0 ? x : x + wind.w, y + i + 16, false, false, 1, Math.PI / 2);
          if (!wind.fx && !wind.fy) return;
          // Riscos de ar deixam a direção do vento visível.
          for (let i = 0; i < 7; i++) {
            const a = (i * 53 + p.t * 4) % (s.fy ? wind.h : wind.w);
            if (s.fy) p.rect(x + ((i * 37) % wind.w), y + wind.h - a, 1, 8, 0xbfe8ff, 0.5);
            else p.rect((s.fx ?? 0) > 0 ? x + a : x + wind.w - a, y + ((i * 29) % wind.h), 8, 1, 0xbfe8ff, 0.5);
          }
        },
      };
    }
    case 'head': {
      // Cabeçote de impressão: para, avisa, despeja tinta e segue.
      const span = s.w * TILE, len = s.len * TILE;
      let hx = x, c = 0;
      return {
        step(w) {
          c = w.tick % s.period;
          const lap = Math.floor(w.tick / s.period);
          const at = (n: number): number => x + ((n * 5) % 7) / 6 * span;
          if (c === Math.ceil(s.period * 0.4) && inView(w, hx, hx)) w.sfx('aviso');
          const k = Math.min(1, c / (s.period * 0.4));
          hx = at(lap) + (at(lap + 1) - at(lap)) * k;
          if (c > s.period * 0.75) {
            w.hurtRect(hx - 6, y, 12, len);
            if (c % 8 === 0 && inView(w, hx, hx)) { w.sfx('tinta'); w.burst(hx, y + len, 'tinta', 3); }
          }
        },
        draw(p, w) {
          if (!inView(w, x, x + span)) return;
          p.rect(x - 16, y - 3, span + 32, 3, 0x4a4460);
          if (c > s.period * 0.75) { p.rect(hx - 7, y, 14, len, 0x2a1a50); p.rect(hx - 4, y, 8, len, 0xd03a9a); }
          else if (c > s.period * 0.4 && c % 10 < 5) p.rect(hx - 1, y, 2, len, 0xff5a7a, 0.6);
          p.sprite('p_cabecote', hx, y);
        },
      };
    }
    case 'clock': {
      let taken = false;
      return {
        step(w) {
          if (taken) return;
          for (const pl of w.players) {
            if (!pl.alive || Math.abs(pl.x - x) > 14 || Math.abs(pl.y - 13 - y) > 20) continue;
            taken = true;
            w.addTime(15);
            w.sfx('item');
            w.float('+15S', x, y - 10);
          }
        },
        draw(p) { if (!taken) p.sprite('p_relogio', x, y + Math.sin(p.t * 0.08) * 2); },
      };
    }
    case 'cascata': {
      const wind = { x, y, w: s.w * TILE, h: s.h * TILE, fx: 0, fy: 0 };
      let c = 0;
      return {
        wind,
        step(w) {
          c = (w.tick + phase) % s.period;
          wind.fy = c > s.period * 0.5 ? 0.4 : 0; // mais forte que a subida do pulo: tem de esperar passar
          if (c === Math.ceil(s.period * 0.5) - 40 && Math.abs(y + wind.h / 2 - w.cam.y - 135) < 200) w.sfx('aviso');
        },
        draw(p, w) {
          if (y > w.cam.y + 290 || y + wind.h < w.cam.y - 20) return;
          p.rect(x - 4, y - 6, wind.w + 8, 6, 0x6a7488);
          const warn = c > s.period * 0.5 - 40;
          if (wind.fy) p.rect(x, y, wind.w, wind.h, 0x3a90d0, 0.45);
          for (let i = 0; i < (wind.fy ? 14 : warn ? 6 : 2); i++) p.rect(x + ((i * 37) % (wind.w - 2)), y + ((i * 53 + p.t * 6) % (wind.h - 14)), 2, 14, 0xc8ecff, 0.8);
        },
      };
    }
    default: return makeTrap(s);
  }
}
