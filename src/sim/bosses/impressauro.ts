import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const ORDER = [
  ['sopro', 'pisao', 'atolado'],
  ['sopro', 'investida', 'pisao', 'atolado'],
];

/** Fase 2. Blindado; só sofre dano na bandeja, que abre quando o papel atola. */
export class Impressauro extends Boss {
  readonly name = 'IMPRESSAURO';
  readonly quote = 'GRRRR... BANDEJA 2... VAZIA...';
  private n = 0;
  private home: number;
  private marks: number[] = [];

  constructor(w: World, bx: number, by: number) {
    super(w, 105, bx, by);
    this.x = this.px = this.home = bx + 390; this.y = this.py = this.floor;
    this.boxes.push(box(84, 74, false), box(46, 34, false), box(34, 30, true, false));
    this.sync();
  }
  private sync(): void {
    const [body, head, tray] = this.boxes;
    body.x = this.x + 14; body.y = this.y;
    head.x = this.x - 44; head.y = this.y - 74 + this.nod();
    tray.x = this.x - 40; tray.y = this.y - 6; tray.on = this.open;
  }
  /** Altura da cabeça: sobe ao preparar o sopro e varre para baixo durante ele. */
  private nod(): number {
    if (this.state === 'sopro') return this.t < 45 ? -this.t * 0.25 : -11 + Math.min(26, (this.t - 45) * 0.32);
    return this.state === 'atolado' ? 12 + Math.sin(this.t * 0.4) * 2 : Math.sin(this.t * 0.06) * 2;
  }
  private get open(): boolean { return this.state === 'atolado' && this.t > 30 && this.t < 290; }

  protected override onStage2(w: World): void { w.say('duda', 'ELE FICOU BRAVO. ISSO NÃO TAVA NO MANUAL. CORRE QUANDO ELE CISCAR!'); }

  protected update(w: World): void {
    const p = w.near(this.x), s2 = this.stage === 2;
    switch (this.state) {
      case 'espera':
        if (this.t > this.wait(w, 50)) { const o = ORDER[this.stage - 1]; this.go(o[this.n++ % o.length]); }
        break;
      case 'sopro': {
        const k = this.t - 45;
        if (this.t === 10) w.sfx('rugido');
        if (k >= 0 && k % (s2 ? 6 : 8) === 0 && k < 90) {
          const a = Math.PI + 0.35 - (k / 90) * 0.75;
          w.foeShot('papel', this.x - 68, this.y - 82 + this.nod(), Math.cos(a) * 2.7, -Math.sin(a) * 2.7);
          w.sfx('papel');
        }
        if (k > 110) this.go('espera');
        break;
      }
      case 'pisao':
        if (this.t === 1) this.marks = [p.x, p.x - 90, p.x + 90].map(x => Math.max(this.bx + 20, Math.min(this.bx + 300, x)));
        if (this.t === 46) {
          w.shake(6); w.sfx('prensa');
          w.foeShot('onda', this.x - 50, this.floor - 6, -2.5, 0);
          for (const m of this.marks) w.foeShot('caixa', m, w.cam.y - 20, 0, 0.6);
        }
        if (this.t === 90 && s2) { w.shake(4); w.sfx('prensa'); w.foeShot('onda', this.x - 50, this.floor - 6, -3, 0); }
        if (this.t > 115) this.go('espera');
        break;
      case 'investida': {
        // Cisca 45 passos, avança 170 px e volta.
        const k = this.t - 45;
        if (this.t < 45) this.x = this.home + 6 + (this.t % 6 < 3 ? 2 : 0);
        else this.x = this.home - (k < 40 ? k / 40 : Math.max(0, 1 - (k - 40) / 70)) * 170;
        if (k === 0) w.sfx('rugido');
        if (k > 110) { this.x = this.home; this.go('espera'); }
        break;
      }
      case 'atolado':
        if (this.t === 1) { w.sfx('erro'); w.float('ATOLAMENTO DE PAPEL!', this.x - 30, this.y - 120); }
        if (this.t % 14 === 0) w.burst(this.x - 40, this.y - 30, 'fumaca', 3);
        if (this.t > 310) this.go('espera');
        break;
    }
    this.sync();
  }

  draw(p: Painter): void {
    const jam = this.state === 'atolado', step = this.state === 'pisao' && this.t > 12 && this.t < 46;
    const f = this.flash > 0;
    p.foot('saur_corpo', this.x + 14, this.y - 14, false, f);
    p.foot('saur_perna', this.x + 34, this.y);
    p.foot('saur_perna', this.x + 2, this.y - (step ? 12 : 0));
    p.foot(jam && this.open ? 'saur_bandeja1' : 'saur_bandeja0', this.x - 38, this.y - 8, false, f);
    if (jam && this.open) p.sprite('ui_seta', this.x - 78 + Math.sin(this.t * 0.2) * 3, this.y - 20);
    p.foot(jam ? 'saur_cabeca2' : this.state === 'sopro' && this.t > 20 ? 'saur_cabeca1' : 'saur_cabeca0', this.x - 42, this.y - 70 + this.nod(), false, f);
    if (this.state === 'pisao' && this.t < 46 && this.t % 10 < 6) for (const m of this.marks) p.text('!', m, this.by + 40, 0xff5050);
    if (this.state === 'investida' && this.t < 45) p.text('!!', this.x - 40, this.y - 125, 0xff5050);
  }
}
