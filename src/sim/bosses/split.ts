import { moveX, T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const GOLPES = [
  ['gelo', 'leque', 'vento'],
  ['desce', 'congela', 'leque', 'gelo'],
  ['nevasca', 'desce', 'congela', 'estilhaco'],
];
const LOCK = 26, DROP = 62;

/** Topo da fachada. Ar-condicionado gigante: sopra, derruba gelo e, irritado, se joga em cima do Téo. */
export class Split extends Boss {
  readonly name = 'SPLIT DE 90 MIL BTUS';
  readonly quote = 'ESTÁ FRIO AÍ? O CONTROLE SUMIU EM 2014.';
  private again = false;
  /** Centro da faixa livre da nevasca. */
  private lane = 0;
  private dir = 1;
  private readonly alto: number;
  private tx: number;

  constructor(w: World, bx: number, by: number) {
    super(w, 310, bx, by, 15);
    this.alto = by + 108;
    this.x = this.px = this.tx = bx + 240;
    this.y = this.py = this.alto;
    this.boxes.push(box(92, 36));
    this.place();
  }
  private place(): void { Object.assign(this.boxes[0], { x: this.x, y: this.y }); }
  protected override onStage(w: World): void { w.say('duda', this.stage === 2 ? 'SOLTOU DO SUPORTE! OLHA A SOMBRA NO CHÃO E SAI DE BAIXO!' : 'VIROU FREEZER! NA NEVASCA, ANDA CONTRA O VENTO E FICA NO VERDE!'); }
  protected override setup(w: World): void { if (this.stage > 2) { this.tiles(w, 3, 12, 5, T.EMPTY); this.tiles(w, 22, 12, 5, T.EMPTY); } }

  protected update(w: World): void {
    const t = this.t, p = w.near(this.x);
    let tx = this.bx + 240 + Math.sin(w.tick * 0.012) * 120, ty = this.alto;
    switch (this.state) {
      case 'espera':
        this.choose(w, 48, GOLPES[this.stage - 1]);
        this.again = this.stage > 2;
        if (['vento', 'nevasca'].includes(this.state)) { this.dir = -this.dir; this.lane = p.x - this.bx; }
        break;
      case 'congela': // meia laje congela de cada vez; no ar ou do outro lado ninguém gruda
        if (t === 1 || t === 88) { const left = (p.x < this.bx + 240) === (t === 1); this.zone({ x: this.bx + (left ? 0 : 240), y: this.floor - 14, w: 240, h: 14, warn: 74, hold: 34, color: 0x80e0ff, sfx: 'tinido' }); }
        if (t > 190) this.go('espera');
        break;
      case 'estilhaco': // blocos do teto e estilhaços mirados
        tx = this.x;
        if (t === 1 || t === 70) this.cols([0, 1, 2, 3].map(i => i * 120 + (t === 1 ? 36 : 96)), 32, { warn: 56, hold: 12, color: 0x80e0ff, sfx: 'tinido' });
        if (t === 100) { for (let i = -1; i <= 1; i++) w.aimShot(i ? 'gelo' : 'rosa', this.x, this.y, 2, i * 0.4); w.sfx('ar'); }
        if (t > 150) this.go('espera');
        break;
      case 'nevasca': { // vento o tempo todo e gelo em toda parte, menos na faixa verde que passeia
        const k = t - 60;
        if (k === 0) w.sfx('rugido');
        this.lane = Math.max(50, Math.min(430, this.lane + Math.sin(t * 0.021 + this.dir) * 1.1));
        if (k > 0 && k < 210) for (const q of w.players) if (q.alive) moveX(q, this.dir * 0.6, w.grid);
        if (k >= 0 && k < 200 && k % 26 === 0) for (let x = 10 + ((k * 7) % 30); x < 480; x += 30) if (Math.abs(x - this.lane) > 42) w.foeShot('gelo', this.bx + x, this.by + 24, 0, 2.4);
        if (k > 260) this.go('espera');
        break;
      }
      case 'gelo':
        tx = this.x;
        for (const [at, off] of [[46, 0], [96, 30]]) if (t === at) { for (let x = 15 + off; x < 480; x += 60) w.foeShot('gelo', this.bx + x, this.by + 24, 0, 2.7); w.sfx('tinido'); }
        if (t > 150) this.go('espera');
        break;
      case 'leque':
        if (t === 40 || t === 80) { for (let i = -2; i <= 2; i++) w.aimShot(i === (t === 40 ? 0 : 1) ? 'rosa' : 'gelo', this.x, this.y, 2, i * 0.28); w.sfx('ar'); }
        if (t > 110) this.go('espera');
        break;
      case 'vento':
        if (t === 45) w.sfx('rugido');
        if (t > 45 && t < 200) for (const q of w.players) if (q.alive) moveX(q, this.dir * 0.8, w.grid);
        // Blocos rasteiros vêm com o vento: um pulo passa por cima.
        if (t > 60 && t < 190 && t % 52 === 0) { w.foeShot('gelo', this.bx + (this.dir > 0 ? 6 : 474), this.floor - 9, this.dir * 2.3, 0); w.sfx('ar'); }
        if (t > 215) this.go('espera');
        break;
      case 'desce':
        if (t < LOCK) this.tx = Math.max(this.bx + 50, Math.min(this.bx + 430, p.x));
        tx = this.tx;
        if (t >= DROP && t < DROP + 60) ty = this.floor;
        if (t >= DROP && t < DROP + 14) { this.y = this.alto + (this.floor - this.alto) * ((t - DROP + 1) / 14) ** 2; }
        if (t === DROP + 13) { w.sfx('prensa'); w.shake(5); for (const d of [-1, 1]) w.foeShot('onda', this.x + d * 52, this.floor - 6, d * 2, 0, 90); }
        if (t > DROP + 100) { if (this.again) { this.again = false; this.go('desce'); w.sfx('aviso'); } else this.go('espera'); }
        break;
    }
    if (this.state !== 'desce' || t < DROP) this.x += Math.max(-3.6, Math.min(3.6, tx - this.x));
    this.y += Math.max(-3, Math.min(0, ty - this.y));
    this.place();
  }

  draw(p: Painter, w: World): void {
    const t = this.t, warn = p.t % 10 < 6;
    if (this.stage > 2) this.dark(p, 0x183868, 0.3);
    // Geada no piso e carcaça abrindo: dá para ver em que fase a luta está.
    if (this.stage > 1) for (let i = 0; i < 16; i++) p.rect(this.bx + i * 30 + 4, this.floor, 22 - (i % 3) * 5, 2 + (i % 2) + this.stage, 0xc8ecff, 0.8);
    if (this.state === 'nevasca') { p.rect(this.bx + this.lane - 34, this.by + 28, 68, this.floor - this.by - 28, 0x50ff70, 0.1); p.rect(this.bx + this.lane - 34, this.floor - 2, 68, 2, 0x50ff70); }
    if (this.state === 'desce' && t < DROP && warn) { p.rect(this.tx - 46, this.floor - 2, 92, 3, 0xff5050); p.text('!', this.tx, this.floor - 14, 0xff5050); }
    p.rect(this.x - 3, this.by, 6, Math.max(0, this.y - 36 - this.by), 0x5b6070);
    p.foot('split_corpo', this.x + (this.state === 'desce' && t < DROP ? (p.t % 4 < 2 ? 1 : -1) : 0), this.y + 2, false, this.flash > 0);
    p.sprite(p.t % 6 < 3 ? 'p_fan0' : 'p_fan1', this.x + 24, this.y - 18);
    if (this.stage > 1) { p.rect(this.x - 40, this.y - 14, 34, 8, 0x181420); p.rect(this.x - 38, this.y - 12, 30, 2, 0x80e0ff); }
    if (this.stage > 2) { this.sparks(p, this.x - 10, this.y - 18, 5); p.rect(this.x + 8, this.y - 34, 30, 5, 0x181420); }
    if (this.state === 'gelo') for (const [at, off] of [[46, 0], [96, 30]]) if (t < at && t > at - 46 && warn) for (let x = 15 + off; x < 480; x += 60) p.rect(this.bx + x - 6, this.by + 22, 12, 3, 0xff5050);
    if (this.state === 'vento' || this.state === 'nevasca') {
      if (t < 45) { if (warn) for (let i = 0; i < 5; i++) p.text(this.dir > 0 ? '→' : '←', this.bx + 80 + i * 80, this.floor - 60, 0xff5050); }
      else if (t < (this.state === 'vento' ? 200 : 270)) for (let i = 0; i < 26; i++) { const a = (i * 71 + p.t * 7) % 480; p.rect(w.cam.x + (this.dir > 0 ? a : 480 - a), this.by + 40 + ((i * 47) % 190), 14, 1, 0xc8ecff, 0.7); }
    }
  }
}
