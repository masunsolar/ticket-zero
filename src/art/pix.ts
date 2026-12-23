/** Paleta única do jogo: cada letra das matrizes vira uma destas cores. */
export const PAL: Record<string, number> = {
  k: 0x181420, w: 0xf4f4f0, s: 0xe8a878, S: 0xb87850, d: 0x8a5a3c, D: 0x5f3a28,
  h: 0x4a2c20, H: 0x7a4a30, b: 0x3a7bd5, B: 0x24509a, j: 0x3b3f63, J: 0x272a45,
  g: 0x9aa0ae, G: 0x5b6070, l: 0xd8dce8, r: 0xe04848, R: 0x982838, y: 0xf0d020, Y: 0xc08a18,
  o: 0xf08a30, n: 0x50c070, N: 0x2a7a50, c: 0x18c0e0, C: 0x0a7aa0, p: 0xe03a9a, P: 0x8a2a7a,
  v: 0x7a50c0, V: 0x4a2a80, t: 0xc8a070, T: 0x8a6440, m: 0x4a4460, M: 0x2a2438,
};
export type Color = number | string;
const col = (c: Color): number => (typeof c === 'string' ? PAL[c] : c);

/** Tela de pixels em memória. Tudo no jogo é desenhado aqui e depois copiado para um atlas. */
export class Pix {
  /** -1 = transparente. */
  readonly d: Int32Array;
  constructor(readonly w: number, readonly h: number) { this.d = new Int32Array(w * h).fill(-1); }

  set(x: number, y: number, c: Color): this {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = col(c);
    return this;
  }
  get(x: number, y: number): number { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x]; }
  rect(x: number, y: number, w: number, h: number, c: Color): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  /** Caixa com luz em cima/esquerda e sombra embaixo/direita. */
  box(x: number, y: number, w: number, h: number, c: Color, hi: Color, lo: Color): this {
    return this.rect(x, y, w, h, c).rect(x, y, w, 1, hi).rect(x, y, 1, h, hi).rect(x, y + h - 1, w, 1, lo).rect(x + w - 1, y, 1, h, lo);
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: Color): this {
    for (let y = Math.ceil(-ry); y <= ry; y++) for (let x = Math.ceil(-rx); x <= rx; x++)
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) this.set(cx + x, cy + y, c);
    return this;
  }
  line(x0: number, y0: number, x1: number, y1: number, c: Color, thick = 1): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = (thick - 1) / 2;
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n - o), Math.round(y0 + ((y1 - y0) * i) / n - o), thick, thick, c);
    return this;
  }
  /** Desenha uma matriz de letras. `map` troca letras: a mesma matriz serve para várias roupas. */
  mat(x: number, y: number, rows: readonly string[], map: Record<string, string> = {}): this {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') this.set(x + i, y + j, map[r[i]] ?? r[i]); });
    return this;
  }
  blit(o: Pix, x: number, y: number): this {
    for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.d[j * o.w + i]; if (c >= 0) this.set(x + i, y + j, c); }
    return this;
  }
  /** Contorno escuro automático: é o que separa o personagem do cenário. */
  outline(c: Color = 'k'): this {
    const src = this.d.slice(), k = col(c), at = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y * this.w + x] >= 0;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.d[y * this.w + x] = k;
    return this;
  }
  /** Ampliação inteira, para retratos e título. */
  scale(n: number): Pix {
    const o = new Pix(this.w * n, this.h * n);
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.d[y * o.w + x] = this.d[Math.floor(y / n) * this.w + Math.floor(x / n)];
    return o;
  }
  toImageData(): ImageData {
    const im = new ImageData(this.w, this.h);
    for (let i = 0; i < this.d.length; i++) {
      const c = this.d[i];
      if (c < 0) continue;
      im.data[i * 4] = c >> 16; im.data[i * 4 + 1] = (c >> 8) & 255; im.data[i * 4 + 2] = c & 255; im.data[i * 4 + 3] = 255;
    }
    return im;
  }
}
export type Sprites = Map<string, Pix>;
export const mix = (a: number, b: number, k: number): number => {
  const f = (s: number): number => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s;
  return f(16) | f(8) | f(0);
};
