import type { Painter } from '../types';
import type { World } from '../world';

export interface HitBox {
  x: number; y: number; w: number; h: number;
  on: boolean;
  /** Tiro fere aqui? Senão, ricocheteia. */
  weak: boolean;
  /** Encostar fere o jogador? */
  touch: boolean;
}
export const box = (w: number, h: number, weak = true, touch = true): HitBox => ({ x: 0, y: 0, w, h, on: true, weak, touch });

export abstract class Boss {
  abstract readonly name: string;
  /** Fala da apresentação. */
  abstract readonly quote: string;
  x = 0; y = 0; px = 0; py = 0;
  hp: number;
  maxHp: number;
  flash = 0;
  state = 'espera';
  t = 0;
  stage = 1;
  readonly boxes: HitBox[] = [];
  /** Chão da arena. */
  readonly floor: number;

  constructor(w: World, hp: number, readonly bx: number, readonly by: number, floorRow = 14) {
    this.hp = this.maxHp = Math.round(hp * w.run.diff.bossHp);
    this.floor = by + floorRow * 16;
  }

  go(s: string): void { this.state = s; this.t = 0; }
  /** Intervalo já ajustado pela dificuldade. */
  wait(w: World, n: number): number { return n * w.run.diff.wait; }

  tick(w: World): void {
    this.t++;
    if (this.flash > -6) this.flash--;
    if (this.stage === 1 && this.hp <= this.maxHp / 2) {
      this.stage = 2;
      w.shake(5);
      w.sfx('furia');
      this.onStage2(w);
    }
    this.update(w);
  }
  intro(_w: World): void { /* maioria dos chefes entra parada */ }
  protected onStage2(_w: World): void { /* opcional */ }
  protected abstract update(w: World): void;
  abstract draw(p: Painter, w: World): void;

  onHit(_i: number, dmg: number, _w: World): void { this.hp -= dmg; }

  dyingStep(w: World): void {
    if (this.flash > -6) this.flash--;
    if (w.clearT < 170 && w.clearT % 9 === 0) {
      const b = this.boxes[0];
      w.explode(b.x + (Math.random() - 0.5) * b.w * 1.4, b.y - Math.random() * b.h, 34);
      this.flash = 4;
    }
    if (w.clearT === 170) { w.explode(this.x, this.y - 30, 60); w.burst(this.x, this.y - 30, 'papel', 60, 5); w.sfx('chefe'); }
  }
}
