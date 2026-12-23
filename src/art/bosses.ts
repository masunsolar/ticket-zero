import { Pix, type Sprites } from './pix';
import { PAL } from './pix';

function valdemar(pose: { step?: number; arms: 'down' | 'up' | 'throw'; crouch?: boolean }): Pix {
  const p = new Pix(64, 74), cx = 30, foot = 72, dy = pose.crouch ? 9 : 0, hip = foot - 16 + dy;
  const s = pose.step === undefined ? 0 : Math.cos((pose.step / 8) * Math.PI * 2) * 9;
  const lift = pose.step === undefined ? 0 : Math.max(0, Math.sin((pose.step / 8) * Math.PI * 2)) * 5;
  const spread = pose.step === undefined ? 7 : 0;
  p.line(cx - 4, hip, cx - s - spread, foot - 3, 'D', 8).rect(cx - s - spread - 4, foot - 4, 11, 4, 'k');
  p.line(cx + 4, hip, cx + s + spread, foot - 3 - lift, 'h', 8).rect(cx + s + spread - 4, foot - 4 - lift, 12, 4, 'k');
  // costas, barriga, suspensório
  if (pose.arms === 'up') p.line(cx - 10, hip - 20, cx - 16, hip - 40, 'l', 6).line(cx - 16, hip - 42, cx - 14, hip - 46, 's', 5);
  else p.line(cx - 12, hip - 18, cx - 18, hip - 4, 'l', 6).rect(cx - 21, hip - 4, 6, 5, 's');
  p.ellipse(cx, hip - 10, 16, 14, 'w').ellipse(cx - 3, hip - 8, 13, 12, 'w');
  for (let y = 0; y < 26; y += 4) for (let x = -14; x < 15; x++) if (p.get(cx + x, hip - 22 + y) === PAL.w) p.set(cx + x, hip - 22 + y, 'l');
  p.rect(cx - 7, hip - 23, 3, 24, 'R').rect(cx + 5, hip - 23, 3, 24, 'R').rect(cx - 14, hip + 1, 28, 3, 'k').rect(cx, hip + 1, 4, 3, 'y');
  // cabeça
  const hy = hip - 31;
  p.ellipse(cx + 2, hy, 11, 11, 's').rect(cx - 10, hy - 3, 5, 9, 'g').rect(cx - 9, hy - 1, 3, 6, 'S').ellipse(cx, hy - 9, 6, 2, 0xf4c8a0);
  p.rect(cx + 3, hy - 4, 4, 4, 'w').rect(cx + 9, hy - 4, 4, 4, 'w').rect(cx + 5, hy - 3, 2, 3, 'k').rect(cx + 11, hy - 3, 2, 3, 'k').rect(cx + 2, hy - 7, 5, 2, 'g').rect(cx + 9, hy - 7, 4, 2, 'g');
  p.rect(cx + 2, hy + 2, 12, 4, 'g').rect(cx + 4, hy + 6, 8, 2, pose.arms === 'down' ? 'S' : 'R').ellipse(cx + 9, hy + 1, 2, 2, 'S');
  if (pose.arms === 'down') p.line(cx + 11, hip - 18, cx + 18, hip - 4, 'w', 6).rect(cx + 15, hip - 4, 6, 5, 's');
  else if (pose.arms === 'up') p.line(cx + 10, hip - 20, cx + 17, hip - 40, 'w', 6).line(cx + 17, hip - 42, cx + 15, hip - 46, 's', 5);
  else p.line(cx + 10, hip - 20, cx + 25, hip - 22, 'w', 6).rect(cx + 25, hip - 25, 5, 5, 's');
  return p.outline();
}

function prazo(pose: 'idle' | 'aponta' | 'agacha' | 'corre'): Pix {
  const run = pose === 'corre', cr = pose === 'agacha';
  const p = new Pix(run ? 60 : 48, run ? 36 : 62), cx = run ? 28 : 22, foot = p.h - 2;
  const hip = foot - (run ? 10 : cr ? 14 : 22), lean = run ? 12 : cr ? 5 : 0;
  p.line(cx - 2, hip, cx - (run ? 16 : 5), foot - 2, 'k', 5).rect(cx - (run ? 19 : 8), foot - 2, 8, 2, 'h');
  p.line(cx + 2, hip, cx + (run ? 12 : 4), foot - 2, 'M', 5).rect(cx + (run ? 10 : 2), foot - 2, 9, 2, 'h');
  const tx = cx + lean, ty = hip - (run ? 12 : 20);
  p.line(cx, hip, tx, ty + 3, 'M', 13).line(cx + 2, hip - 2, tx + 3, ty + 3, 'w', 3).line(cx + 2, hip - 3, tx + 3, ty + 4, 'r', 1);
  // cabeça e relógio no lugar do monóculo
  const hx = tx + 2, hy = ty - 8;
  p.ellipse(hx, hy, 7, 9, 's').ellipse(hx - 1, hy - 7, 7, 3, 'k').rect(hx - 8, hy - 7, 3, 9, 'k').rect(hx + 2, hy - 1, 2, 2, 'k').line(hx, hy - 4, hx + 4, hy - 2, 'k').rect(hx + 1, hy + 5, 5, 1, 'R');
  p.ellipse(hx + 4, hy, 3, 3, 'w').line(hx + 4, hy, hx + 4, hy - 2, 'k').line(hx + 4, hy, hx + 6, hy, 'r').line(hx + 4, hy + 4, hx + 1, hy + 12, 'y');
  if (pose === 'aponta') p.line(tx, ty + 5, tx + 14, ty + 1, 'M', 4).rect(tx + 14, ty, 6, 2, 's');
  else if (run) p.line(tx, ty + 5, tx + 12, ty + 8, 'M', 4).rect(tx + 12, ty + 6, 4, 4, 's');
  else p.line(tx - 2, ty + 5, tx - 7, ty + 15, 'M', 4).line(tx + 4, ty + 5, tx + 8, ty + 14, 'M', 4).rect(tx + 7, ty + 14, 9, 7, 'h').rect(tx + 10, ty + 12, 3, 2, 'y');
  return p.outline();
}

function saur(o: Sprites): void {
  const body = new Pix(104, 72);
  // cauda de cartuchos, corpo em duas impressoras empilhadas
  for (let i = 0; i < 4; i++) body.box(74 + i * 7, 34 + i * 5, 10 - i, 14 - i * 2, ['c', 'p', 'y', 'G'][i], 'w', 'm');
  body.box(16, 20, 62, 46, 'N', 'n', 'k').box(22, 6, 48, 18, 'l', 'w', 'g').rect(27, 11, 38, 3, 'k').rect(30, 14, 30, 2, 'w');
  for (let i = 0; i < 5; i++) body.mat(24 + i * 9, 1, ['..r..', '.rrr.', 'rrrrr']);
  body.rect(22, 30, 50, 4, 'k').rect(22, 38, 14, 8, 'k').rect(24, 40, 6, 1, 'n').rect(24, 42, 9, 1, 'n');
  for (let i = 0; i < 4; i++) body.rect(56 + i * 5, 40, 3, 3, ['r', 'y', 'n', 'c'][i]);
  body.rect(22, 54, 50, 1, 'k').rect(22, 58, 50, 1, 'k');
  o.set('saur_corpo', body.outline());
  o.set('saur_perna', new Pix(30, 28).box(6, 1, 16, 18, 'N', 'n', 'k').box(1, 18, 26, 8, 'G', 'g', 'm').rect(1, 24, 5, 3, 'w').rect(9, 24, 5, 3, 'w').rect(17, 24, 5, 3, 'w').outline());
  o.set('saur_bandeja0', new Pix(38, 30).box(2, 4, 32, 22, 'G', 'g', 'm').rect(6, 9, 24, 2, 'k').rect(13, 15, 10, 3, 'k').rect(26, 20, 4, 3, 'r').outline());
  o.set('saur_bandeja1', new Pix(38, 34).box(10, 2, 24, 28, 'm', 'G', 'k').rect(12, 5, 20, 20, 'R').rect(14, 7, 16, 16, 'r').ellipse(22, 15, 5, 5, 'y').ellipse(22, 15, 2, 2, 'w').box(1, 26, 26, 5, 'g', 'w', 'G').line(3, 22, 12, 12, 'w', 3).line(6, 25, 18, 24, 'w', 2).outline());
  for (const k of [0, 1, 2]) {
    const h = new Pix(66, 50), open = k > 0 ? 9 : 2;
    h.line(48, 40, 62, 46, 'N', 10); // pescoço
    h.box(4, 4, 48, 20, 'l', 'w', 'g').rect(10, 7, 20, 3, 'k').rect(12, 5, 16, 3, 'w');
    h.box(8, 24 + open, 42, 10, 'l', 'w', 'g').rect(44, 20, 8, 12 + open, 'G');
    if (k === 1) h.rect(10, 24, 34, open, 'R');
    for (let i = 0; i < 8; i++) h.rect(6 + i * 5, 24, 3, 3, 'w').rect(9 + i * 5, 22 + open, 3, 3, 'w');
    if (k === 2) h.line(33, 11, 39, 17, 'k', 2).line(39, 11, 33, 17, 'k', 2).rect(10, 24, 26, 8, 'w').line(12, 27, 30, 26, 'g');
    else h.rect(32, 10, 9, 8, 'k').rect(33, 12, 5, 4, 'r').rect(33, 13, 2, 2, 'y').line(30, 8, 42, 10, 'm', 2);
    o.set(`saur_cabeca${k}`, h.outline());
  }
}

function hidra(o: Sprites): void {
  for (const k of [0, 1]) {
    const p = new Pix(64, 78);
    p.rect(26, 0, 12, 12, 'G').box(4, 10, 56, 64, 'M', 'm', 'k');
    for (let y = 16; y < 70; y += 9) { p.rect(8, y, 48, 6, 'k').rect(10, y + 2, 14, 1, 'm'); for (let i = 0; i < 5; i++) p.set(32 + i * 4, y + 2, ['n', 'o', 'c', 'n', 'r'][(i + y) % 5]); }
    if (k) p.rect(12, 26, 40, 36, 'k').ellipse(32, 44, 15, 15, 'R').ellipse(32, 44, 11, 11, 'o').ellipse(32, 44, 6, 6, 'y').ellipse(32, 44, 3, 3, 'w');
    else { p.rect(12, 30, 40, 26, 'G').rect(13, 31, 38, 1, 'g'); for (let i = 0; i < 7; i++) p.line(14, 34 + i * 3, 49, 34 + i * 3, 'm'); }
    o.set(`hidra_rack${k}`, p.outline());
    // cabeça = conector de rede com olhos
    const h = new Pix(28, 34);
    h.box(3, 4, 22, 20, 'l', 'w', 'g').rect(9, 1, 10, 3, 'g').rect(k ? 3 : 5, 6, 5, 4, 'k').rect(k ? 20 : 18, 6, 5, 4, 'k').rect(5, 7, 2, 2, 'r').rect(21, 7, 2, 2, 'r');
    for (let i = 0; i < 6; i++) h.rect(4 + i * 3.5, 24, 2, k ? 7 : 4, 'y');
    o.set(`hidra_cab${k}`, h.outline());
  }
}

function mae(o: Sprites): void {
  const eyes = (p: Pix, x: number, y: number, mad: boolean): void => {
    p.rect(x, y, 56, 22, 'k');
    for (const i of [6, 34]) { p.rect(x + i, y + 6, 16, 10, 'R').rect(x + i + 2, y + 7, 12, 8, 'r').rect(x + i + 4, y + 9, 5, 5, 'y'); }
    p.line(x + 5, y + 3, x + 22, y + (mad ? 10 : 6), 'r', 2).line(x + 51, y + 3, x + 34, y + (mad ? 10 : 6), 'r', 2);
  };
  for (const k of [0, 1]) {
    const p = new Pix(116, 130);
    p.box(6, 12, 104, 116, 'l', 'w', 'g').box(14, 2, 88, 14, 'G', 'g', 'm').rect(22, 5, 60, 4, 'k').rect(26, 0, 50, 7, 'w');
    eyes(p, 14, 24, k === 1);
    p.rect(12, 54, 84, 22, 'k'); for (let i = 0; i < 9; i++) p.rect(13 + i * 9, 54, 6, 6, 'w').rect(17 + i * 9, 70, 6, 6, 'w');
    p.box(12, 84, 92, 14, 'g', 'w', 'G').rect(48, 89, 20, 3, 'k').box(12, 102, 92, 14, 'g', 'w', 'G').rect(48, 107, 20, 3, 'k');
    p.rect(80, 26, 24, 16, 'V').rect(82, 28, 20, 5, 'n'); for (let i = 0; i < 4; i++) p.rect(82 + i * 5, 36, 3, 3, ['c', 'p', 'y', 'w'][i]);
    if (k) p.line(90, 60, 104, 84, 'k', 2).line(98, 72, 90, 80, 'k').line(20, 12, 30, 24, 'k', 2).rect(70, 86, 8, 6, 'o').rect(14, 104, 10, 8, 'm');
    o.set(`mae_gab${k}`, p.outline());

    const h = new Pix(76, 62);
    h.box(4, 4, 68, 42, 'l', 'w', 'g').box(12, 1, 52, 6, 'G', 'g', 'm'); eyes(h, 10, 9, k === 1);
    h.rect(8, 34, 60, 14, 'k'); for (let i = 0; i < 7; i++) h.rect(9 + i * 9, 34, 5, 5, 'w').rect(12 + i * 9, 43, 5, 5, 'w');
    for (let i = 0; i < 5; i++) h.line(14 + i * 12, 48, 11 + i * 13, 59, ['r', 'c', 'y', 'p', 'n'][i], 2);
    if (k) h.line(56, 6, 66, 24, 'k', 2).line(62, 16, 54, 24, 'k');
    o.set(`mae_cab${k}`, h.outline());

    const j = new Pix(112, 124), op = k ? 14 : 0;
    j.box(4, 6, 84, 116, 'm', 'G', 'k').box(4, 14 - op / 2, 100, 44, 'l', 'w', 'g'); eyes(j, 40, 20 - op / 2, true);
    j.rect(30, 58 - op / 2, 74, 14 + op, 'R').box(4, 74 + op / 2, 104, 38, 'l', 'w', 'g');
    for (let i = 0; i < 7; i++) j.mat(34 + i * 10, 58 - op / 2, ['wwwwwww', '.wwwww.', '.wwwww.', '..www..', '..www..', '...w...']).mat(34 + i * 10, 68 + op / 2, ['...w...', '..www..', '..www..', '.wwwww.', '.wwwww.', 'wwwwwww']);
    for (let i = 0; i < 5; i++) j.ellipse(20 + i * 19, 116, 7, 6, 'k').ellipse(20 + i * 19, 116, 3, 3, 'g');
    j.rect(8, 82, 20, 20, 'm').rect(10, 84, 16, 3, 'o').rect(10, 90, 16, 3, 'o').rect(10, 96, 16, 3, 'o');
    o.set(`mae_boca${k}`, j.outline());
  }
}

export function addBosses(o: Sprites): void {
  for (let i = 0; i < 8; i++) o.set(`vald_r${i}`, valdemar({ step: i, arms: 'down' }));
  o.set('vald_idle', valdemar({ arms: 'down' }));
  o.set('vald_ergue', valdemar({ arms: 'up' }));
  o.set('vald_joga', valdemar({ arms: 'throw' }));
  o.set('vald_agacha', valdemar({ arms: 'down', crouch: true }));
  for (const k of ['idle', 'aponta', 'agacha', 'corre'] as const) o.set(`prazo_${k}`, prazo(k));
  saur(o); hidra(o); mae(o);
}
