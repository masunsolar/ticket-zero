import { TILE } from './const';

export const T = { EMPTY: 0, SOLID: 1, ONEWAY: 2, BELT_R: 3, BELT_L: 4, SPIKE: 5, FAKE: 6, WATER: 7 } as const;

/** Corpo: x é o centro, y é a sola do pé. Facilita apoiar sprites de alturas diferentes no chão. */
export interface Body {
  x: number; y: number; w: number; h: number;
  vx: number; vy: number;
  grounded: boolean;
  /** -1 ou 1 se encostou em parede neste passo. */
  wall: number;
}

export class Grid {
  readonly cells: Uint8Array;
  /** Sobe a cada mudança: a cena sabe quando repintar o piso. */
  version = 0;
  constructor(readonly cols: number, readonly rows: number) {
    this.cells = new Uint8Array(cols * rows);
  }
  /** Fora dos lados é parede; acima e abaixo é vazio (abaixo = poço). */
  at(c: number, r: number): number {
    if (c < 0 || c >= this.cols) return T.SOLID;
    if (r < 0 || r >= this.rows) return T.EMPTY;
    return this.cells[r * this.cols + c];
  }
  set(c: number, r: number, v: number): void {
    if (c >= 0 && c < this.cols && r >= 0 && r < this.rows) { this.cells[r * this.cols + c] = v; this.version++; }
  }
  atPx(x: number, y: number): number {
    return this.at(Math.floor(x / TILE), Math.floor(y / TILE));
  }
}

export const isSolid = (t: number): boolean => t === T.SOLID || t === T.BELT_L || t === T.BELT_R;

// Folga para que um corpo encostado exatamente na borda não conte como "dentro" do bloco vizinho.
const EPS = 0.001;

export function moveX(b: Body, dx: number, g: Grid): void {
  if (dx === 0) return;
  b.x += dx;
  const side = Math.sign(dx);
  const edge = b.x + (side * b.w) / 2 - (side > 0 ? EPS : 0);
  const c = Math.floor(edge / TILE);
  const r1 = Math.floor((b.y - EPS) / TILE);
  for (let r = Math.floor((b.y - b.h) / TILE); r <= r1; r++) {
    if (isSolid(g.at(c, r))) {
      b.x = side > 0 ? c * TILE - b.w / 2 : (c + 1) * TILE + b.w / 2;
      b.wall = side;
      return;
    }
  }
}

/** Velocidades ficam abaixo de um bloco por passo, então basta checar uma linha (sem tunneling). */
export function moveY(b: Body, dy: number, g: Grid, drop = false): void {
  const prev = b.y;
  b.y += dy;
  const c0 = Math.floor((b.x - b.w / 2) / TILE);
  const c1 = Math.floor((b.x + b.w / 2 - EPS) / TILE);
  if (dy >= 0) {
    const r = Math.floor(b.y / TILE);
    const top = r * TILE;
    for (let c = c0; c <= c1; c++) {
      const t = g.at(c, r);
      if (isSolid(t) || (t === T.ONEWAY && !drop && prev <= top + EPS)) {
        b.y = top;
        b.vy = 0;
        b.grounded = true;
        return;
      }
    }
  } else {
    const r = Math.floor((b.y - b.h) / TILE);
    for (let c = c0; c <= c1; c++) {
      if (isSolid(g.at(c, r))) {
        b.y = (r + 1) * TILE + b.h;
        b.vy = 0;
        return;
      }
    }
  }
}

/** Bloco debaixo do pé, no centro do corpo. */
export const under = (b: Body, g: Grid): number => g.atPx(b.x, b.y + 1);

interface Box { x: number; y: number; w: number; h: number }
/** Sobreposição entre duas caixas no formato centro/pé. */
export const overlap = (a: Box, b: Box): boolean =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w && a.y > b.y - b.h && a.y - a.h < b.y;
