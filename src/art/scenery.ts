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
  jardim: { top: 0x3a8a3a, topHi: 0x90d860, body: 0x5a4030, bodyLo: 0x432f24, plat: 0x9a7048, platLo: 0x5e4430, sky: [0x24305a, 0xc87060], wall: 0x28583e, line: 0x1c4030, accent: 0xf0d060 },
  tunel: { top: 0x4a5468, topHi: 0x7a88a0, body: 0x2a3040, bodyLo: 0x1c202c, plat: 0x6a7488, platLo: 0x3a4254, sky: [0x10141e, 0x2a3244], wall: 0x343c50, line: 0x1a1e2a, accent: 0xf0a030 },
  fachada: { top: 0x7a7488, topHi: 0xb0a8c0, body: 0x4a4458, bodyLo: 0x363144, plat: 0x9a94a8, platLo: 0x565066, sky: [0x0e1226, 0x34385e], wall: 0x3c3a54, line: 0x2a283e, accent: 0xf0d890 },
  sonda: { top: 0x3a6ac0, topHi: 0x90c0ff, body: 0x242c4c, bodyLo: 0x1a2038, plat: 0xb8c0d8, platLo: 0x606a90, sky: [0x101630, 0x3a2a50], wall: 0x2a3258, line: 0x1e2444, accent: 0xe04848 },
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
  if (id === 'jardim') for (let k = 0; k < 48; k += 3) p.rect(k, 5, 2, 1 + ((k * 7) % 4), t.top);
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
  } else if (id === 'jardim') {
    // fim de tarde: o prédio da empresa ao fundo e copas de árvore
    p.ellipse(110, 120, 22, 22, 0xf8d080);
    p.rect(250, 40, 130, 230, dark).rect(256, 34, 40, 8, dark);
    for (let y = 52; y < 200; y += 16) for (let x = 260; x < 372; x += 14) p.rect(x, y, 8, 9, rnd(x * 3 + y) > 0.5 ? 0xe0b860 : mid);
    for (let i = 0; i < 22; i++) p.ellipse(i * 22 + 8, 196 + rnd(i) * 22, 20, 24, i % 2 ? 0x1c4034 : 0x24503c);
    p.rect(0, 210, 480, 60, 0x1c4034);
  } else if (id === 'fachada') {
    // cidade à noite vista do alto, sob chuva
    for (let i = 0; i < 20; i++) { const h = 40 + rnd(i * 3) * 120, x = i * 24; p.rect(x, 270 - h, 22, h, dark); for (let j = 0; j < 24; j++) if (rnd(i * 17 + j) > 0.55) p.rect(x + 3 + (j % 3) * 6, 276 - h + Math.floor(j / 3) * 10, 3, 4, j % 4 ? 0xd8b868 : 0x70a0c8); }
    for (let i = 0; i < 90; i++) { const x = rnd(i) * 480, y = rnd(i * 7) * 260; p.line(x, y, x - 3, y + 9, 0x5a6a92); }
  } else if (id === 'tunel') {
    // corredor em perspectiva; as medidas batem com sim/frente.ts (fundo 160 a 320, chão de 128 a 224)
    const m = (x: number, y: number): number => 240 + (x - 240) * (0.4 + 0.6 * Math.max(0, Math.min(1.5, (y - 128) / 96)));
    for (let y = 0; y < 270; y++) {
      const k = y >= 128 ? (y - 128) / 96 : Math.max(0, (50 - y) / 50), half = 240 * (0.4 + 0.6 * k);
      const back = y >= 50 && y < 128;
      for (let x = 0; x < 480; x++) {
        const d = Math.abs(x - 240);
        // Parede lateral: a profundidade vem da distância ao centro.
        const depth = Math.max(0, (d - 96) / 144);
        const c = back && d <= 96 ? t.wall : d > half || back ? mix(0x1c2230, 0x4a5670, depth) : y >= 128 ? mix(0x22283a, 0x566078, k) : mix(0x161a26, 0x343c52, k);
        p.set(x, y, c);
      }
    }
    for (let i = -6; i <= 6; i++) { const x = 240 + i * 40; for (let y = 128; y < 270; y++) p.set(m(x, y), y, t.line); }
    for (let i = 0; i <= 7; i++) { const y = 128 + 96 * (i / 6) ** 1.7, h = 240 * (0.4 + 0.6 * ((y - 128) / 96)); p.rect(240 - h, y, h * 2, 1, t.line); }
    // anéis do túnel e cabos coloridos correndo para o fundo
    for (const k of [0.16, 0.45, 0.85]) { const h = 96 + 144 * k, top = 50 * (1 - k), bot = 128 + 96 * k; for (const s of [-1, 1]) p.rect(240 + s * h - (s > 0 ? 4 : 0), top, 4 + k * 5, bot - top, 0x5a6680).rect(240 + s * h, top, 1, bot - top, 0x8a98b4); p.rect(240 - h, top, h * 2, 2 + k * 4, 0x5a6680); }
    [0x18c0e0, 0xe03a9a, 0xf0d020, 0x50c070].forEach((c, i) => { for (const s of [-1, 1]) p.line(240 + s * 96, 62 + i * 9, 240 + s * 240, 26 + i * 26, mix(c, 0x1c2230, 0.35), 2); });
    p.rect(144, 50, 192, 2, 0x8a98b4).rect(144, 126, 192, 2, t.line).rect(144, 50, 2, 78, 0x5a6680).rect(334, 50, 2, 78, 0x5a6680);
    // a porta do fundo
    p.box(214, 78, 52, 50, 0x5b6070, 0x9aa0ae, 0x2a2438).rect(239, 80, 2, 48, 0x181420).rect(222, 86, 36, 3, t.accent);
    for (const x of [176, 304]) p.rect(x - 14, 56, 28, 4, 0xfff2b0);
  } else if (id === 'sonda') {
    // janelas de navegador perdidas no escuro, todas com o mesmo erro
    for (let i = 0; i < 11; i++) {
      const x = Math.floor(rnd(i * 5) * 400), y = 8 + Math.floor(rnd(i * 11) * 190), w = 66 + Math.floor(rnd(i) * 40), h = 44 + Math.floor(rnd(i * 3) * 20);
      p.rect(x, y, w, h, dark).rect(x + 1, y + 1, w - 2, h - 2, mid).rect(x + 1, y + 1, w - 2, 7, mix(mid, 0xffffff, 0.18)).rect(x + w - 7, y + 3, 4, 3, mix(0xe04848, mid, 0.4));
      p.ellipse(x + w / 2, y + h / 2 + 2, 9, 9, mix(mid, 0xffffff, 0.22)).ellipse(x + w / 2, y + h / 2 + 2, 6, 6, mid).rect(x + w / 2 + 2, y + h / 2 - 8, 6, 8, mid).rect(x + 12, y + h - 9, w - 24, 2, mix(mid, 0xffffff, 0.12));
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
  } else if (id === 'tunel') {
    return p; // a sala inteira está na camada distante
  } else if (id === 'jardim') {
    w(0, 186, 480, 84, t.wall);
    for (let x = 0; x < 480; x += 12) p.ellipse(x + 6, 186 + rnd(x) * 5, 9, 9, t.wall);
    for (let i = 0; i < 160; i++) w(rnd(i) * 480, 182 + rnd(i * 3) * 84, 3, 2, i % 3 ? 0x3a7a50 : t.line);
    for (let x = 20; x < 480; x += 120) { w(x, 0, 5, 186, 0x4a3428); w(x, 0, 1, 186, 0x6a4c38); p.ellipse(x + 2, 6, 34, 20, 0x24503c).ellipse(x - 6, 2, 22, 13, 0x32684a); }
  } else if (id === 'fachada') {
    // pilares e janelas do prédio, com vãos para a cidade
    for (let x = 0; x < 480; x += 160) {
      w(x, 0, 100, 270, t.wall); w(x, 0, 2, 270, mix(t.wall, 0xffffff, 0.2)); w(x + 98, 0, 2, 270, t.line);
      for (let y = 8; y < 270; y += 54) { w(x, y + 42, 100, 3, t.line); for (const dx of [12, 56]) { const lit = rnd(x + y * 3 + dx) > 0.6; w(x + dx, y, 32, 34, t.line); w(x + dx + 2, y + 2, 28, 30, lit ? 0xa88a50 : 0x24304a); w(x + dx + 15, y + 2, 2, 30, t.line); if (!lit) p.line(x + dx + 5, y + 14, x + dx + 13, y + 5, 0x4a5c80); } }
    }
  } else if (id === 'sonda') {
    // bancada de atendimento com calhas de rede e luz de alerta
    w(0, 172, 480, 98, t.wall); w(0, 172, 480, 2, mix(t.wall, 0xffffff, 0.25)); w(0, 24, 480, 7, t.wall); w(0, 31, 480, 1, t.line);
    [0x3a7bd5, 0xf0d020, 0x50c070].forEach((c, i) => w(0, 26 + i * 2, 480, 1, mix(c, t.wall, 0.4)));
    for (let x = 0; x < 480; x += 80) { w(x, 174, 2, 96, t.line); w(x + 12, 184, 56, 26, t.line); w(x + 14, 186, 52, 22, 0x1a2140); w(x + 18, 190, 20 + rnd(x) * 24, 2, 0x5a78b8); w(x + 18, 195, 34, 2, 0x44588c); w(x + 18, 200, 12, 4, 0xa83a4a); }
    for (let x = 60; x < 480; x += 160) { w(x - 9, 32, 18, 5, 0x5b6070); p.ellipse(x, 40, 7, 6, 0xc03a40).ellipse(x, 39, 4, 3, 0xff8a80); }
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
