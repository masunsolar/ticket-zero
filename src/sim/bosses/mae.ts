import { T } from '../physics';
import { TILE } from '../const';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const CMYK = [0x18c0e0, 0xe03a9a, 0xf0d020, 0x2a2438];
const ORDER: Record<number, string[]> = {
  1: ['letter', 'toner', 'fusor'],
  2: ['cartuchos', 'mergulho', 'radial'],
  3: ['letras', 'bote', 'caixotes', 'quente'],
};
/** O código aparece no visor antes de cada ataque: decorar os erros é a forma de aprender a luta. */
const CODES: Record<string, string> = {
  letter: 'PC LOAD LETTER', toner: 'E-13 TONER BAIXO', fusor: 'E-50 FUSOR QUENTE',
  mergulho: 'E-79 ERRO DE FIRMWARE', radial: 'E-02 BANDEJA ABERTA',
  cartuchos: 'E-22 TROQUE OS CARTUCHOS', letras: 'P C L O A D', quente: 'E-50 FUSOR DERRETENDO',
  bote: 'ALIMENTAR MANUALMENTE', caixotes: 'E-41 PAPEL ERRADO', espera: 'PRONTA', troca: 'REINICIANDO...',
};

/** Fase 5. Três formas: gabinete na parede, cabeça voadora e perseguição na esteira. */
export class Mae extends Boss {
  readonly name = 'IMPRESSORA-MÃE';
  readonly quote = 'ERRO 0X847: HUMANO DETECTADO. SUBSTITUIR.';
  private n = 0;
  private reach = 0;
  private low = false;

  constructor(w: World, bx: number, by: number) {
    super(w, 310, bx, by);
    this.x = this.px = bx + 408; this.y = this.py = this.floor;
    this.boxes.push(box(96, 118));
  }

  /** Metade final de cada fase: carcaça rachada e ataques mais apertados. */
  private get tired(): boolean { return this.hp < (this.top + this.end) / 2; }
  protected override onStage(w: World): void {
    this.form = this.stage;
    w.say('mae', this.form === 2 ? 'ERRO 0X02: CARCAÇA REMOVIDA. DESEMPENHO MELHOROU.' : 'ERRO 0X03: MODO PERSEGUIÇÃO. CORRA. RECOMENDADO.');
  }
  protected override setup(w: World): void { this.form = this.stage; if (this.form === 3) this.startBelt(w); }
  protected override changing(w: World, t: number): void {
    super.changing(w, t);
    const [x, y] = this.spot;
    this.x += (x - this.x) * 0.05; this.y += (y - this.y) * 0.05;
    // Ela passa para a esquerda: um vento tira o Téo do caminho antes de ela chegar.
    if (this.form === 3) for (const p of w.players) if (p.alive && p.x < this.bx + 180) p.x += 2.6;
    this.place();
  }
  override startAt(n: number, w: World): void { super.startAt(n, w); [this.x, this.y] = this.spot; if (this.form === 3) for (const p of w.players) p.place(this.bx + 250, this.floor); this.px = this.x; this.py = this.y; this.place(); }
  private get spot(): [x: number, y: number] { return [[this.bx + 408, this.floor], [this.bx + 240, this.by + 110], [this.bx + 20, this.floor]][this.form - 1] as [number, number]; }
  private place(): void {
    const b = this.boxes[0];
    if (this.form === 1) { b.x = this.x; b.y = this.floor; }
    else if (this.form === 2) { b.x = this.x; b.y = this.y; b.w = 60; b.h = 54; }
    else { b.x = this.x + 14 + this.reach; b.y = this.floor; b.w = 84; b.h = 110; }
  }

  protected update(w: World): void {
    const p = w.near(this.x), s2 = this.tired, fl = this.floor;
    if (this.state === 'espera') {
      if (this.t > this.wait(w, s2 ? 40 : 60)) { this.n++; this.go(this.pick(w, ORDER[this.form])); w.sfx('codigo'); }
    }
    // Movimento de base de cada forma.
    if (this.form === 2 && this.state !== 'mergulho') {
      this.x += (this.bx + 240 + Math.sin(w.tick * 0.012) * 150 - this.x) * 0.04;
      this.y += (this.by + 105 + Math.sin(w.tick * 0.031) * 18 - this.y) * 0.06;
    }
    switch (this.state) {
      case 'letter': {
        // Folhas em duas alturas, sempre alternadas: pular a baixa, deitar na alta.
        const k = this.t - 50, every = s2 ? 34 : 44;
        if (k >= 0 && k % every === 0 && k < every * 5) {
          this.low = !this.low;
          for (let i = 0; i < 2; i++) w.foeShot('papel', this.x - 52 + i * 12, fl - (this.low ? 7 : 20), -2.9, 0);
          w.sfx('papel');
        }
        if (k > every * 5 + 20) this.go('espera');
        break;
      }
      case 'toner': {
        const k = this.t - 50;
        if (k >= 0 && k % (s2 ? 5 : 7) === 0 && k < 130) {
          // Uma faixa livre de 70 px caminha pela arena; siga por ela.
          const safe = this.bx + 60 + ((k * 1.3 + this.n * 90) % 300);
          for (let i = 0; i < 2; i++) {
            const x = this.bx + w.rng.range(10, this.form === 1 ? 340 : 470);
            if (Math.abs(x - safe) > 35) w.foeShot('toner', x, w.cam.y - 8, 0, 1.2);
          }
          if (k % 21 === 0) w.sfx('tinta');
        }
        if (k > 160) this.go('espera');
        break;
      }
      case 'fusor': {
        if (this.t === 1) this.low = w.rng.next() < 0.5;
        const beam = (k: number): void => {
          if (k === 0) { w.sfx('laser'); w.shake(3); }
          if (k >= 0 && k < 26) w.hurtRect(this.bx, fl - (this.low ? 10 : 26), this.x - 50 - this.bx, 8);
        };
        beam(this.t - 60);
        if (this.t === 95) this.low = !this.low;
        beam(this.t - 150);
        if (this.t > 190) this.go('espera');
        break;
      }
      case 'mergulho': {
        const k = this.t - 45;
        if (this.t < 45) { this.reach = p.x; this.y += (this.by + 80 - this.y) * 0.1; this.x += (p.x - this.x) * 0.06; }
        else if (k < 40) { this.y += (fl - 6 - this.y) * 0.12; if (k === 24) { w.shake(6); w.sfx('prensa'); w.foeShot('onda', this.x - 30, fl - 6, -2.4, 0); w.foeShot('onda', this.x + 30, fl - 6, 2.4, 0); } }
        else if (k > 75) this.go('espera');
        break;
      }
      case 'radial':
        if (this.t === 40 || this.t === 75 || (s2 && this.t === 110)) {
          const off = this.t * 0.1;
          for (let i = 0; i < 12; i++) { const a = off + (i / 12) * Math.PI * 2; w.foeShot('papel', this.x, this.y - 36, Math.cos(a) * 1.9, Math.sin(a) * 1.9); }
          w.sfx('papel');
        }
        if (this.t > 130) this.go('espera');
        break;
      case 'cartuchos': // cada cor cai onde você está e deixa uma poça para pular
        if (this.t % 38 === 1 && this.t < 38 * 4) {
          const c = CMYK[Math.floor(this.t / 38)], x = Math.max(16, Math.min(464, p.x - this.bx));
          this.cols([x], 28, { warn: 48, hold: 12, color: c, sfx: 'tinta' });
          this.zone({ x: this.bx + x - 22, y: fl - 8, w: 44, h: 8, warn: 60, hold: 110, color: c, sfx: 'passo' });
        }
        if (this.t > 215) this.go('espera');
        break;
      case 'letras': // PC LOAD: as letras despencam e a esteira as arrasta até a boca
        if (this.t === 1) {
          const at = [150, 215, 280, 345, 410, 465];
          'PCLOAD'.split('').forEach((c, i) => {
            const x = at.splice(Math.floor(w.rng.next() * at.length), 1)[0];
            this.zone({ x: this.bx + x - 12, y: fl - 24, w: 24, h: 24, vx: -1.5, warn: 56 + i * 30, hold: 150, frame: `letra_${c}`, drop: true, sfx: 'prensa' });
          });
        }
        if (this.t > 280) this.go('espera');
        break;
      case 'quente': // o fusor derrete por cima e por baixo, com caixote no meio
        if (this.t === 1) this.band(false, { warn: 60, hold: 18, color: 0xf08a30 });
        if (this.t === 84) this.band(true, { warn: 60, hold: 14, color: 0xf08a30 });
        if (this.t === 150) w.spawn('caixote', this.bx + 500, fl);
        if (this.t > 235) this.go('espera');
        break;
      case 'bote': {
        const k = this.t - 50;
        if (k === 0) w.sfx('rugido');
        this.reach = k < 0 ? -8 * Math.min(1, this.t / 20) : k < 16 ? (k / 16) * 130 : k < 34 ? 130 : Math.max(0, 130 - (k - 34) * 4);
        if (k > 80) { this.reach = 0; this.go(s2 && this.n % 2 ? 'caixotes' : 'espera'); }
        break;
      }
      case 'caixotes':
        if (this.t === 40 || this.t === 95 || (s2 && this.t === 140)) w.spawn('caixote', this.bx + 500, fl);
        if (this.t > 170) this.go('espera');
        break;
    }
    this.place();
  }

  /** Última forma: o piso da arena vira esteira que puxa para a boca. */
  private startBelt(w: World): void {
    const c0 = this.bx / TILE, r = this.floor / TILE;
    for (let c = c0; c < c0 + 30; c++) for (let y = 3; y < r; y++) w.grid.set(c, y, T.EMPTY);
    for (let c = c0; c < c0 + 30; c++) w.grid.set(c, r, T.BELT_L);
    w.belt = 0.85;
    w.sfx('acorda');
  }

  draw(p: Painter, w: World): void {
    if (this.form === 3) this.dark(p, 0x501008, 0.3);
    const f = this.flash > 0, fl = this.floor, hurt = this.tired;
    if (this.form === 1) {
      p.foot(hurt ? 'mae_gab1' : 'mae_gab0', this.x, this.y, false, f);
      if (this.state === 'fusor') {
        const w2 = this.x - 50 - this.bx, y = fl - (this.low ? 10 : 26);
        const k = this.t < 95 ? this.t - 60 : this.t - 150;
        if (k < 0 && this.t % 6 < 3) p.rect(this.bx, y + 3, w2, 2, 0xff4040, 0.8);
        if (k >= 0 && k < 26) { p.rect(this.bx, y, w2, 8, 0xff6030); p.rect(this.bx, y + 3, w2, 2, 0xffffff); }
      }
      if (this.state === 'letter' && this.t < 50 && this.t % 10 < 6) p.text('!', this.x - 58, fl - 30, 0xff5050);
    } else if (this.form === 2) {
      for (let i = 0; i < 4; i++) {
        const a = p.t * 0.04 + (i * Math.PI) / 2, x = this.x + Math.cos(a) * 52, y = this.y - 28 + Math.sin(a) * 20;
        p.rect(x - 6, y - 9, 12, 18, 0x181420); p.rect(x - 5, y - 8, 10, 16, CMYK[i]); p.rect(x - 5, y - 8, 10, 4, 0xd8dce8);
      }
      p.foot(hurt ? 'mae_cab1' : 'mae_cab0', this.x, this.y, false, f);
      if (this.state === 'mergulho' && this.t < 45 && this.t % 8 < 5) p.rect(this.x - 28, fl - 3, 56, 3, 0xff5050);
    } else {
      const open = this.state === 'bote' && this.t > 20;
      // Roletes que somem para trás dão a sensação de velocidade.
      if (this.state !== 'troca' || this.t > 60) for (let i = 0; i < 8; i++) p.rect(this.bx + 480 - ((p.t * 3 + i * 60) % 480), this.by + 60 + ((i * 47) % 120), 26, 1, 0xffffff, 0.25);
      p.foot(open ? 'mae_boca1' : 'mae_boca0', this.x + 14 + this.reach, this.y, false, f);
      if (this.state === 'bote' && this.t < 50 && this.t % 8 < 5) p.rect(this.bx + 100, fl - 4, 100, 4, 0xff5050, 0.7);
      if (this.state === 'caixotes' && this.t < 40 && this.t % 8 < 5) p.text('!', this.bx + 466, fl - 26, 0xff5050);
    }
    if (this.state === 'toner' && this.t < 50 && this.t % 10 < 6) p.text('TONER', this.bx + 200, this.by + 52, 0xff5050);
    if (w.state === 'boss') {
      const y = this.form === 1 ? fl - 138 : this.form === 2 ? this.y - 76 : fl - 132;
      const x = Math.max(this.bx + 76, Math.min(this.bx + 404, this.x));
      const s = CODES[this.state] ?? '';
      p.rect(x - 70, y - 7, 140, 14, 0x181420); p.rect(x - 68, y - 5, 136, 10, this.state === 'espera' ? 0x3a6a4a : 0x8a2a3a);
      p.text(s, x, y, 0xffffff);
    }
  }
}
