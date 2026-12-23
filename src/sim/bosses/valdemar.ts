import { moveY } from '../physics';
import { frames } from '../enemies/base';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const RUN = frames('vald_r', 8);

/** Fase 1. Seu Valdemar arremessa o notebook, invoca cabos e jura que não mexeu em nada. */
export class Valdemar extends Boss {
  readonly name = 'SEU VALDEMAR';
  readonly quote = 'EU NÃO MEXI EM NADA! ELE QUEBROU SOZINHO!';
  private dir = -1;
  vx = 0; vy = 0;
  grounded = true; wall = 0; w = 30; h = 52;
  private n = 0;

  constructor(w: World, bx: number, by: number) {
    super(w, 85, bx, by);
    this.x = this.px = bx + 380; this.y = this.py = this.floor;
    this.boxes.push(box(26, 50));
    this.sync();
  }
  private sync(): void { const b = this.boxes[0]; b.x = this.x; b.y = this.y; }

  protected override onStage2(w: World): void { w.say('valdemar', 'AGORA APARECEU UMA MENSAGEM. EU FECHEI SEM LER!'); }

  protected update(w: World): void {
    const p = w.near(this.x), dx = p.x - this.x, s2 = this.stage === 2;
    if (this.grounded && this.state !== 'pulo') this.vx = 0;
    switch (this.state) {
      case 'espera':
        // Finge inocência de costas: é a janela segura para atacar.
        this.dir = -Math.sign(dx) || 1;
        if (this.t > this.wait(w, s2 ? 45 : 75)) {
          this.dir = Math.sign(dx) || 1;
          this.go((['arremesso', 'cabos', 'arremesso', 'agacha'] as const)[this.n++ % 4]);
        }
        break;
      case 'arremesso': {
        this.dir = Math.sign(dx) || 1;
        const last = s2 ? 78 : 40;
        if (this.t >= 40 && (this.t - 40) % 19 === 0 && this.t <= last) {
          w.lob('notebook', this.x + this.dir * 20, this.y - 44, p.x, p.y - 8, 52);
          w.sfx('arremesso');
        }
        if (this.t > last + 20) this.go('espera');
        break;
      }
      case 'cabos':
        if (this.t === 45) {
          w.spawn('cabo', this.bx + 14, this.floor - 4).dir = 1;
          w.spawn('cabo', this.bx + 466, this.floor - 4).dir = -1;
          if (s2) w.spawn('cabo', this.bx + 240, this.floor - 150);
          w.sfx('choque');
        }
        if (this.t > 70) this.go('espera');
        break;
      case 'agacha':
        if (this.t > 34) {
          this.go('pulo');
          this.vy = -7.4; this.grounded = false;
          this.vx = Math.max(-3.6, Math.min(3.6, dx / 50));
          w.sfx('pulo');
        }
        break;
      case 'pulo':
        if (this.grounded) {
          w.shake(5); w.sfx('prensa'); w.dust(this.x, this.y);
          // A onda corre pelo chão: basta pular. No estágio 1 só vai para um lado.
          w.foeShot('onda', this.x - 20, this.floor - 6, -2.4, 0);
          if (s2 || dx > 0) w.foeShot('onda', this.x + 20, this.floor - 6, 2.4, 0);
          this.go('espera');
        }
        break;
    }
    this.x = Math.max(this.bx + 24, Math.min(this.bx + 456, this.x + this.vx));
    this.vy = Math.min(this.vy + 0.3, 7);
    this.grounded = false;
    // Durante a subida ignora plataformas; na queda só para no chão da arena.
    if (this.vy < 0) this.y += this.vy; else moveY(this, this.vy, w.grid, this.y < this.floor - 8);
    this.sync();
  }

  draw(p: Painter, w: World): void {
    const f = this.state === 'arremesso' ? (this.t < 40 ? 'vald_ergue' : 'vald_joga')
      : this.state === 'cabos' ? 'vald_ergue'
      : this.state === 'agacha' ? 'vald_agacha'
      : this.state === 'pulo' ? RUN[2] : 'vald_idle';
    p.foot(f, this.x, this.y, this.dir < 0, this.flash > 0);
    if (this.state === 'arremesso' && this.t < 40) p.sprite('e_notebook', this.x, this.y - 66 + (this.t % 4 < 2 ? 1 : 0));
    if (this.state === 'cabos' && this.t < 45 && this.t % 10 < 6) {
      p.text('!', this.bx + 14, this.floor - 24, 0xff5050); p.text('!', this.bx + 466, this.floor - 24, 0xff5050);
    }
    if (this.state === 'agacha') p.text('!', this.x, this.y - 66, 0xff5050);
    if (this.state === 'espera' && w.state === 'boss' && this.t > 5) p.bubble('NÃO FUI EU', this.x, this.y - 62);
  }
}
