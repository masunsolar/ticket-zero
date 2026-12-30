import { Pix, type Sprites } from './pix';
import { LEGS, type AimId, type LegId } from '../sim/player';

/** Cabeças 10x10 olhando para a direita. O corpo é montado por código (rig) em volta delas. */
const HEADS = {
  teo: ['..hhhhhh..', '.hHHHhhhh.', 'hHhhhhhhhh', 'hhGGhhsshs', 'hGggGsswks', 'hGggGsswks', '.hGGssssss', '..GssssssS', '..gGGggSS.', '...sssS...'],
  duda: ['..VVVVVV..', '.VvvVVVVV.', 'VvVVVVVVVV', 'VVGGVVddVd', 'VGggGddwkd', 'VGggGddwkd', 'VVGGdddddd', 'VVGdddddrd', 'VVgGGggDD.', 'VV.dddD...'],
  kaua: ['..oooooo..', '.ooYooooo.', 'oooooooooo', 'hhhhddddd.', 'hhddddwkdd', 'hdddddwkdd', '.ddddddddd', '.dddwwwwwd', '..ddddddd.', '...dddD...'],
  urg: ['...hhhh...', '..ssssss..', '.sssssssss', 'hssskssksk', 'hsssswksws', 'hsssswkswk', '.sssssssss', '.ssskkkkks', '..sskrrrk.', '...skkkk..'],
  mex: ['..gggggg..', '.gllllggg.', 'gGGGGGGGGG', 'gsssssssss', 'gssskwwkwk', 'gsssskkskk', '.sssssssss', '.ssggggggs', '..sssssss.', '...sssS...'],
  foto: ['.yyy......', 'yyyyyyyy..', 'yyYyyyyyy.', 'yyyyysssss', 'yysssswkss', 'yyssspwkss', 'yy.sssssss', 'yy.ssssrrs', 'y...sssss.', '....ssS...'],
  perg: ['...lll....', '..lllll...', '.lgllllll.', 'lglllsssss', 'llsscwcwcs', 'llssckcwcs', '.lssscsscs', '.lssssssss', '..sspppss.', '...sssS...'],
} as const;
/** Nuca do Téo, com a haste do headset: fases de frente. */
const NUCA = ['..hhhhhh..', '.hhHHHhhh.', 'hhhhhhhhhh', 'hGGGGGGGGh', 'ggHhhhhHgg', 'gghhhhhhgg', '.ghhhhhhg.', '..hhhhhh..', '..ssssss..', '...sSSs...'];
export type HeadId = keyof typeof HEADS;

interface Look { head: HeadId; shirt: string; shade: string; pants: string; pantsShade: string; skin: string; shoe: string; short?: boolean; badge?: boolean; back?: boolean; tie?: string }
export const LOOKS: Record<HeadId, Look> = {
  teo: { head: 'teo', shirt: 'b', shade: 'B', pants: 'j', pantsShade: 'J', skin: 's', shoe: 'w', badge: true },
  duda: { head: 'duda', shirt: 'n', shade: 'N', pants: 'm', pantsShade: 'M', skin: 'd', shoe: 'r', badge: true },
  kaua: { head: 'kaua', shirt: 'y', shade: 'Y', pants: 'b', pantsShade: 'B', skin: 'd', shoe: 'w', badge: true },
  urg: { head: 'urg', shirt: 'w', shade: 'l', pants: 'G', pantsShade: 'm', skin: 's', shoe: 'h', tie: 'r' },
  mex: { head: 'mex', shirt: 't', shade: 'T', pants: 'h', pantsShade: 'D', skin: 's', shoe: 'k' },
  foto: { head: 'foto', shirt: 'p', shade: 'P', pants: 'B', pantsShade: 'J', skin: 's', shoe: 'w' },
  perg: { head: 'perg', shirt: 'v', shade: 'V', pants: 'P', pantsShade: 'V', skin: 's', shoe: 'h', short: true },
};

const GUN_H = ['rrrrrrrr.', 'RRRRRRRgg', '.Rr......'];
const GUN_V = ['.g.', '.gR', 'rRR', 'rR.', 'rR.', 'rR.', 'rRr', 'rR.'];
const GUN_D = ['......g', '....rgg', '...rrR.', '..rrR..', '.rrR...', 'rrR....', 'RR.....'];

const W = 48, H = 46, CX = 24;
/** Arma por mira: matriz, deslocamento a partir do ombro e posição da mão. */
const GUNS: Record<Exclude<AimId, 'p'>, { m: readonly string[]; x: number; y: number; hx: number; hy: number }> = {
  f: { m: GUN_H, x: 8, y: -1, hx: 8, hy: 1 },
  u: { m: GUN_V, x: 2, y: -21, hx: 3, hy: -13 },
  du: { m: GUN_D, x: 6, y: -13, hx: 6, hy: -7 },
  d: { m: [...GUN_V].reverse(), x: 2, y: 8, hx: 3, hy: 7 },
  dd: { m: [...GUN_D].reverse(), x: 6, y: 5, hx: 6, hy: 5 },
};

/** Perna com joelho: a dobra vem do ponto médio empurrado para a frente. */
function leg(p: Pix, hx: number, hy: number, fx: number, fy: number, c: string, shoe: string): void {
  const kx = (hx + fx) / 2 + 2, ky = (hy + fy) / 2;
  p.line(hx, hy, kx, ky, c, 3).line(kx, ky, fx, fy - 2, c, 3).rect(Math.round(fx) - 1, Math.round(fy) - 1, 5, 2, shoe);
}
function legs(p: Pix, l: Look, pose: LegId, hip: number, foot: number): number {
  const c = CX - 1;
  if (pose === 'jump') {
    leg(p, c - 1, hip, c - 5, foot - 2, l.pantsShade, l.shoe);
    leg(p, c + 1, hip, c + 4, foot - 5, l.pants, l.shoe);
    return 0;
  }
  if (pose === 'stand') {
    leg(p, c - 2, hip, c - 4, foot, l.pantsShade, l.shoe);
    leg(p, c + 1, hip, c + 2, foot, l.pants, l.shoe);
    return 0;
  }
  const f = (Number(pose[1]) / 8) * Math.PI * 2, r = l.short ? 5 : 7;
  const at = (a: number): [number, number] => [c + Math.cos(a) * r, foot - Math.max(0, Math.sin(a)) * 5];
  const [bx, by] = at(f + Math.PI), [ax, ay] = at(f);
  leg(p, c - 1, hip, bx, by, l.pantsShade, l.shoe);
  leg(p, c + 1, hip, ax, ay, l.pants, l.shoe);
  return Math.abs(Math.sin(f)) > 0.6 ? -1 : 0; // o tronco sobe quando uma perna passa pela outra
}

export interface Pose { leg: LegId; front?: [number, number]; back?: [number, number]; gun?: AimId; mug?: boolean; extra?(p: Pix, sx: number, sy: number): void }

/** Monta um personagem: pernas, tronco, cabeça e braços sobre um esqueleto simples. */
export function person(l: Look, o: Pose): Pix {
  const p = new Pix(W, H), foot = H - 2, hip = foot - (l.short ? 6 : 10);
  const bob = legs(p, l, o.leg, hip, foot);
  const ty = hip - 9 + bob, sx = CX - 1, sy = ty + 2; // ombro
  const arm = (dx: number, dy: number, c: string): void => { p.line(sx, sy, sx + dx * 0.6, sy + dy * 0.6 + 1, c, 3).line(sx + dx * 0.6, sy + dy * 0.6 + 1, sx + dx, sy + dy, l.skin, 2); };
  const back = o.back ?? (o.mug ? [-7, 5] : [-4, 7]);
  arm(back[0], back[1], l.shade);
  if (o.mug) p.rect(sx + back[0] - 3, sy + back[1] - 3, 4, 5, 'w').rect(sx + back[0] - 3, sy + back[1] - 3, 4, 1, 'h').set(sx + back[0] - 4, sy + back[1] - 1, 'l');
  p.rect(sx - 4, ty, 9, 10, l.shirt).rect(sx - 4, ty, 2, 10, l.shade).rect(sx - 4, ty + 9, 9, 1, 'k');
  if (l.badge) p.rect(sx + 2, ty + 4, 2, 3, 'w').set(sx + 2, ty + 3, 'y').set(sx + 1, ty + 2, 'y');
  if (l.tie) p.rect(sx + 2, ty + 1, 1, 6, l.tie);
  p.mat(sx - 4, ty - 10, l.back ? NUCA : HEADS[l.head]);
  if (o.gun && o.gun !== 'p') {
    const g = GUNS[o.gun];
    p.mat(sx + g.x, sy + g.y, g.m);
    arm(g.hx, g.hy, l.shirt);
  } else if (o.front) arm(o.front[0], o.front[1], l.shirt);
  else arm(3, 7, l.shirt);
  o.extra?.(p, sx, sy);
  return p.outline();
}

function prone(l: Look): Pix {
  const p = new Pix(W, 16);
  p.rect(4, 11, 5, 3, l.shoe).rect(8, 10, 10, 4, l.pants).rect(8, 13, 10, 1, l.pantsShade).rect(17, 7, 10, 7, l.shirt).rect(17, 12, 10, 2, l.shade);
  p.mat(24, 3, HEADS[l.head]).rect(27, 11, 6, 2, l.skin).mat(35, 8, GUN_H);
  return p.outline();
}

export function addPeople(out: Sprites): void {
  const t = LOOKS.teo, d = new Pix(W, 18);
  d.line(18, 12, 32, 13, t.pants, 4).line(18, 14, 28, 15, t.pantsShade, 3).rect(32, 11, 3, 5, t.shoe).rect(9, 7, 11, 8, t.shirt).rect(9, 13, 11, 2, t.shade).line(11, 13, 5, 15, t.skin, 2).mat(8, 0, HEADS.teo).mat(20, 7, GUN_H);
  out.set('teo_desliza', d.outline());
  const costas = { ...t, badge: false, back: true };
  for (const leg of LEGS) out.set(`teo_b_${leg}`, person(costas, { leg, gun: 'u', mug: true }));
  // Agachado de costas: solas perto da tela e a cabeça lá na frente.
  out.set('teo_b_p', new Pix(30, 20).mat(10, 1, NUCA).rect(9, 10, 12, 5, t.shirt).rect(9, 13, 12, 2, t.shade).rect(8, 14, 6, 3, t.pants).rect(16, 14, 6, 3, t.pantsShade).rect(7, 16, 6, 3, t.shoe).rect(17, 16, 6, 3, t.shoe).rect(20, 4, 2, 7, 'R').outline());
  for (const who of ['teo', 'duda'] as const) {
    const l = LOOKS[who];
    for (const leg of LEGS) {
      for (const gun of ['f', 'u', 'du', 'dd', 'd'] as const) out.set(`${who}_${gun}_${leg}`, person(l, { leg, gun, mug: who === 'teo' }));
      out.set(`${who}_p_${leg}`, prone(l));
    }
    out.set(`${who}_dead`, person(l, { leg: 'jump', front: [6, -7], back: [-7, -6] }));
    out.set(`${who}_calmo`, person(l, { leg: 'stand', mug: true }));
  }
  const run = (id: HeadId, pose: Omit<Pose, 'leg'>): void => { for (let i = 0; i < 8; i++) out.set(`${id}_r${i}`, person(LOOKS[id], { ...pose, leg: `r${i}` as LegId })); };
  const phone = (dx: number, dy: number) => (p: Pix, x: number, y: number): void => { p.rect(x + dx, y + dy, 3, 6, 'k').rect(x + dx, y + dy + 1, 2, 4, 'c'); };
  run('urg', { front: [6, -8], back: [-5, -8], extra: (p, x, y) => p.rect(x + 5, y - 13, 6, 5, 'w').rect(x + 6, y - 12, 4, 1, 'r').rect(x + 6, y - 10, 3, 1, 'g') });
  run('mex', { front: [8, -1], back: [-6, 2] });
  out.set('mex_idle', person(LOOKS.mex, { leg: 'stand', front: [-5, 6], back: [-5, 6] }));
  out.set('mex_alerta', person(LOOKS.mex, { leg: 'stand', front: [6, -7], back: [-6, -6] }));
  run('foto', { front: [5, 3], extra: phone(5, 0) });
  out.set('foto_idle', person(LOOKS.foto, { leg: 'stand', front: [5, 3], extra: phone(5, 0) }));
  out.set('foto_mira', person(LOOKS.foto, { leg: 'stand', front: [9, -2], back: [8, -1], extra: phone(10, -6) }));
  run('perg', { front: [6, -3], back: [-3, 5] });
  out.set('perg_gruda', person(LOOKS.perg, { leg: 'jump', front: [8, -2], back: [7, 1] }));
  run('kaua', { front: [6, 1], back: [-6, 2] });
  out.set('kaua_idle', person(LOOKS.kaua, { leg: 'stand', front: [6, -8] }));
  out.set('kaua_ops', person(LOOKS.kaua, { leg: 'stand', front: [4, -6], back: [-4, -6], extra: (p, x, y) => p.line(x + 5, y - 6, x + 9, y + 8, 'c') }));
}

/** Retratos 48x48 dos diálogos, desenhados maiores que as cabeças do jogo para ter expressão. */
export function addPortraits(out: Sprites): void {
  const base = (bg: string): Pix => new Pix(48, 48).rect(0, 0, 48, 48, bg);
  const face = (p: Pix, skin: string, shade: string, shirt: string, sh: string): void => {
    p.ellipse(24, 52, 20, 14, shirt).rect(4, 46, 40, 2, sh).rect(19, 33, 10, 8, shade).ellipse(24, 23, 12, 14, skin).ellipse(12, 24, 2, 4, shade).ellipse(36, 24, 2, 4, shade);
  };
  const eyes = (p: Pix, y: number, iris = 'k'): void => { for (const x of [17, 27]) p.rect(x, y, 5, 4, 'w').rect(x + 2, y, 2, 4, iris); };
  const headset = (p: Pix): void => { p.line(10, 18, 14, 8, 'G', 2).line(38, 18, 34, 8, 'G', 2).rect(8, 19, 5, 9, 'g').rect(35, 19, 5, 9, 'g').rect(9, 20, 3, 7, 'G').line(10, 28, 18, 35, 'G').rect(18, 34, 4, 2, 'k'); };

  let p = base('B'); face(p, 's', 'S', 'b', 'B');
  p.ellipse(24, 10, 13, 7, 'h').rect(11, 10, 4, 9, 'h').rect(33, 10, 4, 9, 'h').line(16, 8, 26, 5, 'H', 2).line(14, 15, 22, 13, 'h', 3).line(26, 13, 32, 15, 'h', 3);
  eyes(p, 20); p.rect(16, 18, 7, 1, 'h').rect(26, 18, 7, 1, 'h').rect(23, 24, 3, 3, 'S').rect(20, 30, 8, 1, 'R').rect(17, 24, 5, 1, 'S').rect(27, 24, 5, 1, 'S');
  headset(p); p.rect(30, 42, 7, 6, 'w').rect(31, 43, 3, 3, 'b').line(24, 39, 32, 42, 'y'); out.set('ret_teo', p);

  p = base('N'); p.ellipse(24, 26, 17, 20, 'V'); face(p, 'd', 'D', 'n', 'N');
  p.ellipse(24, 10, 14, 8, 'V').rect(10, 10, 4, 22, 'V').rect(34, 10, 4, 22, 'V').line(15, 7, 27, 4, 'v', 2).line(13, 15, 28, 11, 'V', 4);
  eyes(p, 21); p.rect(16, 20, 7, 2, 'V').rect(26, 20, 7, 2, 'V').line(26, 18, 32, 16, 'V').line(16, 18, 22, 18, 'V').rect(20, 30, 7, 2, 'r').rect(27, 29, 2, 1, 'r'); headset(p); out.set('ret_duda', p);

  p = base('Y'); face(p, 'd', 'D', 'y', 'Y');
  p.ellipse(24, 10, 14, 7, 'o').rect(10, 12, 28, 3, 'R').rect(12, 15, 3, 5, 'h').rect(33, 15, 3, 5, 'h').line(16, 7, 26, 5, 'y', 2);
  for (const x of [16, 27]) p.rect(x, 18, 6, 6, 'w').rect(x + 2, 20, 2, 3, 'k'); p.rect(17, 28, 14, 5, 'k').rect(18, 28, 12, 2, 'w').rect(20, 32, 8, 1, 'r'); out.set('ret_kaua', p);

  p = base('T'); face(p, 's', 'S', 'w', 'l'); p.ellipse(24, 26, 14, 14, 's');
  p.rect(9, 16, 4, 10, 'g').rect(35, 16, 4, 10, 'g').rect(18, 8, 12, 1, 'w').rect(15, 17, 8, 2, 'g').rect(26, 17, 8, 2, 'g'); eyes(p, 21);
  p.rect(16, 28, 17, 4, 'g').rect(18, 27, 13, 1, 'l').rect(21, 32, 7, 2, 'R').rect(12, 40, 4, 8, 'R').rect(32, 40, 4, 8, 'R'); out.set('ret_valdemar', p);

  p = base('R'); face(p, 's', 'S', 'M', 'k');
  p.ellipse(24, 9, 12, 5, 'k').rect(12, 9, 3, 10, 'k').rect(33, 9, 3, 10, 'k').line(15, 17, 22, 20, 'k', 2).line(33, 17, 26, 20, 'k', 2); eyes(p, 21, 'R');
  p.rect(20, 31, 9, 1, 'k').rect(18, 30, 2, 1, 'k').rect(29, 32, 2, 1, 'k').rect(21, 38, 7, 10, 'w').rect(23, 39, 3, 9, 'r').ellipse(38, 40, 6, 6, 'w').ellipse(38, 40, 5, 5, 'l').line(38, 40, 38, 36, 'k').line(38, 40, 41, 41, 'r'); out.set('ret_prazo', p);

  p = base('V'); p.box(5, 8, 38, 34, 'l', 'w', 'g').rect(9, 12, 30, 14, 'k');
  for (const x of [12, 27]) p.rect(x, 16, 9, 5, 'r').rect(x + 3, 17, 3, 3, 'y'); p.line(11, 13, 20, 16, 'r').line(37, 13, 28, 16, 'r');
  p.rect(9, 29, 30, 8, 'k'); for (let i = 0; i < 6; i++) p.rect(10 + i * 5, 29, 3, 3, 'w').rect(12 + i * 5, 34, 3, 3, 'w');
  p.rect(36, 39, 3, 2, 'n').rect(31, 39, 3, 2, 'o'); out.set('ret_mae', p);

  p = base('G'); face(p, 's', 'S', 'p', 'P'); p.ellipse(24, 10, 13, 8, 'H').rect(11, 10, 3, 14, 'H').rect(34, 10, 3, 14, 'H'); eyes(p, 21);
  p.rect(15, 18, 8, 1, 'h').rect(26, 18, 8, 1, 'h').ellipse(24, 32, 4, 3, 'k').rect(22, 32, 5, 2, 'r'); out.set('ret_cliente', p);
}
