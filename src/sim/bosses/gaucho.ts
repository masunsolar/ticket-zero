import { SUPREMOS } from '../../data/supremos';
import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type TaskId } from './cliente';

const ARM = 40, COL = 40, GRID = 80, BEAM = 10, LOOK = 50, FIRE = 22;
const S = SUPREMOS.gaucho;

/** Ultimate 1: velocidade. Aparece onde quer, cerca a arena com laser e nunca solta o telefone. */
export class Gaucho extends Cliente {
  readonly name = S.name;
  readonly quote = S.quote;
  readonly who = 'gaucho';
  override readonly stages = 4;
  protected readonly plats = [[4, 5], [21, 5]] as const;
  protected readonly lines = S.lines;
  protected readonly cries = S.cries;
  protected readonly tasks: readonly TaskId[] = [];
  protected readonly order = [
    ['teleporte', 'ligacao', 'corre', 'sequencia'],
    ['grade', 'teleporte', 'erros', 'controles', 'corre'],
    ['boleadeira', 'grade', 'ligacao', 'sequencia', 'teleporte'],
    ['boiada', 'boleadeira', 'grade', 'sequencia', 'controles'],
  ];
  /** Boleadeiras no ar: centro, direção e giro. */
  private bolas: { x: number; dir: number; a: number }[] = [];
  /** Destino do teleporte, deslocamento da grade ou vão da sequência, conforme o ataque. */
  private mark = 0;
  private low = false;

  constructor(w: World, bx: number, by: number) { super(w, 500, bx, by, 24, 56); }
  protected override onStage(w: World): void { w.say(this.who, S.stages[this.stage - 2]); }

  protected override update(w: World): void {
    super.update(w);
    for (const b of this.bolas) {
      b.x += b.dir * 2.4 * w.run.diff.speed; b.a += 0.07;
      for (const [x, y] of this.balls(b)) w.hurtRect(x - 6, y - 6, 12, 12);
    }
    this.bolas = this.bolas.filter(b => Math.abs(b.x - this.bx - 240) < 290);
  }
  private balls(b: { x: number; a: number }): [number, number][] { return [0, Math.PI].map(q => [b.x + Math.cos(b.a + q) * 32, this.floor - 38 + Math.sin(b.a + q) * 32]); }
  protected override clean(w: World): void { super.clean(w); this.bolas = []; }
  /** Dois telefones chifrudos em disparada; entre eles dá para cair em pé. */
  private herd(d: number): void {
    for (const i of [0, 1]) this.zone({ x: this.bx + (d > 0 ? -14 : 466), y: this.floor - 20, w: 28, h: 20, vx: d * 3.6, warn: 50 + i * 40, hold: 140, frame: 'l_boi', tip: 'PULE', sfx: 'grito' });
  }

  protected attack(w: World): void {
    const n = Math.min(3, this.stage), k = this.t - ARM, p = w.near(this.x), fl = this.floor;
    this.boxes[0].touch = true;
    switch (this.state) {
      case 'teleporte': {
        const c = (this.t - 1) % 66, turn = Math.floor((this.t - 1) / 66);
        if (c === 0) { this.mark = this.away(p.x, 130); w.sfx('aviso'); }
        if (c < ARM) break;
        this.boxes[0].touch = c > ARM + 16; // chegar em cima de alguém não conta
        if (c === ARM) {
          w.burst(this.x, this.y - 28, 'faisca', 14);
          if (Math.abs(p.x - this.mark) < 60) this.mark = this.away(p.x, 130);
          this.x = this.px = this.mark;
          this.side = p.x < this.x ? 1 : -1;
          w.burst(this.x, this.y - 28, 'energia', 14);
          w.sfx('choque');
        }
        // O leque sai um instante depois de aparecer: dá tempo de ver de onde vem.
        if (c === ARM + 14) for (let i = -2; i <= 2; i++) w.aimShot(i === 0 ? 'rosa' : 'telefone', this.x - this.side * 16, fl - 38, 2.3, i * 0.3);
        if (c === 65 && turn >= n - 1) { this.toWall(); this.go('espera'); }
        break;
      }
      case 'ligacao': { // o toque vai baixo (pule) e alto (deite), sempre alternado
        const every = n > 2 ? 34 : 42;
        if (k >= 0 && k % every === 0 && k < every * (n + 2)) {
          this.low = !this.low;
          w.foeShot(this.low ? 'sinal' : k % (every * 4) === every ? 'rosa' : 'sinal', this.x - this.side * 22, fl - (this.low ? 8 : 21), -this.side * 3, 0);
          w.sfx('email');
        }
        if (k > every * (n + 2) + 10) this.go('espera');
        break;
      }
      case 'grade': {
        const c = this.t % (LOOK + FIRE + 14), turn = Math.floor(this.t / (LOOK + FIRE + 14));
        if (this.t === 1) this.mark = 20 + Math.floor(w.rng.next() * GRID);
        else if (c === 0) this.mark = 20 + ((this.mark + GRID / 2 - 20) % GRID); // a próxima grade cai no meio dos vãos
        if (c === 1) w.sfx('aviso');
        if (c === LOOK) { w.sfx('laser'); w.shake(3); }
        if (c >= LOOK && c < LOOK + FIRE) {
          for (let x = this.mark; x < 480; x += GRID) w.hurtRect(this.bx + x - BEAM / 2, this.by, BEAM, fl - this.by);
          if (n > 2) w.hurtRect(this.bx, fl - 24, 480, 8);
        }
        if (turn >= n) this.go('espera');
        break;
      }
      case 'sequencia': { // erros caem em fila, de um lado ao outro, deixando um vão de duas colunas
        const cols = 480 / COL, every = n > 1 ? 7 : 9;
        if (this.t === 1) this.mark = 2 + Math.floor(w.rng.next() * (cols - 5));
        if (this.t === 1 && this.stage > 3) this.herd(-this.side);
        if (k >= 0 && k % every === 0 && k / every < cols) {
          const i = k / every, c = this.side > 0 ? cols - 1 - i : i;
          if (c !== this.mark && c !== this.mark + 1) w.foeShot(i % 5 === 3 ? 'rosa' : 'popup', this.bx + c * COL + COL / 2, w.cam.y + 20, 0, 2.5);
          if (i % 2 === 0) w.sfx('erro');
        }
        if (k > every * cols + 30) this.go('espera');
        break;
      }
      case 'boleadeira': // três bolas não: duas, girando. Passe por baixo quando elas deitam
        if (k === 0 || k === 95) { this.bolas.push({ x: this.x - this.side * 30, dir: -this.side, a: 0 }); w.sfx('arremesso'); }
        if (k > 170) this.go('espera');
        break;
      case 'boiada':
        if (this.t === 1 || this.t === 215) this.herd(-this.side);
        if (this.t === 108) this.herd(this.side);
        if (this.t > 330) this.go('espera');
        break;
      case 'controles':
        if (k === 0) w.bugs.start(w, 'invertido');
        if (k > 40) this.go('espera');
        break;
      case 'corre': this.dash(w, 5.2 + n * 0.5); break;
    }
  }
  /** Lugar da arena a pelo menos `d` do jogador. */
  private away(px: number, d: number): number {
    const spots = [70, 150, 240, 330, 410].map(x => this.bx + x).filter(x => Math.abs(x - px) >= d && Math.abs(x - this.x) > 40);
    return spots[(this.t * 7 + Math.floor(px)) % spots.length];
  }
  /** Corrida e ligação partem da parede. */
  private toWall(): void { this.side = this.x > this.bx + 240 ? 1 : -1; this.x = this.px = this.bx + 240 + this.side * 190; }

  protected body(p: Painter, _w: World, f: boolean): void {
    const run = this.state === 'corre' && this.t >= ARM, c = (this.t - 1) % 66;
    const gone = this.state === 'teleporte' && c > ARM - 12 && c < ARM;
    p.foot(run ? `gaucho_r${Math.floor(p.t / 2) % 8}` : this.state === 'espera' ? 'gaucho_idle' : this.state === 'ligacao' ? 'gaucho_aponta' : 'gaucho_ergue', this.x, this.y, this.side > 0, f, gone ? 0.35 : 1);
    if (this.stage > 1 && p.t % 24 < 12) p.sprite('p_raio0', this.x, this.y - 86); // o discador soltando faísca
  }
  protected override fx(p: Painter): void {
    const fl = this.floor;
    for (const b of this.state === 'boleadeira' && this.t < ARM ? [{ x: this.x - this.side * 8, a: p.t * 0.2 }, ...this.bolas] : this.bolas) {
      const [q, r] = this.balls(b);
      for (let i = 1; i < 12; i++) p.rect(q[0] + ((r[0] - q[0]) * i) / 12 - 1, q[1] + ((r[1] - q[1]) * i) / 12 - 1, 3, 3, 0xc8a070);
      for (const [x, y] of [q, r]) p.sprite('e_telefone', x, y, false, false, 1, b.a);
    }
    if (this.stage > 3) for (let i = 0; i < 16; i++) p.rect(this.bx + i * 31, fl - 2 - ((i * 7 + (p.t >> 2)) % 5), 12, 4, i % 2 ? 0xf08a30 : 0xe04848, 0.5); // brasa de churrasco, só cenário
    if (this.state === 'teleporte' && (this.t - 1) % 66 < ARM) {
      if (p.t % 8 < 5) p.foot('gaucho_ergue', this.mark, fl, this.mark > this.bx + 240, true, 0.45);
      p.rect(this.mark - 14, fl - 2, 28, 2, 0xff5050);
    }
    if (this.state === 'corre' && this.t < ARM && p.t % 8 < 4) p.rect(this.bx, fl - 3, 480, 2, 0xff5050, 0.7);
    if (this.state === 'sequencia') for (let c = 0; c < 480 / COL; c++) if (c === this.mark || c === this.mark + 1) p.rect(this.bx + c * COL, fl - 2, COL, 2, 0x50ff70); else if (this.t < ARM && p.t % 8 < 5) p.rect(this.bx + c * COL + 8, this.by + 30, COL - 16, 2, 0xff5050);
    if (this.state !== 'grade') return;
    const c = this.t % (LOOK + FIRE + 14);
    const beam = (x: number, y: number, w: number, h: number): void => {
      if (c < LOOK) { if (p.t % 6 < 4) p.rect(w > h ? x : x + w / 2, w > h ? y + h / 2 : y, w > h ? w : 1, w > h ? 1 : h, 0xff5050, 0.8); } // a mira
      else if (c < LOOK + FIRE) { p.rect(x, y, w, h, 0xff3a50, 0.85); p.rect(w > h ? x : x + w / 2 - 1, w > h ? y + h / 2 - 1 : y, w > h ? w : 2, w > h ? 2 : h, 0xffffff); }
    };
    for (let x = this.mark; x < 480; x += GRID) beam(this.bx + x - BEAM / 2, this.by + 28, BEAM, fl - this.by - 28);
    if (this.stage > 2) beam(this.bx, fl - 24, 480, 8);
  }
}
