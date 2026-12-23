import { SUPREMOS } from '../../data/supremos';
import { moveX } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type Task, type TaskId } from './cliente';

const ARM = 40, S = SUPREMOS.exigente;
/** Carimbo gigante: aviso, queda, tempo no chão e largura que fere. */
const LOOK = 46, FALL = 7, HOLD = 16, WIDE = 56;
/** Faixa da catraca, na parede para onde a fila empurra. */
const GATE = 26;

/** Ultimate 2: domina a arena. Nada do que você faz está bom, e o problema se espalha. */
export class Exigente extends Cliente {
  readonly name = S.name;
  readonly quote = S.quote;
  readonly who = 'exigente';
  override readonly stages = 3;
  protected readonly lines = S.lines;
  protected readonly cries = S.cries;
  override readonly ask = 'JÁ QUE ESTÁ AQUI:';
  protected readonly tasks: readonly TaskId[] = ['amostras', 'laudos', 'leitor'];
  protected readonly order = [
    ['chuva', 'carimbo', 'faz', 'laudos', 'multiplica'],
    ['carimbo', 'fila', 'chuva', 'faz', 'multiplica', 'laudos'],
    ['fila', 'carimbo', 'chuva', 'bug', 'multiplica', 'faz', 'carimbo', 'laudos'],
  ];
  private stamps: { x: number; t: number }[] = [];
  private lane = 0;
  /** Para onde a fila empurra. */
  private push = 1;
  private redone = false;

  constructor(w: World, bx: number, by: number) { super(w, 140, bx, by, 24, 56); }
  protected override onStage(w: World): void { w.say(this.who, S.stages[this.stage - 2]); }

  /** "Não tá bom": a partir do 2º estágio, a primeira entrega de cada pedido volta para refazer. */
  protected override redo(w: World, k: Task): boolean {
    this.redone = !this.redone && this.stage > 1;
    if (!this.redone) return false;
    this.task = this.newTask(w, k.id);
    w.sfx('erro');
    w.float('NÃO TÁ BOM. REFAZ!', this.x, this.y - 92);
    return true;
  }

  protected override update(w: World): void {
    for (const s of this.stamps) {
      s.t++;
      if (s.t === LOOK + FALL) { w.sfx('prensa'); w.shake(4); w.dust(s.x - 20, this.floor); w.dust(s.x + 20, this.floor); }
      if (s.t >= LOOK && s.t < LOOK + FALL + HOLD) { const b = this.stampY(s.t); w.hurtRect(s.x - WIDE / 2, b - 40, WIDE, 40); }
    }
    this.stamps = this.stamps.filter(s => s.t < LOOK + FALL + HOLD + 14);
    super.update(w);
  }
  private stampY(t: number): number { return t < LOOK ? this.by + 40 : Math.min(this.floor, this.by + 40 + ((t - LOOK + 1) / FALL) * (this.floor - this.by - 40)); }
  private stamp(w: World, xs: number[]): void { w.sfx('aviso'); for (const x of xs) this.stamps.push({ x: Math.max(this.bx + 28, Math.min(this.bx + 452, x)), t: 0 }); }

  protected attack(w: World): void {
    const n = this.stage, k = this.t - ARM, p = w.near(this.x), fl = this.floor;
    switch (this.state) {
      case 'chuva': { // uma faixa livre, marcada de verde, passeia pela arena
        this.lane = this.bx + 240 + Math.sin((this.t + this.seed) * 0.0085) * 165;
        if (this.t === 1) { this.seed = Math.floor(w.rng.next() * 700); w.sfx('aviso'); }
        if (k >= 0 && k % (n > 1 ? 5 : 7) === 0 && k < 190) {
          for (let i = 0; i < 2; i++) {
            const x = this.bx + w.rng.range(8, 472);
            if (Math.abs(x - this.lane) > 40) w.foeShot(k % 35 === 0 && !i ? 'rosa' : 'guia', x, w.cam.y - 8, 0, 1.3);
          }
          if (k % 35 === 0) w.sfx('papel');
        }
        if (k > 240) this.go('espera');
        break;
      }
      case 'carimbo': { // 1: segue o jogador; 2: em pares; 3: fileira com um vão
        const every = 58;
        if (this.t % every === 1 && this.t < every * 3) {
          const turn = Math.floor(this.t / every);
          if (n === 1) this.stamp(w, [p.x]);
          else if (n === 2 || turn < 2) this.stamp(w, [p.x, p.x + (p.x < this.bx + 240 ? 130 : -130)]);
          else { const gap = Math.floor(w.rng.next() * 6); this.stamp(w, [0, 1, 2, 3, 4, 5].filter(i => i !== gap).map(i => this.bx + 40 + i * 80)); }
        }
        if (this.t > every * 3 + 30) this.go('espera');
        break;
      }
      case 'fila': { // anda contra a corrente; no ar ninguém empurra
        if (this.t === 1) { this.push = -this.side; w.sfx('senha'); }
        if (k < 0) break;
        for (const q of w.players) if (q.alive && q.grounded) moveX(q, this.push * 1.05, w.grid);
        w.hurtRect(this.push > 0 ? this.bx + 480 - GATE : this.bx, fl - 60, GATE, 60);
        if (k % 62 === 30 && k < 200) w.foeShot('etiqueta', this.bx + 240 - this.push * 250, fl - 6, this.push * 2.6, 0);
        if (k > 230) this.go('espera');
        break;
      }
      case 'multiplica':
        if (k === 0) {
          const xs = [90, 190, 290, 390].map(x => this.bx + x).filter(x => Math.abs(x - p.x) > 60 && Math.abs(x - this.x) > 50);
          for (let i = 0; i < Math.min(n, 2) && xs.length; i++) w.spawn('computador', xs.splice(Math.floor(w.rng.next() * xs.length), 1)[0], fl);
          w.sfx('erro');
        }
        if (k > 40) this.go('espera');
        break;
    }
  }
  private seed = 0;
  override dyingStep(w: World): void { this.stamps = []; super.dyingStep(w); }

  protected body(p: Painter, _w: World, f: boolean): void {
    p.foot(this.state === 'espera' ? 'exigente_idle' : this.state === 'carimbo' || this.state === 'faz' ? 'exigente_aponta' : 'exigente_ergue', this.x, this.y, this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const fl = this.floor;
    if (this.state === 'chuva') { p.rect(this.lane - 34, this.by + 40, 68, fl - this.by - 40, 0x50ff70, 0.09); p.rect(this.lane - 34, fl - 2, 68, 2, 0x50ff70); }
    for (const s of this.stamps) {
      const up = Math.max(0, s.t - LOOK - FALL - HOLD) * 14;
      if (s.t < LOOK) { const k = s.t / LOOK; p.rect(s.x - (WIDE / 2) * k, fl - 3, WIDE * k, 3, p.t % 8 < 5 ? 0xff5050 : 0x601828); }
      p.foot('l_carimbao', s.x + (s.t < LOOK && p.t % 4 < 2 ? 1 : 0), this.stampY(s.t) - up);
    }
    if (this.state !== 'fila') return;
    const gx = this.push > 0 ? this.bx + 480 - GATE / 2 : this.bx + GATE / 2;
    if (this.t >= ARM || p.t % 8 < 5) p.foot('l_catraca', gx, fl, this.push < 0);
    for (let i = 0; i < 4; i++) p.sprite('ui_seta', this.bx + 80 + ((i * 100 + this.push * p.t * 1.05) % 400 + 400) % 400, fl - 8, this.push < 0, false, 0.8);
    if (this.t >= ARM) for (let i = 0; i < 6; i++) p.foot(`pac${i % 2}_r${Math.floor(p.t / 4 + i) % 8}`, this.bx + (((i * 80 + this.push * p.t * 1.05) % 480) + 480) % 480, fl, this.push < 0, false, 0.4);
  }
}
