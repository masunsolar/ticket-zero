import { T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const ORDER = [
  ['sopro', 'pisao'],
  ['sopro', 'investida', 'prensa', 'pisao'],
  ['avalanche', 'furia', 'prensa', 'sopro'],
];

/** Fase 2. Blindado; só sofre dano na bandeja, que abre a cada dois ataques, quando o papel atola. */
export class Impressauro extends Boss {
  readonly name = 'IMPRESSAURO';
  readonly quote = 'GRRRR... BANDEJA 2... VAZIA...';
  private n = 0;
  private home: number;
  private marks: number[] = [];
  /** Coluna livre da avalanche. */
  private gap = 0;

  constructor(w: World, bx: number, by: number) {
    super(w, 106, bx, by);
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

  protected override onStage(w: World): void { w.say('duda', this.stage === 2 ? 'ELE FICOU BRAVO E INVERTEU A ESTEIRA. CORRE QUANDO ELE CISCAR!' : 'PEGOU FOGO NO FUSOR! PROCURA A FAIXA VERDE QUANDO O ESTOQUE CAIR!'); }
  protected override setup(w: World): void {
    if (this.stage === 2) w.belt = -Math.abs(w.belt);
    else { this.tiles(w, 3, 11, 4, T.EMPTY); this.tiles(w, 11, 11, 4, T.EMPTY); }
  }

  protected update(w: World): void {
    const p = w.near(this.x), s2 = this.stage > 1;
    switch (this.state) {
      case 'espera':
        // O atolamento vem sempre depois de dois ataques: a chance de ferir não depende de sorte.
        if (this.n % 3 === 2) { if (this.t > this.wait(w, 40)) { this.n++; this.go('atolado'); } }
        else { this.choose(w, 50, ORDER[this.stage - 1]); if (this.state !== 'espera') this.n++; }
        break;
      case 'prensa':
        if (this.t === 1 || this.t === 74) this.cols([50, 150, 250].map(x => x + (this.t === 1 ? 0 : 50)), 38, { warn: 54, hold: 16, frame: 'p_prensa', drop: true, sfx: 'prensa' });
        if (this.t > 150) this.go('espera');
        break;
      case 'avalanche': { // o estoque desaba em três levas; a faixa livre anda uma ou duas colunas por vez
        const k = this.t - 60;
        if (this.t === 1) this.gap = 1 + Math.floor(w.rng.next() * 6);
        if (k >= 0 && k % 78 === 0 && k < 234) {
          for (let c = 0; c < 9; c++) if (Math.abs(c - this.gap) > 0) for (const d of [-11, 9]) w.foeShot('caixa', this.bx + 20 + c * 38 + d, w.cam.y - 16, 0, 1.4);
          w.sfx('gaveta'); w.shake(3);
          this.gap = Math.max(0, Math.min(8, this.gap + (w.rng.next() < 0.5 ? -1 : 1) * (this.gap < 2 || this.gap > 6 ? 1 : 2)));
        }
        if (k > 280) this.go('espera');
        break;
      }
      case 'furia': { // ciscando ele cospe folhas; depois vem a corrida
        if (this.t === 30) { for (let i = -1; i <= 1; i++) w.aimShot(i ? 'papel' : 'rosa', this.x - 68, this.y - 70, 2.2, i * 0.3); w.sfx('papel'); }
        const k = this.t - 72;
        this.x = k < 0 ? this.home + 6 + (this.t % 6 < 3 ? 2 : 0) : this.home - (k < 40 ? k / 40 : Math.max(0, 1 - (k - 40) / 70)) * 190;
        if (k === 0) w.sfx('rugido');
        if (k > 110) { this.x = this.home; this.go('espera'); }
        break;
      }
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
    if (this.stage > 2) this.dark(p, 0x401008, 0.35);
    const jam = this.state === 'atolado', step = this.state === 'pisao' && this.t > 12 && this.t < 46;
    const f = this.flash > 0;
    p.foot('saur_corpo', this.x + 14, this.y - 14, false, f);
    p.foot('saur_perna', this.x + 34, this.y);
    p.foot('saur_perna', this.x + 2, this.y - (step ? 12 : 0));
    if (this.stage > 1) for (let i = 0; i < 5 * this.stage; i++) {
      const h = 6 + ((i * 7 + p.t) % 14);
      p.rect(this.x - 22 + ((i * 17) % 72), this.y - 80 - h - (i % 3) * 5, 5, h, [0xf08a30, 0xe04848, 0xf0d020][(i + (p.t >> 3)) % 3], 0.85);
    }
    if (this.state === 'avalanche' && this.t < 230) { p.rect(this.bx + 3 + this.gap * 38, this.by + 28, 34, this.floor - this.by - 28, 0x50ff70, 0.12); p.rect(this.bx + 3 + this.gap * 38, this.floor - 2, 34, 2, 0x50ff70); }
    p.foot(jam && this.open ? 'saur_bandeja1' : 'saur_bandeja0', this.x - 38, this.y - 8, false, f);
    if (jam && this.open) p.sprite('ui_seta', this.x - 78 + Math.sin(this.t * 0.2) * 3, this.y - 20);
    p.foot(jam ? 'saur_cabeca2' : this.state === 'sopro' && this.t > 20 ? 'saur_cabeca1' : 'saur_cabeca0', this.x - 42, this.y - 70 + this.nod(), false, f);
    if (this.state === 'pisao' && this.t < 46 && this.t % 10 < 6) for (const m of this.marks) p.text('!', m, this.by + 40, 0xff5050);
    if ((this.state === 'investida' && this.t < 45) || (this.state === 'furia' && this.t < 72)) p.text('!!', this.x - 40, this.y - 125, 0xff5050);
  }
}
