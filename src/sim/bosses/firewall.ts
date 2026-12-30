import { VIEW_W } from '../const';
import { BACK, FRONT } from '../frente';
import { BEAM, drawBeam, stepBeam } from '../traps';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const COL = VIEW_W / 5;
/** Colunas que pegam fogo. Sempre sobra vizinha livre: de qualquer lugar a saída fica a uma coluna. */
const FIRE = [[0, 2, 4], [1, 3], [0, 1, 3], [1, 2, 4], [0, 3, 4]];
const WARN = 58, BURN = 34;

/** Fase do túnel, vista de frente. Quatro portas atiram; com todas derrubadas, o núcleo abre por um tempo. */
export class Firewall extends Boss {
  readonly name = 'FIREWALL';
  readonly quote = 'ACESSO NEGADO. ABRA UM CHAMADO PARA ABRIR CHAMADO.';
  private readonly ports: number[] = [];
  private portFlash = [0, 0, 0, 0];
  /** Passos com o núcleo ainda aberto. */
  private open = 0;
  private turn = 0;
  private fire: number[] = [];

  constructor(w: World, bx: number, by: number) {
    super(w, 84, bx, by);
    this.x = this.px = bx + 240; this.y = this.py = BACK;
    this.boxes.push(box(42, 38, false, false));
    Object.assign(this.boxes[0], { x: this.x, y: BACK - 2 });
    for (let i = 0; i < 4; i++) {
      const b = box(22, 20, true, false);
      b.x = this.x + [-74, -40, 40, 74][i]; b.y = BACK - 38;
      this.boxes.push(b);
    }
    this.rebuild(w);
  }
  private rebuild(w: World): void {
    for (let i = 0; i < 4; i++) { this.ports[i] = Math.round((this.stage > 1 ? 6 : 5) * w.run.diff.bossHp); this.boxes[i + 1].on = true; }
    this.boxes[0].weak = false;
  }
  override onHit(i: number, dmg: number, w: World): void | false {
    if (i === 0) { this.hp -= dmg; return; }
    this.portFlash[i - 1] = 3;
    if ((this.ports[i - 1] -= dmg) > 0) return false;
    const b = this.boxes[i];
    b.on = false;
    w.explode(b.x, b.y - 10);
    w.float(`PORTA ${[80, 443, 21, 3389][i - 1]} FECHADA`, this.x, 70);
    if (this.ports.some(h => h > 0)) return false;
    this.open = 400;
    this.boxes[0].weak = true;
    w.sfx('acorda');
    return false;
  }
  protected override onStage(w: World): void { w.say('duda', 'ELE ATUALIZOU AS REGRAS. A DESCARGA AGORA VEM EM DUPLA: PULA DUAS VEZES.'); }

  private next(w: World): void {
    const list = this.stage === 1 ? ['rajada', 'colunas', 'viga'] : ['viga', 'colunas', 'colunas', 'rajada'];
    this.go(list[this.turn++ % list.length]);
    w.sfx('aviso');
    if (this.state === 'colunas') this.fire = FIRE[(this.turn * 2 + this.stage) % FIRE.length];
  }
  protected update(w: World): void {
    for (let i = 0; i < 4; i++) if (this.portFlash[i] > 0) this.portFlash[i]--;
    if (this.open > 0 && --this.open === 0) { this.rebuild(w); w.sfx('gaveta'); }
    const t = this.t;
    switch (this.state) {
      case 'espera': if (t > this.wait(w, 46)) this.next(w); break;
      case 'rajada': {
        const from = this.boxes.slice(1).filter(b => b.on);
        if (t >= 36 && t % 18 === 0 && t < 36 + 18 * (this.stage + 3)) {
          const n = (t / 18) % 5 === 4, b = from.length ? from[(t / 18) % from.length] : this.boxes[0];
          w.aimShot(n ? 'rosa' : 'choque', b.x, b.y - 10, 2);
          w.sfx('matricial');
        }
        if (t > 150) this.go('espera');
        break;
      }
      case 'colunas':
        if (t === WARN) { w.sfx('rugido'); w.shake(3); }
        if (t >= WARN && t < WARN + BURN) for (const c of this.fire) w.hurtRect(this.bx + c * COL + 6, BACK, COL - 12, FRONT - BACK);
        if (t > WARN + BURN + 14) this.go('espera');
        break;
      case 'viga':
        stepBeam(w, t);
        if (this.stage > 1) stepBeam(w, t - 60);
        if (t > BEAM + (this.stage > 1 ? 75 : 15)) this.go('espera');
        break;
    }
  }
  draw(p: Painter, w: World): void {
    p.foot('fw_parede', this.x, BACK, false, this.flash > 0);
    for (let i = 0; i < 4; i++) {
      const b = this.boxes[i + 1];
      p.foot(b.on ? (this.state === 'rajada' && p.t % 8 < 4 ? 'fw_porta1' : 'fw_porta0') : 'fw_porta2', b.x, b.y + 1, false, this.portFlash[i] > 0);
    }
    p.foot(this.open > 0 ? 'fw_nucleo1' : 'fw_nucleo0', this.x, BACK, false, this.flash > 0);
    if (this.open > 0 && this.open < 90 && p.t % 10 < 5) p.text('FECHANDO', this.x, 80, 0xff5050);
    if (this.state === 'colunas') for (const c of this.fire) {
      const x = this.bx + c * COL + 6, wd = COL - 12;
      if (this.t < WARN) { if (p.t % 10 < 6) { p.rect(x, FRONT - 2, wd, 3, 0xff5050); p.text('!', x + wd / 2, FRONT - 14, 0xff5050); } }
      else if (this.t < WARN + BURN) for (let i = 0; i < 6; i++) {
        const h = 60 + ((i * 29 + p.t * 5) % 36);
        p.rect(x + i * (wd / 6), FRONT - h, wd / 6 - 1, h, [0xf08a30, 0xe04848, 0xf0d020][(i + (p.t >> 2)) % 3], 0.85);
      }
    }
    if (this.state === 'viga') { drawBeam(p, w, this.t); if (this.stage > 1) drawBeam(p, w, this.t - 60); }
  }
}
