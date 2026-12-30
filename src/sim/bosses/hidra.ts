import { T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

interface Head { alive: boolean; num: number; hp: number; hx: number; hy: number; x: number; y: number; ph: number; mode: 'ronda' | 'mira' | 'bote'; t: number; tx: number; ty: number; flash: number }
const MAX = 5;
const GOLPES = [['choque', 'bote'], ['choque', 'bote', 'leque'], ['bote', 'leque', 'chicote', 'curto']];
const COLORS = [0x4a90e0, 0xf0c030, 0xe05050, 0x50c070, 0xb070e0];

/**
 * Fase 3. O painel mostra a ordem de corte. Cabeça certa morre; errada volta e traz outra junto.
 * Sem cabeças, o núcleo fica exposto.
 */
export class Hidra extends Boss {
  readonly name = 'HIDRA DE CABOS';
  readonly quote = 'QUEM FOI QUE ORGANIZOU ESSE RACK?!';
  readonly heads: Head[] = [];
  /** Números na ordem em que devem ser cortados. */
  order: number[] = [];
  private turn = 0;
  private shockSide = 0;
  private low = false;

  constructor(w: World, bx: number, by: number) {
    super(w, 225, bx, by, 15);
    this.x = this.px = bx + 240; this.y = this.py = by + 70;
    this.boxes.push(box(44, 44, true, false));
    for (let i = 0; i < MAX; i++) {
      this.heads.push({ alive: false, num: i + 1, hp: 0, hx: bx + 60 + i * 90, hy: by + 104 + (i % 2) * 24, x: this.x, y: this.y, ph: i * 1.7, mode: 'ronda', t: 0, tx: 0, ty: 0, flash: 0 });
      this.boxes.push(box(22, 20));
    }
    this.regrow(w);
  }

  private grow(h: Head, w: World): void {
    Object.assign(h, { alive: true, hp: Math.round(5 * w.run.diff.bossHp), x: this.x, y: this.y, mode: 'ronda', t: 0 });
  }
  private regrow(w: World): void {
    const n = this.stage + 2;
    const ids = [2, 0, 4, 1, 3].slice(0, n);
    for (const i of ids) this.grow(this.heads[i], w);
    this.order = ids.map(i => i + 1);
    for (let i = this.order.length - 1; i > 0; i--) {
      const j = Math.floor(w.rng.next() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
    this.go('luta');
  }

  override onHit(i: number, dmg: number, w: World): void {
    if (i === 0) { this.hp -= dmg; return; }
    const h = this.heads[i - 1];
    h.hp -= dmg;
    h.flash = 3;
    if (h.hp > 0) return;
    w.explode(h.x, h.y);
    h.alive = false;
    this.boxes[i].on = false;
    if (h.num === this.order[0]) {
      this.order.shift();
      this.hp -= 3;
      w.float('CORTE CERTO!', h.x, h.y - 14);
      if (!this.order.length) { this.go('exposta'); w.sfx('acorda'); }
      return;
    }
    // Ordem errada: esta renasce e, se houver vaga, nasce mais uma no fim da fila.
    w.float('ORDEM ERRADA!', h.x, h.y - 14);
    w.sfx('erro');
    this.grow(h, w);
    const extra = this.heads.find(o => !o.alive);
    if (extra) { this.grow(extra, w); this.order.push(extra.num); }
  }

  protected override onStage(w: World): void { w.say('duda', this.stage === 2 ? 'O PISO VAI DAR CHOQUE. OLHA O LADO QUE PISCA E VAI PRO OUTRO.' : 'O RACK DESPENCOU! CABO BAIXO VOCÊ PULA, CABO ALTO VOCÊ DEITA!'); }
  protected override setup(w: World): void {
    // Na última fase o rack fica pendurado, mais baixo, e leva as passarelas junto.
    if (this.stage > 2) { this.y = this.by + 92; this.tiles(w, 3, 12, 5, T.EMPTY); this.tiles(w, 22, 12, 5, T.EMPTY); }
    for (const h of this.heads) h.alive = false;
    this.regrow(w);
  }

  protected update(w: World): void {
    if (this.state === 'espera') this.go('luta'); // fim da transformação
    if (this.state === 'exposta') {
      if (this.t > 320) this.regrow(w);
    } else {
      if (this.t % Math.round(this.wait(w, [100, 84, 92][this.stage - 1])) === 0) this.attack(w);
    }
    for (const h of this.heads) if (h.alive) this.stepHead(h, w);
    if (this.stage > 1) {
      // Metade do piso dá choque por vez: 60 passos de aviso, 45 de choque.
      const c = this.t % 240;
      if (c === 0) this.shockSide ^= 1;
      if (c > 60 && c < 105) { w.hurtRect(this.bx + this.shockSide * 240, this.floor - 8, 240, 10); if (c % 20 === 1) w.sfx('choque'); }
    }
    this.boxes[0].x = this.x; this.boxes[0].y = this.y + 8;
    this.boxes[0].weak = this.state === 'exposta';
    this.heads.forEach((h, i) => { const b = this.boxes[i + 1]; b.on = h.alive; b.x = h.x; b.y = h.y + 10; });
  }

  private attack(w: World): void {
    const live = this.heads.filter(h => h.alive && h.mode === 'ronda' && h.t > 40);
    if (!live.length) return;
    const h = live[this.turn++ % live.length], golpe = this.pick(w, GOLPES[this.stage - 1]);
    if (golpe === 'chicote') { this.low = !this.low; this.band(this.low, { warn: 56, hold: 10, color: COLORS[h.num - 1], sfx: 'choque' }); }
    else if (golpe === 'curto') this.cols([0, -110, 110].map(d => w.near(h.x).x - this.bx + d).filter(x => x > 0 && x < 480), 28, { warn: 54, hold: 16, color: 0xfff27a, sfx: 'choque' });
    else if (golpe === 'leque') { for (let i = -1; i <= 1; i++) w.aimShot(i ? 'choque' : 'rosa', h.x, h.y + 8, 1.9, i * 0.34); w.sfx('choque'); }
    else if (golpe === 'bote') {
      h.mode = 'mira'; h.t = 0;
      const p = w.near(h.x);
      h.tx = p.x; h.ty = Math.min(this.floor - 14, p.y - 12);
    } else { w.aimShot('choque', h.x, h.y + 8, 2); w.sfx('choque'); }
  }

  private stepHead(h: Head, w: World): void {
    h.t++;
    if (h.flash > 0) h.flash--;
    const sway = this.t * 0.03 + h.ph;
    let tx = h.hx + Math.sin(sway) * 18, ty = h.hy + Math.cos(sway * 1.3) * 10, k = 0.06;
    if (h.mode === 'mira') { ty -= 16; if (h.t > 48) { h.mode = 'bote'; h.t = 0; w.sfx('arremesso'); } }
    else if (h.mode === 'bote') { tx = h.tx; ty = h.ty; k = 0.16; if (h.t > 38) { h.mode = 'ronda'; h.t = 0; } }
    h.x += (tx - h.x) * k; h.y += (ty - h.y) * k;
  }

  draw(p: Painter, w: World): void {
    if (this.stage > 2) this.dark(p, 0x081830, 0.35);
    if (this.stage > 1 && w.state === 'boss' && !this.morph) {
      const c = this.t % 240, x = this.bx + this.shockSide * 240;
      if (c < 60 && c % 10 < 5) p.rect(x, this.floor - 2, 240, 3, 0xff8a30);
      if (c > 60 && c < 105) for (let i = 0; i < 240; i += 16) p.foot(c % 6 < 3 ? 'p_raio0' : 'p_raio1', x + i + 8, this.floor);
    }
    for (const h of this.heads) {
      if (!h.alive) continue;
      const col = COLORS[h.num - 1];
      // Pescoço: curva de Bézier desenhada com quadradinhos.
      const mx = (this.x + h.x) / 2 + Math.sin(this.t * 0.05 + h.ph) * 12, my = Math.max(this.y, h.y) + 14;
      for (let i = 0; i <= 26; i++) {
        const a = i / 26, b = 1 - a;
        const nx = b * b * this.x + 2 * a * b * mx + a * a * h.x, ny = b * b * this.y + 2 * a * b * my + a * a * h.y;
        p.rect(nx - 3, ny - 3, 6, 6, 0x181420); p.rect(nx - 2, ny - 2, 4, 4, col);
      }
    }
    const open = this.state === 'exposta';
    if (this.stage > 1) this.sparks(p, this.x, this.y, this.stage * 2);
    if (this.stage > 2) p.rect(this.x - 14, this.by, 3, this.y - this.by - 20, 0x4a90e0);
    p.foot(open ? 'hidra_rack1' : 'hidra_rack0', this.x, this.y + 24, false, this.flash > 0 && open);
    if (open) p.sprite('ui_seta', this.x - 48 + Math.sin(this.t * 0.2) * 3, this.y - 12);
    else if (this.order.length) {
      // A ordem precisa estar sempre à vista: quando a câmera desce, o painel acompanha.
      const top = Math.max(this.y - 50, w.cam.y + 26);
      p.text('CORTE', this.x, top, 0xd8dce8);
      this.order.forEach((n, i) => {
        const x = this.x - (this.order.length - 1) * 7 + i * 14;
        p.rect(x - 6, top + 7, 12, 12, i === 0 && this.t % 20 < 10 ? 0xffffff : COLORS[n - 1], i ? 0.7 : 1);
        p.text(String(n), x, top + 12, i === 0 && this.t % 20 < 10 ? 0x181420 : 0xffffff);
      });
    }
    for (const h of this.heads) {
      if (!h.alive) continue;
      const warn = h.mode === 'mira' && h.t % 8 < 4;
      p.sprite(h.mode === 'bote' ? 'hidra_cab1' : 'hidra_cab0', h.x, h.y, false, h.flash > 0 || warn);
      p.rect(h.x - 5, h.y - 8, 10, 10, COLORS[h.num - 1]);
      p.text(String(h.num), h.x, h.y - 3, 0xffffff);
      if (h.mode === 'mira') p.text('!', h.x, h.y - 22, 0xff5050);
    }
  }
}
