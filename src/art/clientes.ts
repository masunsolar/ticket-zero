import { LOOKS, person } from './people';
import { Pix, type Sprites } from './pix';
import type { LegId } from '../sim/player';

type Pose = 'idle' | 'ergue' | 'aponta' | number;
interface Figure {
  skin: string; shade: string; top: string; topLo: string; legs: string; legsLo: string; shoe: string;
  /** Meia largura do tronco. */
  wide: number;
  head(p: Pix, x: number, y: number, open: boolean): void;
  /** Detalhes da roupa; (x, y) = centro do peito. */
  torso(p: Pix, x: number, y: number): void;
  /** O que segura na mão da frente. */
  hand(p: Pix, x: number, y: number): void;
  chair?: boolean;
}

/** Esqueleto comum dos clientes: mesmas proporções, com roupa, cabelo e objeto próprios. */
function client(f: Figure, pose: Pose): Pix {
  const p = new Pix(72, 82), cx = 34, foot = 80, run = typeof pose === 'number';
  const hip = foot - (f.chair ? 22 : 20), a = run ? (pose / 8) * Math.PI * 2 : 0;
  if (f.chair) {
    p.rect(cx - 14, hip - 20, 4, 22, 'J').rect(cx - 14, hip + 2, 26, 4, 'J').rect(cx - 2, hip + 6, 4, 8, 'G').rect(cx - 12, hip + 14, 24, 2, 'm');
    for (const x of [-12, 9]) p.rect(cx + x, hip + 16, 4, 4, 'k');
    p.line(cx, hip, cx + 11, hip + 1, f.legs, 7).line(cx + 11, hip + 1, cx + 12, foot - 6, f.legsLo, 5).rect(cx + 10, foot - 6, 9, 4, f.shoe);
  } else {
    const s = run ? Math.cos(a) * 10 : 5, up = run ? Math.max(0, Math.sin(a)) * 6 : 0, dn = run ? Math.max(0, -Math.sin(a)) * 6 : 0;
    p.line(cx - 3, hip, cx - s, foot - 3 - dn, f.legsLo, 6).rect(cx - s - 3, foot - 4 - dn, 9, 3, f.shoe);
    p.line(cx + 3, hip, cx + s, foot - 3 - up, f.legs, 6).rect(cx + s - 3, foot - 4 - up, 9, 3, f.shoe);
  }
  const y = hip - 12, sh = hip - 20, up = pose === 'ergue' || run;
  if (up) p.line(cx - f.wide + 2, sh, cx - f.wide - 6, sh - 10, f.topLo, 5).line(cx - f.wide - 6, sh - 10, cx - f.wide - 4, sh - 20, f.topLo, 4).rect(cx - f.wide - 7, sh - 25, 5, 5, f.skin);
  else p.line(cx - f.wide + 2, sh, cx - f.wide - 4, hip - 4, f.topLo, 5).rect(cx - f.wide - 7, hip - 4, 5, 5, f.skin);
  p.ellipse(cx, y, f.wide, 13, f.top).ellipse(cx - f.wide / 2, y + 1, f.wide / 2, 11, f.topLo).ellipse(cx + 2, y, f.wide - 3, 12, f.top);
  f.torso(p, cx, y);
  p.rect(cx - 2, sh - 7, 7, 6, f.shade);
  f.head(p, cx + 2, sh - 14, pose !== 'idle');
  const [hx, hy] = up ? [cx + f.wide + 6, sh - 18] : pose === 'aponta' ? [cx + f.wide + 14, sh + 1] : [cx + f.wide + 5, hip - 6];
  p.line(cx + f.wide - 3, sh + 1, (cx + f.wide + hx) / 2 + 1, (sh + hy) / 2 + 2, f.top, 5).line((cx + f.wide + hx) / 2 + 1, (sh + hy) / 2 + 2, hx, hy, f.top, 4).rect(hx - 2, hy - 2, 5, 5, f.skin);
  f.hand(p, hx, hy);
  return p.outline();
}
const face = (p: Pix, x: number, y: number, skin: string, shade: string, open: boolean): void => {
  p.ellipse(x, y, 9, 10, skin).ellipse(x + 9, y + 1, 2, 2, shade).rect(x + 2, y - 3, 4, 4, 'w').rect(x + 7, y - 3, 3, 4, 'w').rect(x + 4, y - 2, 2, 3, 'k').rect(x + 8, y - 2, 2, 3, 'k');
  if (open) p.rect(x + 2, y + 4, 7, 4, 'k').rect(x + 3, y + 6, 5, 1, 'r'); else p.rect(x + 3, y + 5, 6, 1, 'R');
};

const FIGURES: Record<string, Figure> = {
  urgencia: {
    skin: 's', shade: 'S', top: 'r', topLo: 'R', legs: 'M', legsLo: 'k', shoe: 'R', wide: 11,
    head(p, x, y, o) { p.ellipse(x - 5, y - 10, 6, 6, 'o').ellipse(x - 2, y - 3, 11, 10, 'o'); face(p, x + 1, y, 's', 'S', o); p.ellipse(x - 1, y - 8, 9, 4, 'o').line(x + 1, y - 6, x + 5, y - 4, 'k').line(x + 11, y - 6, x + 7, y - 4, 'k').rect(x - 6, y + 4, 2, 4, 'y').ellipse(x - 5, y - 11, 3, 2, 'Y'); },
    torso(p, x, y) { p.rect(x - 9, y + 8, 21, 7, 'R').rect(x + 2, y - 9, 3, 16, 'w').rect(x - 6, y - 3, 7, 5, 'y').rect(x - 5, y - 2, 5, 1, 'k').ellipse(x + 3, y - 10, 5, 2, 'w'); },
    hand(p, x, y) { p.rect(x - 1, y - 9, 4, 8, 'T').ellipse(x + 1, y - 10, 3, 2, 't').rect(x - 4, y - 1, 10, 4, 'G').rect(x - 4, y + 3, 10, 2, 'r'); },
  },
  minutinho: {
    skin: 's', shade: 'S', top: 'N', topLo: 'V', legs: 't', legsLo: 'T', shoe: 'h', wide: 14, chair: true,
    head(p, x, y, o) { face(p, x, y, 's', 'S', o); p.rect(x - 9, y - 2, 4, 8, 'H').ellipse(x - 1, y - 9, 6, 1, 0xf4c8a0).rect(x + 1, y + 2, 9, 2, 'H').rect(x + 1, y - 5, 5, 1, 'H').rect(x + 7, y - 5, 4, 1, 'H').line(x - 8, y - 6, x - 2, y - 11, 'k', 2).line(x - 2, y - 11, x + 4, y - 9, 'k', 2).ellipse(x - 7, y + 1, 3, 4, 'k').line(x - 6, y + 5, x + 3, y + 8, 'k'); },
    torso(p, x, y) { for (let i = -8; i < 12; i += 6) p.line(x - 11, y + i, x + 12, y + i, 'n'); p.rect(x + 1, y - 10, 2, 22, 'N').rect(x + 1, y - 6, 2, 2, 'y').rect(x + 1, y + 1, 2, 2, 'y'); },
    hand(p, x, y) { p.rect(x - 2, y - 8, 8, 9, 'C').rect(x - 1, y - 7, 6, 5, 'c').rect(x + 1, y + 1, 2, 3, 'm').rect(x, y - 6, 2, 1, 'w'); },
  },
  clicador: {
    skin: 'd', shade: 'D', top: 'w', topLo: 'l', legs: 'j', legsLo: 'J', shoe: 'h', wide: 11,
    head(p, x, y, o) { for (const [a, b] of [[-9, -8], [-4, -13], [3, -13], [8, -9], [-11, -1]]) p.line(x, y - 4, x + a, y + b, 'l', 4); face(p, x, y, 'd', 'D', o); p.ellipse(x - 2, y - 8, 7, 3, 'l').rect(x, y - 5, 7, 1, 'k').rect(x, y + 1, 7, 1, 'k').rect(x, y - 5, 1, 7, 'k').rect(x + 6, y - 5, 1, 7, 'k').rect(x + 8, y - 5, 4, 1, 'k').rect(x + 8, y + 1, 4, 1, 'k').rect(x + 11, y - 5, 1, 7, 'k'); },
    torso(p, x, y) { p.rect(x + 2, y - 11, 5, 14, 'c').rect(x + 4, y - 10, 2, 12, 'P').rect(x - 9, y + 6, 20, 14, 'w').rect(x - 9, y + 6, 5, 14, 'l').rect(x + 2, y + 4, 1, 16, 'g').line(x - 4, y - 10, x + 1, y + 1, 'm').ellipse(x + 1, y + 2, 2, 2, 'g').rect(x - 7, y - 1, 5, 4, 'g').rect(x - 6, y - 3, 1, 3, 'r').rect(x - 4, y - 3, 1, 3, 'b'); },
    hand(p, x, y) { p.ellipse(x + 2, y - 2, 5, 4, 'l').rect(x + 2, y - 6, 1, 4, 'g').line(x - 2, y - 2, x - 6, y + 8, 'k').rect(x + 4, y - 4, 2, 2, 'r'); },
  },
  gestora: {
    skin: 'd', shade: 'D', top: 'v', topLo: 'V', legs: 'V', legsLo: 'M', shoe: 'k', wide: 10,
    head(p, x, y, o) { p.ellipse(x - 2, y, 12, 13, 'k'); face(p, x + 1, y, 'd', 'D', o); p.ellipse(x - 1, y - 9, 10, 4, 'k').rect(x - 11, y - 6, 5, 18, 'k').line(x - 6, y - 9, x + 6, y - 10, 'm', 2).rect(x + 2, y - 5, 5, 1, 'k').rect(x + 8, y - 5, 3, 1, 'k').rect(x - 6, y + 4, 2, 3, 'y'); },
    torso(p, x, y) { p.line(x + 1, y - 10, x + 5, y + 2, 'w', 3).line(x - 4, y - 11, x + 3, y + 3, 'V', 2).rect(x + 3, y + 5, 2, 2, 'y').rect(x - 7, y - 4, 4, 5, 'y'); },
    hand(p, x, y) { p.rect(x - 1, y - 11, 11, 14, 'T').rect(x, y - 9, 9, 11, 'w').rect(x + 2, y - 12, 5, 3, 'g').rect(x + 1, y - 7, 7, 1, 'r').rect(x + 1, y - 5, 5, 1, 'g').rect(x + 1, y - 3, 7, 1, 'g').rect(x + 1, y - 1, 4, 1, 'g'); },
  },
  gaucho: {
    skin: 's', shade: 'S', top: 'l', topLo: 'g', legs: 'm', legsLo: 'M', shoe: 'h', wide: 12,
    // Chapéu de aba larga, lenço, bigodão e meia cara de metal com olho de laser.
    head(p, x, y, o) { face(p, x, y, 's', 'S', o); p.rect(x - 9, y - 6, 8, 14, 'g').rect(x - 9, y - 6, 1, 14, 'w').rect(x - 6, y + 4, 2, 2, 'm').rect(x + 1, y - 4, 5, 5, 'k').rect(x + 2, y - 3, 3, 3, 'r').set(x + 3, y - 2, 'w').rect(x + 1, y + 3, 10, 2, 'h').rect(x, y + 4, 3, 3, 'h').rect(x + 10, y + 4, 2, 3, 'h').ellipse(x, y - 9, 15, 3, 'H').ellipse(x, y - 13, 8, 5, 'H').rect(x - 8, y - 11, 17, 2, 'r').line(x + 1, y - 7, x + 6, y - 5, 'k').line(x + 12, y - 7, x + 8, y - 5, 'k'); },
    torso(p, x, y) { p.rect(x - 5, y - 13, 13, 4, 'r').line(x + 2, y - 10, x + 6, y - 2, 'r', 3).line(x + 1, y - 10, x - 3, y - 3, 'R', 3).rect(x - 11, y + 8, 24, 4, 'T').rect(x, y + 7, 6, 6, 'y').rect(x - 8, y - 2, 5, 6, 'G').rect(x - 7, y - 1, 3, 1, 'c').rect(x - 7, y + 1, 3, 1, 'n'); },
    hand(p, x, y) { p.line(x - 1, y - 9, x + 7, y - 3, 'k', 4).rect(x - 4, y - 12, 6, 6, 'k').rect(x + 5, y - 4, 6, 6, 'k').rect(x - 2, y - 11, 2, 2, 'r').line(x + 7, y + 2, x + 2, y + 9, 'k'); },
  },
  exigente: {
    skin: 's', shade: 'S', top: 'C', topLo: 'J', legs: 'k', legsLo: 'M', shoe: 'r', wide: 11,
    // Coque apertado, óculos na ponta do nariz e sobrancelha que nunca desce.
    head(p, x, y, o) { p.ellipse(x - 6, y - 11, 6, 6, 'R').ellipse(x - 1, y - 3, 11, 10, 'R'); face(p, x + 1, y, 's', 'S', o); p.ellipse(x - 1, y - 9, 9, 3, 'R').rect(x + 2, y - 4, 5, 5, 'y').rect(x + 3, y - 3, 3, 3, 'w').rect(x + 8, y - 4, 4, 5, 'y').rect(x + 9, y - 3, 2, 3, 'w').rect(x + 4, y - 2, 2, 2, 'k').rect(x + 9, y - 2, 2, 2, 'k').line(x + 1, y - 8, x + 6, y - 6, 'k', 2).line(x + 12, y - 9, x + 8, y - 6, 'k', 2).rect(x - 10, y - 14, 3, 1, 'y').rect(x + 3, y + 6, 6, 1, 'r'); },
    torso(p, x, y) { p.line(x + 2, y - 11, x + 4, y + 4, 'w', 4).line(x - 3, y - 11, x + 2, y + 5, 'J', 2).line(x + 9, y - 10, x + 6, y + 5, 'J', 2).rect(x + 3, y - 8, 3, 3, 'r').rect(x - 9, y - 3, 5, 4, 'y').rect(x - 8, y - 2, 3, 1, 'r').rect(x - 10, y + 9, 22, 3, 'k'); },
    hand(p, x, y) { p.rect(x - 2, y - 13, 6, 6, 'T').rect(x - 1, y - 8, 4, 5, 't').rect(x - 6, y - 4, 14, 5, 'm').rect(x - 6, y + 1, 14, 3, 'r'); },
  },
};

export function addClients(o: Sprites): void {
  for (const [k, f] of Object.entries(FIGURES)) {
    for (const pose of ['idle', 'ergue', 'aponta'] as const) o.set(`${k}_${pose}`, client(f, pose));
    if (!f.chair) for (let i = 0; i < 8; i++) o.set(`${k}_r${i}`, client(f, i));
    // O retrato é a própria cabeça ampliada: um desenho só para manter.
    const face2 = new Pix(24, 24).rect(0, 0, 24, 24, { urgencia: 'Y', minutinho: 'T', clicador: 'C', gestora: 'P', gaucho: 'o', exigente: 'N' }[k]!);
    face2.ellipse(10, 28, 12, 8, f.top).rect(8, 18, 7, 5, f.shade);
    f.head(face2, 11, 12, false);
    o.set(`ret_${k}`, face2.scale(2));
  }
  // ---- fusão: metade da cabeça de cada um, corpo de monitores, cabos e laudos
  const half = (f: Figure): Pix => { const q = new Pix(44, 42); f.head(q, 21, 24, true); return q; };
  const ga = half(FIGURES.gaucho), ex = half(FIGURES.exigente), mixed = new Pix(44, 42);
  for (let y = 0; y < 42; y++) for (let x = 0; x < 44; x++) { const c = (x < 23 ? ga : ex).get(x, y); if (c >= 0) mixed.set(x, y, c); }
  mixed.rect(22, 27, 10, 2, 'h').line(23, 6, 22, 22, 'k').line(22, 22, 24, 34, 'k').outline();
  o.set('sup_cabeca', mixed.scale(2));
  const sf = new Pix(24, 24).rect(0, 0, 24, 24, 'R');
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const c = mixed.get(x + 10, y + 12); if (c >= 0) sf.set(x, y, c); }
  o.set('ret_supremo', sf.scale(2));
  const mon = (k: number): Pix => { const q = new Pix(54, 46).box(1, 1, 52, 38, 'm', 'g', 'k').rect(5, 5, 44, 30, k ? 'r' : 'M').rect(20, 39, 14, 5, 'G'); if (k) q.rect(25, 9, 5, 13, 'w').rect(25, 25, 5, 5, 'w').rect(5, 5, 44, 2, 'y').rect(5, 33, 44, 2, 'y'); else for (let i = 0; i < 5; i++) q.rect(9, 10 + i * 5, 14 + ((i * 11) % 20), 1, 'm'); return q.outline(); };
  o.set('sup_mon0', mon(0)); o.set('sup_mon1', mon(1));
  const body = new Pix(190, 176);
  body.ellipse(95, 118, 80, 60, 'M').ellipse(92, 84, 66, 50, 'J').rect(18, 130, 154, 46, 'M').ellipse(60, 176, 44, 26, 'k').ellipse(140, 176, 44, 26, 'k');
  // pilhas de papel e monitores velhos encaixados no corpo
  for (let i = 0; i < 16; i++) { const x = 24 + ((i * 53) % 128), y = 44 + ((i * 37) % 112); if (i % 3) { for (let j = 0; j < 5; j++) body.rect(x + (j % 2), y + j * 3, 26, 2, j % 2 ? 'l' : 'w'); } else body.box(x, y, 34, 24, 'G', 'g', 'k').rect(x + 3, y + 3, 28, 16, 'V').rect(x + 6, y + 7, 12, 1, 'c').rect(x + 6, y + 11, 18, 1, 'p'); }
  for (let i = 0; i < 9; i++) for (let t = 0; t <= 160; t++) { const a = t / 160, x0 = 20 + i * 18, x1 = 160 - i * 14; body.rect(x0 + (x1 - x0) * a, 50 + i * 6 + Math.sin(a * Math.PI) * (40 + i * 7), 3, 3, ['r', 'b', 'y', 'n', 'k'][i % 5]); }
  body.rect(40, 34, 110, 12, 'r').line(80, 44, 96, 70, 'r', 6).line(110, 44, 96, 70, 'R', 6); // o lenço
  o.set('sup_corpo', body.outline());
  const fist = new Pix(56, 190);
  for (let y = 0; y < 146; y += 9) fist.rect(18 + Math.round(Math.sin(y * 0.09) * 3), y, 20, 8, y % 18 ? 'J' : 'j').rect(20 + Math.round(Math.sin(y * 0.09) * 3), y + 1, 3, 6, 'r');
  fist.box(4, 144, 48, 42, 'G', 'g', 'm').rect(8, 148, 40, 18, 'V').rect(12, 152, 20, 2, 'c').rect(12, 157, 12, 2, 'p');
  for (let i = 0; i < 4; i++) fist.box(5 + i * 12, 170, 11, 18, 's', 'w', 'S');
  o.set('sup_punho', fist.outline());
  const palm = new Pix(58, 30).ellipse(20, 15, 17, 12, 's').ellipse(18, 18, 14, 9, 'S').box(1, 5, 16, 20, 'G', 'g', 'm').rect(4, 8, 9, 6, 'V');
  for (let i = 0; i < 4; i++) palm.rect(32, 4 + i * 6, 22 - Math.abs(i - 1) * 3, 5, 's').rect(50 - Math.abs(i - 1) * 3, 4 + i * 6, 4, 4, 'r');
  o.set('sup_palma', palm.outline());
  o.set('sup_torre', new Pix(34, 22).box(2, 5, 20, 14, 'l', 'w', 'g').rect(20, 8, 12, 6, 'm').rect(30, 7, 3, 8, 'r').rect(5, 8, 10, 4, 'k').rect(6, 9, 3, 2, 'r').outline());
  for (const k of [0, 1]) o.set(`sup_nucleo${k}`, new Pix(60, 60).ellipse(30, 30, 28, 28, k ? 'p' : 'P').ellipse(30, 30, 24, 24, 'M').ellipse(30, 30, k ? 21 : 19, k ? 21 : 19, k ? 'y' : 'o').rect(16, 21, 28, 18, 'w').rect(16, 21, 28, 4, 'r').rect(19, 28, 16, 1, 'k').rect(19, 31, 20, 1, 'k').rect(19, 34, 10, 1, 'k').ellipse(16, 30, 2, 2, k ? 'y' : 'o').ellipse(44, 30, 2, 2, k ? 'y' : 'o').outline());

  const looks = [{ ...LOOKS.perg, shirt: 'c', shade: 'C', pants: 'G', pantsShade: 'm', short: false }, { ...LOOKS.mex, shirt: 'o', shade: 'Y', pants: 'j', pantsShade: 'J' }];
  looks.forEach((l, n) => {
    const arm = { front: [6, 1] as [number, number], back: [-4, 6] as [number, number], extra: (p: Pix, x: number, y: number): void => { p.rect(x + 5, y - 3, 5, 6, 'w').rect(x + 6, y - 1, 3, 1, 'r'); } };
    for (let i = 0; i < 8; i++) o.set(`pac${n}_r${i}`, person(l, { ...arm, leg: `r${i}` as LegId }));
    o.set(`pac${n}_idle`, person(l, { ...arm, leg: 'stand' }));
  });

  // ---- projéteis e peças de luta
  const sheet = (w: number, h: number): Pix => { const p = new Pix(w + 2, h + 2).rect(1, 1, w, h, 'w').rect(1, 1, w, 2, 'C'); for (let y = 5; y < h - 1; y += 2) p.rect(3, y, w - 4 - (y % 3), 1, 'g'); return p; };
  o.set('e_laudo', sheet(12, 13).rect(9, 10, 3, 3, 'r').outline('m'));
  o.set('l_laudo', sheet(16, 18).rect(4, 13, 10, 3, 'y').outline());
  o.set('e_guia', sheet(11, 13).rect(1, 1, 11, 3, 'v').outline('m'));
  o.set('e_carimbo', new Pix(16, 16).ellipse(8, 8, 7, 7, 'r').ellipse(8, 8, 5, 5, 'w').rect(4, 7, 9, 3, 'r').rect(7, 4, 2, 8, 'R').outline('R'));
  o.set('e_popup', new Pix(17, 13).box(1, 1, 15, 11, 'l', 'w', 'g').rect(1, 1, 15, 3, 'b').rect(13, 1, 2, 2, 'r').rect(6, 8, 5, 2, 'g').outline());
  const tube = (c: string, cap: string): Pix => new Pix(8, 17).rect(1, 1, 6, 4, cap).rect(2, 5, 4, 9, 'l').rect(2, 8, 4, 6, c).rect(3, 14, 2, 1, c).rect(2, 6, 1, 7, 'w').outline();
  o.set('e_tubo', tube('r', 'v'));
  ['r', 'y', 'c'].forEach((c, i) => o.set(`l_tubo${i}`, tube(c, ['R', 'Y', 'C'][i])));
  const bars = (p: Pix, x: number, y: number, n: number, h: number): Pix => { for (let i = 0; i < n; i++) if ((i * 7) % 5 < 3) p.rect(x + i, y, 1, h, 'k'); return p; };
  o.set('e_etiqueta', bars(new Pix(18, 11).rect(1, 1, 16, 9, 'w'), 3, 2, 12, 5).rect(3, 8, 8, 1, 'g').outline('o'));
  const pile = new Pix(28, 24);
  for (let i = 0; i < 7; i++) pile.rect(3 + ((i * 5) % 3), 21 - i * 3, 21, 2, 'w').rect(3 + ((i * 5) % 3), 22 - i * 3, 21, 1, 'g');
  o.set('l_pilha', pile.rect(5, 2, 20, 2, 'l').rect(8, 3, 8, 1, 'r').outline());
  o.set('l_janela', new Pix(68, 42).box(1, 1, 66, 26, 'm', 'l', 'k').rect(2, 2, 64, 7, 'B').rect(4, 4, 18, 2, 'w').rect(59, 3, 5, 5, 'r').rect(61, 4, 1, 3, 'w')
    .box(19, 27, 30, 13, 'l', 'w', 'g').mat(28, 30, ['.kk..k.k', 'k..k.kk.', 'k..k.k..', 'k..k.kk.', '.kk..k.k']).outline());
  o.set('l_cursor', new Pix(12, 17).mat(1, 1, ['w.........', 'ww........', 'www.......', 'wwww......', 'wwwww.....', 'wwwwww....', 'wwwwwww...', 'wwwwwwww..', 'wwwww.....', 'ww.ww.....', 'w...ww....', '....ww....']).outline());
  o.set('l_plugue', new Pix(16, 12).box(5, 2, 9, 8, 'C', 'c', 'J').rect(1, 3, 4, 2, 'y').rect(1, 7, 4, 2, 'y').outline());
  o.set('l_crono', new Pix(18, 20).rect(7, 1, 4, 3, 'g').rect(13, 4, 3, 2, 'r').ellipse(9, 11, 7, 7, 'R').ellipse(9, 11, 5, 5, 'w').line(9, 11, 9, 7, 'k').line(9, 11, 12, 12, 'r').outline());
  o.set('l_leitor', new Pix(30, 18).box(3, 2, 24, 9, 'G', 'g', 'm').rect(7, 11, 16, 3, 'k').rect(8, 12, 14, 1, 'r').rect(6, 4, 4, 2, 'n').outline());
  for (const k of [0, 1]) {
    const m = new Pix(92, 60);
    m.box(4, 3, 84, 54, 'l', 'w', 'g').rect(4, 40, 84, 3, k ? 'o' : 'C').box(44, 9, 36, 22, 'M', 'm', 'k');
    if (k) m.rect(47, 12, 30, 16, 'R').rect(60, 13, 4, 9, 'y').rect(60, 24, 4, 3, 'y');
    else m.rect(47, 12, 30, 16, 'V').line(49, 24, 55, 18, 'n').line(55, 18, 61, 22, 'n').line(61, 22, 74, 14, 'n');
    m.rect(8, 8, 30, 4, 'g').rect(8, 16, 30, 20, 'k'); ['r', 'y', 'c', 'r', 'v'].forEach((c, i) => m.rect(10 + i * 6, 19, 4, 14, 'l').rect(10 + i * 6, 25, 4, 8, c));
    bars(m.rect(10, 45, 26, 9, 'w'), 12, 46, 22, 6); m.rect(46, 47, 5, 4, k ? 'r' : 'n').rect(54, 47, 5, 4, 'y').rect(6, 56, 8, 3, 'k').rect(78, 56, 8, 3, 'k');
    o.set(`l_analisador${k}`, m.outline());
    const r = new Pix(34, 12).rect(4, 5, 26, 6, 'G').rect(4, 5, 26, 1, 'g');
    for (const x of k ? [6, 16, 26] : [10, 22]) r.rect(x, 1, 3, 6, 'l').rect(x, 3, 3, 4, 'r');
    o.set(`l_rotor${k}`, r.outline());
  }

  // ---- peças dos chefes finais
  o.set('e_telefone', new Pix(17, 13).line(3, 4, 13, 4, 'r', 4).rect(1, 4, 6, 6, 'r').rect(10, 4, 6, 6, 'r').rect(2, 8, 4, 2, 'R').rect(11, 8, 4, 2, 'R').rect(3, 3, 10, 1, 'o').outline());
  o.set('e_sinal', new Pix(16, 16).ellipse(8, 8, 7, 7, 'y').ellipse(8, 8, 5, 5, 'k').ellipse(8, 8, 3, 3, 'o').rect(7, 7, 2, 2, 'w').outline('Y'));
  o.set('l_carimbao', new Pix(66, 62).box(25, 1, 16, 14, 'T', 't', 'D').rect(28, 14, 10, 14, 't').rect(28, 14, 2, 14, 'w').box(5, 27, 56, 20, 'm', 'G', 'M').box(2, 46, 62, 14, 'r', 'o', 'R').rect(10, 32, 46, 9, 'w').rect(14, 35, 38, 3, 'R').outline());
  const gate = new Pix(28, 64).box(2, 4, 8, 59, 'g', 'w', 'G').rect(3, 8, 6, 5, 'r');
  for (const y of [18, 32, 46]) gate.rect(10, y, 16, 4, 'l').rect(10, y + 3, 16, 1, 'G').rect(22, y, 4, 4, 'r');
  o.set('l_catraca', gate.outline());
  for (const k of [0, 1]) o.set(`comp${k}`, new Pix(32, 30).box(3, 2, 26, 19, 'l', 'w', 'g').rect(6, 5, 20, 13, k ? 'R' : 'B').rect(k ? 14 : 8, k ? 6 : 8, k ? 4 : 12, k ? 7 : 1, k ? 'w' : 'c').rect(k ? 14 : 8, k ? 15 : 11, k ? 4 : 8, k ? 2 : 1, k ? 'w' : 'c').rect(13, 21, 6, 4, 'g').box(5, 24, 22, 5, 'l', 'w', 'G').rect(23, 26, 2, 1, k ? 'r' : 'n').outline());

  // ---- cenário de laboratório
  const D = (k: string, w: number, h: number, f: (p: Pix) => void): void => { const p = new Pix(w, h); f(p); o.set(`d_${k}`, p.outline(0x24323a)); };
  D('bancada', 66, 40, p => { p.rect(1, 20, 64, 4, 'l').rect(1, 24, 64, 2, 'g').rect(4, 26, 26, 13, 'C').rect(36, 26, 26, 13, 'C').rect(15, 31, 4, 1, 'w').rect(47, 31, 4, 1, 'w').rect(6, 12, 24, 3, 'T'); ['r', 'y', 'c', 'r', 'v'].forEach((c, i) => p.rect(8 + i * 4, 7, 3, 12, 'l').rect(8 + i * 4, 11, 3, 7, c)); p.rect(5, 17, 26, 3, 'T').box(40, 6, 18, 12, 'm', 'G', 'k').rect(42, 8, 14, 8, 'V').line(43, 14, 54, 10, 'n').rect(47, 18, 4, 2, 'm'); });
  D('centrifuga', 34, 34, p => { p.box(2, 12, 30, 21, 'l', 'w', 'g').ellipse(17, 11, 13, 8, 'g').ellipse(17, 11, 10, 6, 'k').ellipse(17, 11, 3, 2, 'g'); for (const [x, y] of [[10, 9], [24, 9], [12, 14], [22, 14]]) p.rect(x, y, 2, 2, 'r'); p.rect(6, 24, 12, 5, 'V').rect(8, 26, 7, 1, 'n').rect(23, 24, 4, 4, 'r'); });
  D('etiquetadora', 30, 28, p => { p.box(3, 9, 24, 18, 'G', 'g', 'm').rect(6, 6, 16, 5, 'w').rect(8, 20, 14, 2, 'k'); bars(p.rect(9, 1, 12, 8, 'w'), 10, 2, 10, 5); p.rect(22, 14, 3, 3, 'n'); });
  D('geladeira', 32, 62, p => { p.box(1, 1, 30, 60, 'l', 'w', 'g').rect(4, 5, 24, 40, 'C').rect(5, 6, 3, 38, 'c'); for (const y of [16, 29, 42]) { p.rect(4, y, 24, 2, 'w'); for (let i = 0; i < 5; i++) p.rect(7 + i * 4, y - 6, 2, 6, ['r', 'y', 'v', 'r', 'c'][(i + y) % 5]); } p.rect(24, 48, 4, 8, 'G').rect(5, 50, 10, 4, 'k').rect(6, 51, 6, 1, 'n'); });
  D('analisador', 92, 60, p => { p.blit(o.get('l_analisador0')!, 0, 0); });
}
