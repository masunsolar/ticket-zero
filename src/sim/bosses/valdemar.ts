import { moveY, T } from '../physics';
import { frames } from '../enemies/base';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const RUN = frames('vald_r', 8);
const GOLPES = [
  ['arremesso', 'cabos', 'agacha'],
  ['arremesso', 'tomadas', 'agacha', 'cabos'],
  ['tudo', 'apagao', 'agacha', 'tomadas'],
];

/** Fase 1. Seu Valdemar não mexeu em nada (1), mexeu na tomada (2) e mexeu em tudo (3). */
export class Valdemar extends Boss {
  readonly name = 'SEU VALDEMAR';
  readonly quote = 'EU NÃO MEXI EM NADA! ELE QUEBROU SOZINHO!';
  private dir = -1;
  vx = 0; vy = 0;
  grounded = true; wall = 0; w = 30; h = 52;
  /** Pulos que ainda faltam no golpe atual. */
  private jumps = 0;

  constructor(w: World, bx: number, by: number) {
    super(w, 310, bx, by);
    this.x = this.px = bx + 380; this.y = this.py = this.floor;
    this.boxes.push(box(26, 50));
    this.sync();
  }
  private sync(): void { const b = this.boxes[0]; b.x = this.x; b.y = this.y; }

  protected override onStage(w: World): void { w.say('valdemar', this.stage === 2 ? 'SÓ TIREI ESSA RÉGUA DA TOMADA. PODIA?' : 'TÁ BOM, MEXI. MEXI EM TUDO! ATÉ NO DISJUNTOR!'); }
  protected override setup(w: World): void { if (this.stage === 2) { this.tiles(w, 5, 11, 4, T.EMPTY); this.tiles(w, 21, 11, 4, T.EMPTY); } }

  protected update(w: World): void {
    const p = w.near(this.x), dx = p.x - this.x, s2 = this.stage > 1;
    if (this.grounded && this.state !== 'pulo') this.vx = 0;
    switch (this.state) {
      case 'espera':
        // Finge inocência de costas: é a janela segura para atacar.
        this.dir = -Math.sign(dx) || 1;
        this.jumps = this.stage > 2 ? 2 : 1;
        this.choose(w, [75, 55, 42][this.stage - 1], GOLPES[this.stage - 1]);
        if (this.state !== 'espera') this.dir = Math.sign(dx) || 1;
        break;
      case 'tomadas': // as tomadas do piso soltam faísca, depois as que tinham ficado de fora
        if (this.t === 1 || this.t === 78) {
          const off = this.t === 1 ? 0 : 60;
          this.cols([30, 150, 270, 390].map(x => x + off), 46, { warn: 56, hold: 20, color: 0xfff27a, sfx: 'choque' });
        }
        if (this.t > 160) this.go('espera');
        break;
      case 'apagao': // as luminárias caem em fila; entre duas sempre cabe o Téo
        if (this.t === 1) for (let i = 0; i < 10; i++) this.cols([(dx < 0 ? i : 9 - i) * 48 + 24], 34, { warn: 62 + i * 13, hold: 12, frame: 'p_forro', drop: true, sfx: 'prensa' });
        if (this.t > 205) this.go('espera');
        break;
      case 'tudo': // cabos no chão e notebooks no ar, no mesmo golpe
        if (this.t === 45) { w.spawn('cabo', dx < 0 ? this.bx + 14 : this.bx + 466, this.floor - 4).dir = dx < 0 ? 1 : -1; w.sfx('choque'); }
        if (this.t >= 60 && this.t <= 120 && this.t % 30 === 0) { w.lob('notebook', this.x + this.dir * 20, this.y - 44, p.x, p.y - 8, 56); w.sfx('arremesso'); }
        if (this.t > 145) this.go('espera');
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
          this.go(--this.jumps > 0 ? 'agacha' : 'espera');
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
    if (this.stage > 2) this.dark(p, 0x100820, 0.4);
    const f = this.state === 'troca' || this.state === 'tomadas' || this.state === 'apagao' ? 'vald_ergue' : this.state === 'tudo' ? 'vald_joga' : this.state === 'arremesso' ? (this.t < 40 ? 'vald_ergue' : 'vald_joga')
      : this.state === 'cabos' ? 'vald_ergue'
      : this.state === 'agacha' ? 'vald_agacha'
      : this.state === 'pulo' ? RUN[2] : 'vald_idle';
    p.foot(f, this.x, this.y, this.dir < 0, this.flash > 0);
    if (this.state === 'arremesso' && this.t < 40) p.sprite('e_notebook', this.x, this.y - 66 + (this.t % 4 < 2 ? 1 : 0));
    if (this.stage > 1) { this.sparks(p, this.x, this.y - 28, this.stage * 2 - 1); p.sprite('p_tomada', this.x - this.dir * 18, this.y - 24); }
    if ((this.state === 'cabos' || this.state === 'tudo') && this.t < 45 && this.t % 10 < 6) {
      p.text('!', this.bx + 14, this.floor - 24, 0xff5050); p.text('!', this.bx + 466, this.floor - 24, 0xff5050);
    }
    if (this.state === 'agacha') p.text('!', this.x, this.y - 66, 0xff5050);
    if (this.state === 'espera' && this.stage === 1 && w.state === 'boss' && this.t > 5) p.bubble('NÃO FUI EU', this.x, this.y - 62);
  }
}
