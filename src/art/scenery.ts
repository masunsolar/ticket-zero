import { mix, Pix, type Color } from './pix';
import type { ThemeId } from '../sim/level';

interface Theme { top: number; topHi: number; body: number; bodyLo: number; plat: number; platLo: number; sky: [number, number]; wall: number; line: number; accent: number }
export const THEMES: Record<ThemeId, Theme> = {
  escritorio: { top: 0x5a7a9a, topHi: 0x8ab0c8, body: 0x37425e, bodyLo: 0x283049, plat: 0xa07850, platLo: 0x6a4a34, sky: [0x3a3f66, 0x7a5a78], wall: 0x4a4f78, line: 0x3a3e62, accent: 0xf0a050 },
  almoxarifado: { top: 0xb08040, topHi: 0xe0b060, body: 0x4e3c34, bodyLo: 0x382a28, plat: 0x8a8478, platLo: 0x504a48, sky: [0x2e2a34, 0x5a4438], wall: 0x4a3c3a, line: 0x38302f, accent: 0xf0d020 },
  servidores: { top: 0x2f6a80, topHi: 0x50b0c0, body: 0x1c2a40, bodyLo: 0x141d2e, plat: 0x4a6a8a, platLo: 0x26384e, sky: [0x0c1424, 0x16304a], wall: 0x16263c, line: 0x0f1a2c, accent: 0x50c0e0 },
  diretoria: { top: 0x8a2a3a, topHi: 0xc04a50, body: 0x4a2a2a, bodyLo: 0x341c20, plat: 0x6a3a24, platLo: 0x42221a, sky: [0x2a1c30, 0x6a3a40], wall: 0x5a3434, line: 0x44262a, accent: 0xe0b060 },
  nucleo: { top: 0x7a3a8a, topHi: 0xe050a0, body: 0x2a1c40, bodyLo: 0x1c1230, plat: 0xb8b0c8, platLo: 0x6a6084, sky: [0x140c24, 0x3a1a4a], wall: 0x2a1840, line: 0x1c1030, accent: 0x18c0e0 },
  pampa: { top: 0x8a5a30, topHi: 0xd09050, body: 0x4a3428, bodyLo: 0x36261e, plat: 0xa07040, platLo: 0x603c22, sky: [0x3a2850, 0xe08048], wall: 0x5a3a34, line: 0x442a28, accent: 0xf0c050 },
  reparticao: { top: 0x6a7a50, topHi: 0xa8b880, body: 0x4a4a3c, bodyLo: 0x36362c, plat: 0xb0a888, platLo: 0x6a6450, sky: [0x34382e, 0x787a5c], wall: 0x7a7860, line: 0x5e5c48, accent: 0xe04848 },
  infinito: { top: 0x982838, topHi: 0xff7070, body: 0x2a1828, bodyLo: 0x1c0f1c, plat: 0xd8c0a0, platLo: 0x806050, sky: [0x100818, 0x4a1430], wall: 0x2e1226, line: 0x1c0a18, accent: 0xf0d020 },
  laboratorio: { top: 0x3a9a90, topHi: 0x90e0d0, body: 0x3a5058, bodyLo: 0x2c3e46, plat: 0xb8c8cc, platLo: 0x6a8088, sky: [0x24404a, 0x5a8a8c], wall: 0x587c80, line: 0x48686e, accent: 0xf0d020 },
};

/** Ordem dos blocos no tileset. */
export const TILES = { top: 0, topL: 1, topR: 2, body: 3, body2: 4, plat: 5, platL: 6, platR: 7, belt: 8, spike: 9, fake: 10 } as const;
export function tileset(id: ThemeId): Pix {
  const t = THEMES[id], p = new Pix(16 * 11, 16);
  const body = (x: number, alt: boolean): void => {
    p.rect(x, 0, 16, 16, t.body).rect(x, 15, 16, 1, t.bodyLo).rect(x + 15, 0, 1, 16, t.bodyLo);
    if (id !== 'servidores' && id !== 'almoxarifado' && id !== 'nucleo') { if (alt) p.rect(x + 3, 4, 10, 1, t.bodyLo).rect(x + 5, 9, 6, 1, t.bodyLo); }
    else if (id === 'servidores') { p.rect(x + 2, 3, 12, 1, t.bodyLo).rect(x + 2, 8, 12, 1, t.bodyLo); if (alt) p.set(x + 4, 5, t.accent).set(x + 7, 5, 'n').set(x + 11, 10, 'o'); }
    else if (id === 'almoxarifado') p.line(x, 0, x + (alt ? 15 : 7), alt ? 15 : 7, t.bodyLo);
    else { p.ellipse(x + 8, 8, 4, 4, t.bodyLo); if (alt) p.ellipse(x + 8, 8, 2, 2, t.accent); }
  };
  for (const i of [0, 1, 2, 3, 4, 8, 10]) body(i * 16, i === 4);
  p.line(164, 3, 168, 8, t.bodyLo).line(168, 8, 165, 13, t.bodyLo).set(169, 9, t.topHi); // rachadura discreta: a dica do segredo
  for (const i of [0, 1, 2]) {
    p.rect(i * 16, 0, 16, 5, t.top).rect(i * 16, 0, 16, 1, t.topHi).rect(i * 16, 5, 16, 1, t.bodyLo);
    if (id === 'almoxarifado') for (let k = 0; k < 16; k++) for (let j = 1; j < 5; j++) if ((k + j) % 8 < 4) p.set(i * 16 + k, j, 'k');
    if (id === 'servidores') for (let k = 2; k < 16; k += 4) p.rect(i * 16 + k, 2, 2, 2, t.body);
  }
  p.rect(16, 0, 1, 16, t.topHi).rect(47, 0, 1, 16, t.bodyLo);
  for (const i of [5, 6, 7]) { p.rect(i * 16, 0, 16, 6, t.plat).rect(i * 16, 0, 16, 1, mix(t.plat, 0xffffff, 0.35)).rect(i * 16, 5, 16, 2, t.platLo); }
  p.rect(98, 7, 3, 5, t.platLo).rect(123, 7, 3, 5, t.platLo);
  p.rect(128, 0, 16, 9, 0x24202e);
  // clipes virados para cima
  for (let k = 0; k < 4; k++) p.line(145 + k * 4, 15, 146 + k * 4, 5, 'l').line(146 + k * 4, 5, 147 + k * 4, 15, 'g');
  return p;
}
/** Dois quadros da esteira, desenhados por cima do bloco para animar. */
export function beltFrame(f: number): Pix {
  const p = new Pix(16, 9).rect(0, 0, 16, 7, 'm').rect(0, 0, 16, 1, 'g').rect(0, 7, 16, 2, 'k');
  for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) if ((i - Math.abs(j - 2) + 16 + f * 4) % 8 < 3) p.set(i, 1 + j, 'y');
  return p;
}

const rnd = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Camada distante: degradê pontilhado (dithering) com silhuetas. Repete a cada 480 px. */
export function farLayer(id: ThemeId): Pix {
  const t = THEMES[id], p = new Pix(480, 270);
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
    const k = (y / 270) * 6, q = Math.floor(k) + (k % 1 > (B[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? 1 : 0);
    p.d[y * 480 + x] = mix(t.sky[0], t.sky[1], q / 6);
  }
  const dark = mix(t.sky[0], 0x000000, 0.25), mid = mix(t.sky[1], t.sky[0], 0.6);
  if (id === 'escritorio' || id === 'diretoria') {
    // cidade ao entardecer atrás de janelões
    for (let i = 0; i < 24; i++) {
      const h = 50 + rnd(i) * 90, x = i * 20;
      p.rect(x, 220 - h, 18, h + 50, dark);
      for (let j = 0; j < 14; j++) if (rnd(i * 31 + j) > 0.45) p.rect(x + 3 + (j % 3) * 5, 226 - h + Math.floor(j / 3) * 9, 3, 4, rnd(i + j) > 0.5 ? t.accent : mid);
    }
    for (let x = 0; x < 480; x += 96) p.rect(x, 0, 6, 270, t.line).rect(x, 0, 1, 270, t.wall);
    p.rect(0, 60, 480, 3, t.line);
  } else if (id === 'almoxarifado') {
    for (let x = 0; x < 480; x += 80) {
      p.rect(x, 30, 4, 240, dark).rect(x + 60, 30, 4, 240, dark);
      for (let y = 70; y < 260; y += 46) { p.rect(x, y, 64, 4, dark); for (let i = 0; i < 4; i++) { const h = 14 + rnd(x + y + i) * 20; p.rect(x + 6 + i * 14, y - h, 12, h, i % 2 ? mid : mix(mid, 0xc8a070, 0.25)); } }
    }
  } else if (id === 'servidores') {
    for (let x = 0; x < 480; x += 48) {
      p.rect(x + 4, 0, 36, 270, dark).rect(x + 4, 0, 1, 270, mid);
      for (let y = 4; y < 270; y += 9) { p.rect(x + 8, y, 28, 6, mix(dark, 0x000000, 0.4)); if (rnd(x + y) > 0.4) p.set(x + 28, y + 2, 0x50c070); if (rnd(x * 3 + y) > 0.7) p.set(x + 32, y + 3, t.accent); }
    }
  } else if (id === 'pampa') {
    // pôr do sol na campanha: sol, coxilhas, araucárias e um cata-vento
    p.ellipse(330, 150, 34, 34, 0xf8c860).ellipse(330, 150, 28, 28, 0xfff0a0);
    for (let x = 0; x < 480; x++) {
      const a = 168 + Math.sin((x / 480) * Math.PI * 4) * 9, b = 192 + Math.sin((x / 480) * Math.PI * 6 + 1) * 8;
      p.rect(x, a, 1, 270 - a, 0x6a4a50).rect(x, b, 1, 270 - b, 0x3a3440);
    }
    for (const x of [40, 74, 210, 440]) { p.rect(x, 128, 3, 60, 0x2c2430); for (const [y, w] of [[128, 17], [134, 13], [141, 8]]) p.ellipse(x + 1, y, w, 2, 0x2c2430); }
    p.line(130, 190, 138, 128, 0x2c2430, 2).line(146, 190, 138, 128, 0x2c2430, 2);
    for (let i = 0; i < 8; i++) p.line(138, 126, 138 + Math.cos(i * 0.785) * 15, 126 + Math.sin(i * 0.785) * 15, 0x2c2430, 2);
  } else if (id === 'reparticao') {
    // arquivos até o teto, cada gaveta com um processo que não cabe mais
    for (let x = 0; x < 480; x += 60) {
      p.rect(x + 3, 24, 54, 246, dark);
      for (let y = 30; y < 260; y += 30) { p.rect(x + 7, y, 46, 25, mix(mid, dark, 0.35)).rect(x + 7, y, 46, 1, mid).rect(x + 23, y + 9, 14, 3, dark); if (rnd(x + y * 3) > 0.6) p.rect(x + 11, y - 4, 34, 5, 0xc8c4a8).rect(x + 15, y - 6, 26, 3, 0xa8a488); }
    }
  } else if (id === 'infinito') {
    // tickets a perder de vista, sumindo na escuridão
    for (let i = 0; i < 90; i++) {
      const k = rnd(i * 5) , w = 18 + k * 30, x = rnd(i) * (480 - w), y = rnd(i * 3) * 250, c = mix(dark, 0xd8c0a0, 0.03 + k * 0.1);
      p.rect(x, y, w, w * 0.55, c).rect(x, y, w, 3, mix(c, 0xe04848, 0.2)).rect(x + 4, y + w * 0.25, w * 0.6, 1, dark).rect(x + 4, y + w * 0.4, w * 0.4, 1, dark);
    }
  } else if (id === 'laboratorio') {
    // prateleiras de frascos atrás de um vidro
    for (let x = 0; x < 480; x += 96) p.rect(x, 0, 5, 270, dark);
    for (let y = 62; y < 230; y += 44) {
      p.rect(0, y, 480, 3, dark);
      for (let i = 0; i < 30; i++) {
        const h = 9 + rnd(i * 7 + y) * 15, x = 9 + i * 16, c = [0xb84858, 0xc0a040, 0x3a90a8, 0x7a60a8][Math.floor(rnd(i * 3 + y) * 4)];
        p.rect(x, y - h, 8, h, mix(mid, 0xffffff, 0.15)).rect(x + 1, y - h * 0.6, 6, h * 0.6, mix(c, mid, 0.5)).rect(x + 2, y - h - 2, 4, 2, dark);
      }
    }
  } else {
    for (let i = 0; i < 6; i++) { p.ellipse(40 + i * 80, 60 + (i % 2) * 110, 34, 34, dark).ellipse(40 + i * 80, 60 + (i % 2) * 110, 24, 24, mid).ellipse(40 + i * 80, 60 + (i % 2) * 110, 7, 7, dark); }
    for (let i = 0; i < 4; i++) p.rect(0, 30 + i * 66, 480, 3, [0x0a7aa0, 0x8a2a7a, 0xa08a18, 0x4a4460][i]);
  }
  return p;
}

/** Camada próxima: parede com vãos transparentes por onde se vê a distante. */
export function nearLayer(id: ThemeId): Pix {
  const t = THEMES[id], p = new Pix(480, 270);
  const w = (x: number, y: number, a: number, b: number, c: Color): void => { p.rect(x, y, a, b, c); };
  if (id === 'escritorio') {
    w(0, 160, 480, 110, t.wall); w(0, 160, 480, 2, mix(t.wall, 0xffffff, 0.2));
    for (let x = 0; x < 480; x += 60) { w(x, 162, 1, 108, t.line); w(x + 8, 172, 44, 22, t.line); if (rnd(x) > 0.4) { w(x + 14, 175, 8, 10, 0xd8c860); w(x + 26, 177, 9, 8, 0xc87088); w(x + 39, 175, 7, 9, 0x70a8c0); } }
    for (let x = 30; x < 480; x += 120) { w(x, 0, 2, 26, t.line); w(x - 24, 26, 50, 5, 0xd8dce8); w(x - 22, 31, 46, 1, 0xfff2b0); }
  } else if (id === 'almoxarifado') {
    for (let x = 0; x < 480; x += 160) { w(x, 0, 14, 270, t.wall); w(x, 0, 2, 270, mix(t.wall, 0xffffff, 0.15)); for (let y = 10; y < 270; y += 24) p.ellipse(x + 7, y, 1, 1, t.line); }
    w(0, 20, 480, 10, t.wall); w(0, 30, 480, 2, t.line);
    for (let x = 70; x < 480; x += 160) { w(x, 32, 2, 22, t.line); p.ellipse(x + 1, 58, 12, 5, 0x24202e); w(x - 9, 60, 20, 2, 0xf0d890); }
  } else if (id === 'servidores') {
    for (let x = 0; x < 480; x += 120) for (let i = 0; i < 3; i++) { const c = [0x24509a, 0x982838, 0x2a7a50][i]; for (let y = 0; y < 270; y++) p.rect(x + 12 + i * 6 + Math.round(Math.sin(((y + i * 40) / 270) * Math.PI * 4) * 6), y, 2, 1, mix(c, t.sky[0], 0.45)); }
    for (let y = 40; y < 270; y += 90) { w(0, y, 480, 5, t.wall); w(0, y, 480, 1, mix(t.wall, 0x50c0e0, 0.3)); }
  } else if (id === 'pampa') {
    // central de atendimento em galpão: tábuas, janela aberta e telefones na parede
    w(0, 178, 480, 92, t.wall); w(0, 178, 480, 3, t.accent); w(0, 0, 480, 22, t.wall); w(0, 22, 480, 2, t.line);
    for (let x = 0; x < 480; x += 24) w(x, 181, 1, 89, t.line);
    for (let x = 0; x < 480; x += 160) { w(x, 22, 12, 156, t.wall); w(x, 22, 2, 156, mix(t.wall, 0xffffff, 0.15)); w(x + 62, 190, 26, 22, 0x2a2438); w(x + 65, 193, 20, 6, 0x982838); w(x + 69, 202, 12, 7, 0x9aa0ae); for (let i = 0; i < 26; i++) w(x + 88 + i, 200 + Math.round(Math.sin(i * 0.5) * 3 + i * 0.4), 1, 2, 0x2a2438); }
  } else if (id === 'reparticao') {
    w(0, 170, 480, 100, t.wall); w(0, 170, 480, 4, mix(t.wall, 0xffffff, 0.25)); w(0, 206, 480, 2, t.line);
    for (let x = 0; x < 480; x += 96) { w(x + 10, 178, 70, 24, 0x2a2a24); w(x + 12, 180, 66, 20, 0x3e3e34); w(x + 22, 187, 30, 2, 0xc8c4a8); w(x + 22, 192, 18, 2, 0xc8c4a8); w(x + 62, 184, 10, 10, 0x982838); }
    for (let x = 60; x < 480; x += 160) { w(x, 0, 2, 18, t.line); w(x - 30, 18, 62, 5, 0xd8dcc8); w(x - 28, 23, 58, 1, 0xfff8d0); }
  } else if (id === 'infinito') {
    for (const [x, y0] of [[60, 0], [220, 0], [390, 0]]) for (let y = y0; y < 270; y++) { const s = Math.round(Math.sin((y / 270) * Math.PI * 2 + x) * 14); w(x + s, y, 7, 1, t.wall); w(x + s, y, 2, 1, 0x5a2040); }
    for (let x = 0; x < 480; x += 16) w(x, 262 - rnd(x) * 26, 16, 40, t.line);
  } else if (id === 'laboratorio') {
    w(0, 168, 480, 102, t.wall); w(0, 168, 480, 3, 0xc8e0e0); w(0, 200, 480, 4, 0x3a9a90);
    for (let x = 0; x < 480; x += 32) { w(x, 171, 1, 99, t.line); w(x, 186 + ((x / 32) % 2) * 34, 32, 1, t.line); }
    for (let x = 40; x < 480; x += 120) { w(x, 0, 2, 20, t.line); w(x - 28, 20, 58, 5, 0xe8f4f4); w(x - 26, 25, 54, 1, 0xffffff); }
    for (let x = 90; x < 480; x += 240) { w(x, 176, 34, 18, 0xe8f0f0); w(x + 15, 178, 4, 14, 0x3a9a90); w(x + 14, 178, 6, 3, 0x3a5058); w(x + 16, 184, 2, 7, 0xf0d020); }
  } else if (id === 'diretoria') {
    w(0, 176, 480, 94, t.wall); w(0, 176, 480, 3, t.accent); w(0, 181, 480, 1, t.line);
    for (let x = 0; x < 480; x += 48) { w(x + 5, 190, 38, 60, t.line); w(x + 7, 192, 34, 56, mix(t.wall, 0x000000, 0.12)); }
    for (let x = 40; x < 480; x += 160) { w(x, 0, 40, 176, 0x7a2434); for (let i = 0; i < 40; i += 8) w(x + i, 0, 2, 176, 0x5a1828); w(x - 4, 8, 48, 4, t.accent); }
  } else {
    for (let x = 0; x < 480; x += 120) { w(x + 20, 0, 18, 270, t.wall); w(x + 20, 0, 2, 270, 0x50307a); w(x + 24, 0, 3, 270, t.line); for (let y = 20; y < 270; y += 60) w(x + 16, y, 26, 8, 0x4a2a6a); }
    for (let y = 100; y < 270; y += 120) { w(0, y, 480, 12, 0x33204e); w(0, y, 480, 1, 0x6a4090); for (let x = 0; x < 480; x += 24) p.ellipse(x + 12, y + 6, 3, 3, t.line); }
  }
  return p;
}
