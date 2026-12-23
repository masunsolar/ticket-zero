import { TILE, VIEW_W } from './const';
import { T } from './physics';
import type { Painter } from './types';
import type { World } from './world';

/** Bugs impossíveis que os clientes provocam. Sempre um por vez, sempre com aviso antes. */
export type BugId = 'invertido' | 'planilha' | 'clones' | 'gravidade' | 'travado';
export const BUGS: Record<BugId, { title: string; hint: string; steps: number }> = {
  invertido: { title: 'CONTROLES INVERTIDOS', hint: 'ESQUERDA É DIREITA', steps: 180 },
  planilha: { title: 'O CHÃO VIROU PLANILHA', hint: 'SAIA DAS CÉLULAS VERMELHAS', steps: 260 },
  clones: { title: 'TÉO.EXE DUPLICADO', hint: 'SÓ O VERDADEIRO ATIRA', steps: 300 },
  gravidade: { title: 'GRAVIDADE AO CONTRÁRIO', hint: 'O TETO AGORA É O CHÃO', steps: 300 },
  travado: { title: '(NÃO RESPONDENDO)', hint: 'JÁ VOLTA... EM CÂMERA LENTA', steps: 230 },
};
export const BUG_WARN = 100;
const FREEZE = 50, ROW = 14;

export class Bugs {
  kind: BugId | null = null;
  /** Negativo durante o aviso; a partir de 0 o bug está valendo. */
  t = 0;
  /** Colunas do chão que vão desmoronar. */
  private holes: number[] = [];

  on(k: BugId): boolean { return this.kind === k && this.t >= 0; }

  start(w: World, k: BugId): void {
    this.end(w);
    this.kind = k;
    this.t = -BUG_WARN;
    w.sfx('bug');
    if (k !== 'planilha' || !w.boss) return;
    // Ilhas firmes de 4 blocos entre buracos de 3: sempre dá para alcançar uma no aviso e pular para a próxima.
    const c0 = w.boss.bx / TILE, off = Math.floor(w.rng.next() * 7);
    for (let c = 0; c < VIEW_W / TILE; c++) if ((c + off) % 7 < 3 && Math.abs(c * TILE + 8 - (w.boss.x - w.boss.bx)) > 48) this.holes.push(c0 + c);
  }

  /** Avança o relógio do bug. true = a tela está travada e o mundo não anda neste passo. */
  step(w: World): boolean {
    if (!this.kind) return false;
    this.t++;
    if (this.t === 0) this.begin(w);
    if (this.t >= BUGS[this.kind].steps) { this.end(w); return false; }
    return this.on('travado') && (this.t < FREEZE || this.t % 2 === 1);
  }
  private begin(w: World): void {
    w.sfx('erro');
    if (this.kind === 'planilha') { this.floor(w, T.EMPTY); w.shake(5); w.sfx('prensa'); }
    if (this.kind !== 'clones') return;
    for (const p of w.players) {
      if (!p.alive) continue;
      if (w.rng.next() < 0.5) p.place(2 * w.cam.x + VIEW_W - p.x, p.y);
      p.invuln = Math.max(p.invuln, 50);
      for (const x of this.fakes(w, p.x)) w.burst(x, p.y - 14, 'fumaca', 8);
    }
  }
  /** Tudo volta ao normal. Chamado ao vencer o tempo, ao morrer e ao derrotar o chefe. */
  end(w: World): void {
    if (this.on('planilha')) {
      this.floor(w, T.SOLID);
      // Quem estava caindo no buraco é devolvido em cima do chão que voltou.
      for (const p of w.players) if (p.alive && p.y > ROW * TILE) p.place(p.x, ROW * TILE);
    }
    this.kind = null;
    this.holes.length = 0;
  }
  private floor(w: World, t: number): void { for (const c of this.holes) for (let r = ROW; r < w.grid.rows; r++) w.grid.set(c, r, t); }

  /** Um clone anda espelhado; o outro, meia tela ao lado. */
  private fakes(w: World, x: number): [number, number] { return [2 * w.cam.x + VIEW_W - x, w.cam.x + 12 + ((x - w.cam.x + 180) % 456)]; }

  draw(p: Painter & { at(px: number, py: number, x: number, y: number): void }, w: World): void {
    if (this.kind === 'clones' && this.t >= 0) for (const pl of w.players) {
      if (!pl.alive) continue;
      const a = this.fakes(w, pl.px), b = this.fakes(w, pl.x);
      p.at(a[0], pl.py, b[0], pl.y); pl.draw(p, b[0], -pl.dir);
      p.at(a[1], pl.py, b[1], pl.y); pl.draw(p, b[1], pl.dir);
      p.at(0, 0, 0, 0);
    }
    const x0 = w.cam.x, y0 = ROW * TILE;
    if (this.kind === 'planilha') {
      for (let c = 0; c < VIEW_W / TILE; c++) {
        const col = Math.round(x0 / TILE) + c, hole = this.holes.includes(col);
        if (hole && this.t >= 0) { if (this.t < 40) p.rect(col * TILE + 1, y0 + this.t * this.t * 0.1, 14, 14, 0xe04848, 1 - this.t / 40); continue; }
        const shake = hole && p.t % 4 < 2 ? 1 : 0;
        p.rect(col * TILE, y0 + shake, 16, 48, 0x2a7a50);
        for (let r = 0; r < 3; r++) p.rect(col * TILE + 1, y0 + r * 16 + 1 + shake, 14, 14, hole && p.t % 16 < 10 ? 0xe04848 : 0xf4f4f0);
      }
    }
    if (this.kind === 'gravidade' && this.t < 0) for (let i = 0; i < 8; i++) p.text('↑', x0 + 30 + i * 60, 200 - ((p.t * 2 + i * 37) % 130), 0xc0a0ff);
    if (this.on('travado')) p.rect(x0, w.cam.y, VIEW_W, 270, 0xf4f4f0, this.t < FREEZE ? 0.35 : 0.1);
  }
}
