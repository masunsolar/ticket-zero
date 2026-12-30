import { drawShockWater, shockWater } from '../traps';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

/** Bordas do lago, em pixels a partir da arena (ver a última seção de jardim.ts). */
const LAKE = [48, 320] as const;
const LOCK = 24, FIRE = 60, JET = 26;

/** Fase do jardim. Uma mangueira que persegue a altura do Téo: descer, subir ou mergulhar resolve tudo. */
export class Irriga extends Boss {
  readonly name = 'IRRIGAÇÃO INTELIGENTE';
  readonly quote = 'ATUALIZEI SOZINHA ÀS 3 DA MANHÃ. AGORA TUDO É GRAMA.';
  private turn = 0;
  private hy: number;
  private aim = 0;
  private again = false;

  constructor(w: World, bx: number, by: number) {
    super(w, 88, bx, by);
    this.x = this.px = bx + 398;
    this.hy = by + 120;
    this.y = this.py = this.hy;
    this.boxes.push(box(36, 26), box(34, 54, false));
    this.place();
  }
  private place(): void {
    Object.assign(this.boxes[0], { x: this.x, y: this.hy + 13 });
    Object.assign(this.boxes[1], { x: this.bx + 448, y: this.floor });
  }
  protected override onStage(w: World): void { w.say('duda', 'ELA LIGOU A BOMBA NA TOMADA. QUANDO A ÁGUA PISCAR, SAI DELA!'); }

  protected update(w: World): void {
    const t = this.t, p = w.near(this.x);
    let ty = this.by + 130 + Math.sin(w.tick * 0.02) * 50;
    switch (this.state) {
      case 'espera':
        if (t > this.wait(w, 50)) {
          const list = this.stage === 1 ? ['jato', 'chuva', 'folhas'] : ['raia', 'jato', 'chuva', 'jato', 'folhas'];
          const next = list[this.turn++ % list.length];
          this.go(next);
          this.again = this.stage > 1 && next === 'jato';
          w.sfx('aviso');
        }
        break;
      case 'jato':
        // Mira na altura do ombro até travar; deitado ou mergulhado, passa por cima.
        if (t < LOCK) this.aim = Math.max(this.by + 60, Math.min(this.floor - 3, p.y - 17));
        ty = this.aim;
        if (t === FIRE) { w.sfx('laser'); w.shake(2); }
        if (t >= FIRE && t < FIRE + JET) w.hurtRect(this.bx, this.aim - 5, this.x - this.bx, 10);
        if (t > FIRE + JET + 12) { if (this.again) { this.again = false; this.go('jato'); w.sfx('aviso'); } else this.go('espera'); }
        break;
      case 'chuva':
        ty = this.by + 60;
        for (const [at, off] of [[45, 0], [95, 28]]) if (t === at) { for (let x = 20 + off; x < 380; x += 56) w.foeShot('gota', this.bx + x, this.by + 26, 0, 0.6); w.sfx('tinta'); }
        if (t > 150) this.go('espera');
        break;
      case 'folhas':
        if (t === 40 || (this.stage > 1 && t === 74)) { for (let i = -2; i <= 2; i++) w.aimShot(i ? 'papel' : 'rosa', this.x - 16, this.hy, 2.1, i * 0.26); w.sfx('papel'); }
        if (t > 100) this.go('espera');
        break;
      case 'raia':
        ty = this.by + 80;
        if (t >= 75 && t < 135) { shockWater(w, this.bx + LAKE[0], this.bx + LAKE[1]); if (t % 24 === 3) w.sfx('choque'); }
        if (t > 145) this.go('espera');
        break;
    }
    this.hy += Math.max(-3.4, Math.min(3.4, ty - this.hy));
    this.y = this.hy;
    this.place();
  }

  draw(p: Painter): void {
    // Mangueira: curva do registro até o bico.
    const bx = this.bx + 446, by = this.floor - 48;
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, x = bx + (this.x + 12 - bx) * k, y = by + (this.hy - by) * k + Math.sin(k * Math.PI) * 26 + Math.sin(k * 9 + p.t * 0.1) * 3;
      p.rect(x - 5, y - 5, 10, 10, i % 2 ? 0x2a7a50 : 0x50c070);
      p.rect(x - 5, y - 5, 10, 2, 0xa0f0b0);
    }
    p.foot('irr_corpo', this.bx + 448, this.floor + 1, false, this.flash > 0);
    p.sprite(this.state === 'jato' && this.t < FIRE && p.t % 8 < 4 ? 'irr_cab1' : 'irr_cab0', this.x, this.hy, false, this.flash > 0);
    const t = this.t;
    if (this.state === 'jato') {
      if (t >= LOCK && t < FIRE && p.t % 6 < 4) p.rect(this.bx, this.aim - 1, this.x - this.bx - 18, 2, 0xff5050);
      if (t >= FIRE && t < FIRE + JET) { p.rect(this.bx, this.aim - 5, this.x - this.bx - 18, 10, 0x3a90d0); p.rect(this.bx, this.aim - 2, this.x - this.bx - 18, 4, 0xc8ecff); }
    }
    if (this.state === 'chuva') for (const [at, off] of [[45, 0], [95, 28]]) if (t < at && t > at - 45 && p.t % 8 < 5) for (let x = 20 + off; x < 380; x += 56) p.rect(this.bx + x - 5, this.by + 24, 10, 3, 0xff5050);
  }
  /** Por cima da água, por isso separado do corpo. */
  override drawFront(p: Painter, w: World): void {
    if (this.state === 'raia') drawShockWater(p, w, this.bx + LAKE[0], this.bx + LAKE[1], this.floor, this.t >= 75 && this.t < 135 ? 2 : this.t < 75 ? 1 : 0);
  }
}
