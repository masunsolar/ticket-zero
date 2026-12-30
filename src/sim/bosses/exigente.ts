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
/** Aviso do risco de caneta. */
const RISCO = 58;

/** Ultimate 2: domina a arena. Nada do que você faz está bom, e o problema se espalha. */
export class Exigente extends Cliente {
  readonly name = S.name;
  readonly quote = S.quote;
  readonly who = 'exigente';
  override readonly stages = 4;
  protected readonly plats = [[8, 5], [17, 5]] as const;
  protected readonly lines = S.lines;
  protected readonly cries = S.cries;
  override readonly ask = 'JÁ QUE ESTÁ AQUI:';
  protected readonly tasks: readonly TaskId[] = ['amostras', 'laudos', 'leitor'];
  protected readonly order = [
    ['chuva', 'carimbo', 'laudos', 'faz'],
    ['fila', 'carimbo', 'multiplica', 'faz', 'pilhas'],
    ['lupa', 'carimbo', 'chuva', 'multiplica', 'bug'],
    ['risco', 'lupa', 'fila', 'carimbo', 'faz'],
  ];
  /** Foco da lupa e riscos da caneta vermelha (topo x, chão x, idade). */
  private focus = 0;
  private lines2: { a: number; b: number; t: number }[] = [];
  private stamps: { x: number; t: number }[] = [];
  private lane = 0;
  /** Para onde a fila empurra. */
  private push = 1;
  private redone = false;

  constructor(w: World, bx: number, by: number) { super(w, 500, bx, by, 24, 56); }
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
    for (const l of this.lines2) if (++l.t >= RISCO && l.t < RISCO + 16) for (let i = 0; i <= 24; i++) w.hurtRect(l.a + ((l.b - l.a) * i) / 24 - 4, this.by + 28 + ((this.floor - this.by - 28) * i) / 24 - 8, 8, 8);
    this.lines2 = this.lines2.filter(l => l.t < RISCO + 24);
    super.update(w);
  }
  private stampY(t: number): number { return t < LOOK ? this.by + 40 : Math.min(this.floor, this.by + 40 + ((t - LOOK + 1) / FALL) * (this.floor - this.by - 40)); }
  private stamp(w: World, xs: number[]): void { w.sfx('aviso'); for (const x of xs) this.stamps.push({ x: Math.max(this.bx + 28, Math.min(this.bx + 452, x)), t: 0 }); }

  protected attack(w: World): void {
    const n = Math.min(3, this.stage), k = this.t - ARM, p = w.near(this.x), fl = this.floor;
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
      case 'lupa': { // o sol na lupa persegue pelo chão, mais lento que você: corra e pule por cima
        if (this.t === 1) { this.focus = p.x; w.sfx('carrega'); }
        if (k < 20) break;
        if (k === 20) w.sfx('laser');
        if (k > 230) { this.go('espera'); break; }
        this.focus += Math.max(-1.1, Math.min(1.1, p.x - this.focus));
        w.hurtRect(this.focus - 9, fl - 16, 18, 16);
        if (k % 6 === 0) w.burst(this.focus, fl - 4, 'faisca', 1);
        if (this.stage > 3 && (k === 60 || k === 150)) this.stamp(w, [this.bx + (p.x < this.bx + 240 ? 340 : 140)]);
        break;
      }
      case 'risco': // caneta vermelha: três riscos de cada vez, depois três nos vãos
        if (this.t === 1 || this.t === 74 || this.t === 147) {
          const lean = this.t === 74 ? -110 : 110, off = this.t === 74 ? 75 : 0;
          for (let i = 0; i < 3; i++) { const b = this.bx + 70 + off + i * 150 + w.rng.range(-14, 14); this.lines2.push({ a: b + lean, b, t: 0 }); }
          w.sfx('aviso');
        }
        if (this.t % 73 === RISCO + 1) w.sfx('laser');
        if (this.t > 235) this.go('espera');
        break;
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
  protected override clean(w: World): void { super.clean(w); this.stamps = []; this.lines2 = []; }

  protected body(p: Painter, _w: World, f: boolean): void {
    p.foot(this.state === 'espera' ? 'exigente_idle' : this.state === 'carimbo' || this.state === 'faz' ? 'exigente_aponta' : 'exigente_ergue', this.x, this.y, this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const fl = this.floor;
    for (const l of this.lines2) {
      const on = l.t >= RISCO, end = on ? 1 : l.t / RISCO, n = 40;
      if (l.t < RISCO + 16) for (let i = 0; i <= n; i++) {
        const x = l.a + ((l.b - l.a) * i) / n, y = this.by + 28 + ((fl - this.by - 28) * i) / n;
        if (on) p.rect(x - 4, y - 5, 8, 7, i % 2 ? 0xff3a50 : 0xe04848); else if (i % 2) p.rect(x - 1, y - 1, 3, 3, 0xff5050, i / n < end ? 1 : 0.4);
      }
    }
    if (this.state === 'lupa') {
      const hot = this.t >= ARM + 20;
      for (let i = 0; i < 10; i++) p.rect(this.focus - (10 - i) * 1.6, this.by + 40 + ((fl - this.by - 40) * i) / 10, (10 - i) * 3.2, (fl - this.by - 40) / 10, 0xfff27a, hot ? 0.28 : 0.12);
      p.rect(this.focus - 20, this.by + 38, 40, 4, 0x181420); p.rect(this.focus - 18, this.by + 39, 36, 2, 0xc8ecff);
      p.rect(this.focus - 9, fl - (hot ? 16 : 3), 18, hot ? 16 : 3, hot ? 0xf08a30 : 0xff5050, hot ? 0.8 : p.t % 8 < 5 ? 1 : 0.3);
    }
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
