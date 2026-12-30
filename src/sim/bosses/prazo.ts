import { T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const ORDER = [
  ['cc', 'planilha', 'ontem'],
  ['cadeiras', 'datas', 'planilha', 'ontem'],
  ['ultimato', 'cobranca', 'cadeiras', 'ontem'],
];

/** Fase 4. Dr. Prazo: e-mails em cópia, planilhas com uma única saída e o temido "é pra ontem". */
export class Prazo extends Boss {
  readonly name = 'DR. PRAZO';
  readonly quote = 'ISSO É RAPIDINHO, NÉ? É PRA ONTEM.';
  private side = 1;
  private dashes = 0;
  private gap = 0;
  private marks: number[] = [];

  constructor(w: World, bx: number, by: number) {
    super(w, 310, bx, by);
    this.x = this.px = bx + 430; this.y = this.py = this.floor;
    this.boxes.push(box(18, 50));
    this.sync();
  }
  private sync(): void {
    const b = this.boxes[0];
    b.x = this.x; b.y = this.y;
    // Na investida ele vem rasteiro: dá para pular por cima.
    const low = this.state === 'ontem' && this.t > 45;
    b.h = low ? 24 : 50; b.w = low ? 34 : 18;
  }
  protected override onStage(w: World): void { w.say('prazo', this.stage === 2 ? 'ANTECIPEI A ENTREGA. PRA SEMANA PASSADA. TIREM AS MESAS!' : 'ACABOU O PRAZO! E O PRAZO DO PRAZO! E O MEU CAFÉ!'); }
  protected override setup(w: World): void { if (this.stage === 2) { this.tiles(w, 8, 11, 4, T.EMPTY); this.tiles(w, 18, 11, 4, T.EMPTY); } }

  protected update(w: World): void {
    const s2 = this.stage > 1;
    switch (this.state) {
      case 'espera':
        this.dashes = 0;
        this.choose(w, [65, 50, 40][this.stage - 1], ORDER[this.stage - 1]);
        break;
      case 'cadeiras': // a reunião inteira passa rolando, uma de cada lado
        if (this.t === 1 || this.t === 60 || this.t === 119) {
          const d = this.t === 60 ? -1 : 1;
          this.zone({ x: this.bx + (d > 0 ? -20 : 474), y: this.floor - 24, w: 26, h: 24, vx: d * 3.4, warn: 50, hold: 146, frame: 'p_cadeira', sfx: 'desliza' });
        }
        if (this.t > 250) this.go('espera');
        break;
      case 'ultimato': // contagem regressiva: só uma faixa da sala entregou a tempo
        if (this.t === 1 || this.t === 112) {
          this.gap = this.t === 1 ? 1 + Math.floor(w.rng.next() * 3) : this.gap === 2 ? (w.rng.next() < 0.5 ? 1 : 3) : 2;
          this.cols([0, 1, 2, 3, 4].filter(i => i !== this.gap).map(i => i * 96 + 48), 92, { warn: 88, hold: 16, sfx: 'chefe' });
        }
        if (this.t < 200 && this.t % 30 === 1) w.sfx('tique');
        if (this.t > 225) this.go('espera');
        break;
      case 'cobranca': { // datas caindo com e-mails em cópia por cima
        if (this.t === 30 || this.t === 75) { const e = w.spawn('email', this.x - this.side * 18, this.y - 38); e.vx = -this.side * 2; e.vy = -1.4; w.sfx('email'); }
        if (this.t % 34 === 1 && this.t < 130) { const p = w.near(this.x); this.marks = [p.x, p.x - 110, p.x + 110]; w.sfx('tique'); }
        if (this.t % 34 === 33 && this.t < 130) for (const m of this.marks) w.foeShot('data', m, w.cam.y - 8, 0, 1.6);
        if (this.t > 160) this.go('espera');
        break;
      }
      case 'cc': {
        const n = s2 ? 3 : 2;
        if (this.t >= 36 && (this.t - 36) % 22 === 0 && this.t < 36 + n * 22) {
          const e = w.spawn('email', this.x - this.side * 18, this.y - 38);
          e.vx = -this.side * 2; e.vy = -1.4;
          w.sfx('email');
        }
        if (this.t > 60 + n * 22) this.go('espera');
        break;
      }
      case 'planilha':
        if (this.t === 1) this.gap = Math.floor(w.rng.next() * 3);
        if (this.t === 50 || (s2 && this.t === 130)) {
          if (this.t === 130) this.gap = (this.gap + 1) % 3;
          const x = this.side > 0 ? this.bx + 490 : this.bx - 10;
          for (let i = 0; i < 11; i++) if (i < this.gap || i > this.gap + 2) w.foeShot('celula', x, this.floor - 8 - i * 16, -this.side * 1.9, 0, 400);
          w.sfx('planilha');
        }
        if (this.t > (s2 ? 190 : 120)) this.go('espera');
        break;
      case 'ontem': {
        const k = this.t - 46;
        if (this.t === 1) w.sfx('carrega');
        if (k === 0) w.sfx('arremesso');
        if (k >= 0) {
          this.x -= this.side * 6.5;
          if (k % 4 === 0) w.dust(this.x, this.y);
          const end = this.side > 0 ? this.x <= this.bx + 50 : this.x >= this.bx + 430;
          if (end) {
            this.x = this.side > 0 ? this.bx + 50 : this.bx + 430;
            this.side = -this.side;
            this.go(s2 && this.dashes++ === 0 ? 'ontem' : 'espera');
          }
        }
        break;
      }
      case 'datas': {
        if (this.t % 26 === 1 && this.t < 110) { const p = w.near(this.x); this.marks = [p.x, p.x - 110, p.x + 110]; w.sfx('tique'); }
        if (this.t % 26 === 25 && this.t < 110) for (const m of this.marks) w.foeShot('data', m, w.cam.y - 8, 0, 1.6);
        if (this.t > 140) this.go('espera');
        break;
      }
    }
    this.sync();
  }

  draw(p: Painter): void {
    if (this.stage > 1) {
      // O relógio da parede cresce com a pressa e, no fim, a sala fica vermelha.
      if (this.stage > 2) this.dark(p, 0x500818, 0.35);
      const x = this.bx + 240, y = this.by + 92, r = this.stage > 2 ? 46 : 32, a = p.t * 0.03 * this.stage;
      p.sprite('p_relogio', x, y, false, false, 0.5, 0, this.stage > 2 ? 5 : 3);
      for (let i = 4; i < r; i += 4) p.rect(x + Math.sin(a) * i - 2, y - Math.cos(a) * i - 2, 4, 4, 0xe04848, 0.8);
    }
    const flip = this.side > 0, s = this.state;
    const f = s === 'ontem' ? (this.t > 45 ? 'prazo_corre' : 'prazo_agacha') : s === 'cc' || s === 'datas' || s === 'planilha' || s === 'cadeiras' || s === 'ultimato' || s === 'cobranca' || s === 'troca' ? 'prazo_aponta' : 'prazo_idle';
    p.foot(f, this.x, this.y, flip, this.flash > 0);
    if (s === 'ontem' && this.t < 46) {
      p.bubble('É PRA ONTEM!', this.x, this.y - 62);
      if (this.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
    }
    if (s === 'cc' && this.t < 36) p.bubble('COM CÓPIA PRA TODOS', this.x, this.y - 62);
    if (s === 'planilha' && this.t < 50 && this.t % 10 < 6) {
      // Mostra antes onde estará a saída da planilha.
      const x = this.side > 0 ? this.bx + 466 : this.bx + 4;
      p.rect(x, this.floor - 176, 10, 176, 0x50c070, 0.35);
      p.rect(x, this.floor - (this.gap + 3) * 16, 10, 48, 0xffffff, 0.9);
    }
    if (s === 'ultimato' && this.t < 200) {
      const t = this.t < 112 ? this.t : this.t - 111;
      if (t < 88) { p.rect(this.bx + this.gap * 96, this.floor - 3, 96, 3, 0x50ff70); p.text(`ENTREGA EM ${3 - Math.floor(t / 30)}`, this.bx + this.gap * 96 + 48, this.floor - 60, 0x50ff70); }
    }
    if (s === 'cobranca' && this.t < 130 && this.t % 34 > 2) for (const m of this.marks) p.text('!', m, this.by + 40, 0xff5050);
    if (s === 'datas' && this.t < 110 && this.t % 26 > 2) for (const m of this.marks) p.text('!', m, this.by + 40, 0xff5050);
  }
}
