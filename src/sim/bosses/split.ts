import { moveX } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const LOCK = 26, DROP = 62;

/** Topo da fachada. Ar-condicionado gigante: sopra, derruba gelo e, irritado, se joga em cima do Téo. */
export class Split extends Boss {
  readonly name = 'SPLIT DE 90 MIL BTUS';
  readonly quote = 'ESTÁ FRIO AÍ? O CONTROLE SUMIU EM 2014.';
  private turn = 0;
  private dir = 1;
  private readonly top: number;
  private tx: number;

  constructor(w: World, bx: number, by: number) {
    super(w, 90, bx, by, 15);
    this.top = by + 108;
    this.x = this.px = this.tx = bx + 240;
    this.y = this.py = this.top;
    this.boxes.push(box(92, 36));
    this.place();
  }
  private place(): void { Object.assign(this.boxes[0], { x: this.x, y: this.y }); }
  protected override onStage(w: World): void { w.say('duda', 'SOLTOU DO SUPORTE! OLHA A SOMBRA NO CHÃO E SAI DE BAIXO!'); }

  protected update(w: World): void {
    const t = this.t, p = w.near(this.x);
    let tx = this.bx + 240 + Math.sin(w.tick * 0.012) * 120, ty = this.top;
    switch (this.state) {
      case 'espera':
        if (t > this.wait(w, 48)) {
          const list = this.stage === 1 ? ['gelo', 'leque', 'vento'] : ['desce', 'gelo', 'desce', 'vento', 'leque'];
          const next = list[this.turn++ % list.length];
          this.go(next);
          if (next === 'vento') this.dir = -this.dir;
          w.sfx('aviso');
        }
        break;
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
        if (t >= DROP && t < DROP + 14) { this.y = this.top + (this.floor - this.top) * ((t - DROP + 1) / 14) ** 2; }
        if (t === DROP + 13) { w.sfx('prensa'); w.shake(5); for (const d of [-1, 1]) w.foeShot('onda', this.x + d * 52, this.floor - 6, d * 2, 0, 90); }
        if (t > DROP + 100) this.go('espera');
        break;
    }
    if (this.state !== 'desce' || t < DROP) this.x += Math.max(-3.6, Math.min(3.6, tx - this.x));
    this.y += Math.max(-3, Math.min(0, ty - this.y));
    this.place();
  }

  draw(p: Painter, w: World): void {
    const t = this.t, warn = p.t % 10 < 6;
    if (this.state === 'desce' && t < DROP && warn) { p.rect(this.tx - 46, this.floor - 2, 92, 3, 0xff5050); p.text('!', this.tx, this.floor - 14, 0xff5050); }
    p.rect(this.x - 3, this.by, 6, Math.max(0, this.y - 36 - this.by), 0x5b6070);
    p.foot('split_corpo', this.x + (this.state === 'desce' && t < DROP ? (p.t % 4 < 2 ? 1 : -1) : 0), this.y + 2, false, this.flash > 0);
    p.sprite(p.t % 6 < 3 ? 'p_fan0' : 'p_fan1', this.x + 24, this.y - 18);
    if (this.state === 'gelo') for (const [at, off] of [[46, 0], [96, 30]]) if (t < at && t > at - 46 && warn) for (let x = 15 + off; x < 480; x += 60) p.rect(this.bx + x - 6, this.by + 22, 12, 3, 0xff5050);
    if (this.state === 'vento') {
      if (t < 45) { if (warn) for (let i = 0; i < 5; i++) p.text(this.dir > 0 ? '→' : '←', this.bx + 80 + i * 80, this.floor - 60, 0xff5050); }
      else if (t < 200) for (let i = 0; i < 26; i++) { const a = (i * 71 + p.t * 7) % 480; p.rect(w.cam.x + (this.dir > 0 ? a : 480 - a), this.by + 40 + ((i * 47) % 190), 14, 1, 0xc8ecff, 0.7); }
    }
  }
}
