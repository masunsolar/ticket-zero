import type { BugId } from '../bugs';
import { T } from '../physics';
import type { Surface } from '../props';
import type { Painter, Who } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

/** Obstáculo criado na luta: pilha de laudos (sólida) ou janela de erro (plataforma que segura tiros). */
interface Block { kind: 'pilha' | 'janela' | null; x: number; y: number; t: number; hp: number; surface: Surface }
const BLOCKS = 6, PILE_W = 20, PILE_H = 20, WIN_W = 66, WIN_H = 40, OK_H = 14, ARM = 40, LIFE = 900;

export type TaskId = 'amostras' | 'laudos' | 'leitor';
export const TASKS: Record<TaskId, string> = {
  amostras: 'PEGUE AS AMOSTRAS NA ORDEM', laudos: 'ATIRE NOS LAUDOS PARA LIBERAR', leitor: 'FIQUE NA LUZ DO LEITOR',
};
export interface Task { id: TaskId; t: number; max: number; done: number; goal: number; spots: { x: number; y: number; ok: boolean }[] }
const ERRORS = ['ERRO 0X8007', 'ÊXITO: NÃO', 'SEM ERROS', 'NULL: NULO', 'VOLTE 2X', 'ERRO 418'];

/**
 * Base dos quatro clientes. Cuida do que eles têm em comum (laudos, pilhas, janelas de erro, bugs
 * impossíveis e o "faz pra mim?"); cada chefe só descreve os próprios ataques e a ordem deles.
 */
export abstract class Cliente extends Boss {
  abstract readonly who: Who;
  protected abstract readonly lines: readonly string[];
  /** Ataques de cada fase, sem ordem fixa. */
  protected abstract readonly order: readonly (readonly string[])[];
  protected abstract readonly tasks: readonly TaskId[];
  /** Plataformas da arena [coluna, largura]: cai uma a cada troca de fase. */
  protected abstract readonly plats: readonly (readonly [number, number])[];
  /** Penumbra da última fase. */
  protected readonly mood: number = 0x400818;
  /** Fala do balão durante o aviso de cada ataque. */
  protected abstract readonly cries: Record<string, string>;
  /** Título do minidesafio. */
  readonly ask: string = 'FAZ PRA MIM?';
  /** Lado da arena em que está: 1 = direita. */
  side = 1;
  task: Task | null = null;
  protected marks: number[] = [];
  private n = 0;
  private said = 0;
  private asked = 0;
  private bugBag: BugId[] = [];
  private readonly blocks: Block[];

  constructor(w: World, hp: number, bx: number, by: number, bodyW: number, bodyH: number) {
    super(w, hp, bx, by);
    this.x = this.px = bx + 430; this.y = this.py = this.floor;
    this.boxes.push(box(bodyW, bodyH));
    this.blocks = Array.from({ length: BLOCKS }, () => ({ kind: null, x: 0, y: 0, t: 0, hp: 0, surface: { x: 0, y: 0, w: 0, dx: 0, dy: 0, on: false } }));
    for (const b of this.blocks) {
      w.surfaces.push(b.surface);
      // O alvo (botão OK ou a pilha inteira) vem antes do corpo da janela: é ele que o tiro deve achar.
      this.boxes.push({ ...box(0, 0, true, false), on: false }, { ...box(WIN_W, WIN_H - OK_H, false, false), on: false });
    }
    this.sync();
  }
  protected override setup(w: World): void { const q = this.plats[this.stage - 2]; if (q) this.tiles(w, q[0], 11, q[1], T.EMPTY); }
  protected sync(): void { const b = this.boxes[0]; b.x = this.x; b.y = this.y; }

  // ---------------------------------------------------------------- roteiro da luta

  protected abstract attack(w: World): void;
  protected update(w: World): void {
    this.stepBlocks(w);
    if (this.task) this.stepTask(w, this.task);
    if (this.state === 'espera') {
      if (this.t === 1 && !w.radio && this.n % 3 === 0) { w.say(this.who, this.lines[this.said % this.lines.length]); this.said++; }
      // Com um bug no ar o cliente dá mais folga: um problema impossível por vez.
      if (this.t > this.wait(w, [60, 44, 34, 28][this.stage - 1] * (w.bugs.kind ? 1.6 : 1))) this.next(w);
    } else this.common(w);
    this.sync();
  }
  private next(w: World): void {
    const o = this.order[this.stage - 1];
    let s = this.pick(w, o);
    this.n++;
    // Um minidesafio e um bug por vez; `bug` e `faz` nunca são a lista inteira. Seleção ou lupa com o chão caindo, ou lupa com computador no caminho, não teriam saída; e os controles não podem desinverter no meio do 'apagar'.
    const cheio = w.enemies.items.some(e => e.active && e.kind === 'computador');
    while ((s === 'lupa' && cheio) || (s === 'faz' && this.task) || (['bug', 'selecao', 'lupa', 'apagar'].includes(s) && w.bugs.kind)) s = this.pick(w, o);
    this.go(s);
  }
  private common(w: World): void {
    const p = w.near(this.x), k = this.t - ARM;
    switch (this.state) {
      case 'laudos': // vão altos e voltam baixos
        if (k >= 0 && k % 28 === 0 && k < 28 * Math.min(3, this.stage + 1)) { w.foeShot('laudo', this.x - this.side * 18, this.floor - 40, -this.side * (4.6 - (k / 28) * 0.7), 0.12); w.sfx('papel'); }
        if (k > 28 * Math.min(4, this.stage + 2)) this.go('espera');
        break;
      case 'pilhas':
        if (this.t === 1) this.marks = [p.x, p.x - 100, p.x + 100].map(x => Math.max(this.bx + 40, Math.min(this.bx + 440, x)));
        if (k === 0) for (const x of this.marks) this.addBlock('pilha', x, 68);
        if (k > 30) this.go('espera');
        break;
      case 'erros':
        if (this.t === 1) { this.addWindows(w, Math.min(3, this.stage + 1)); w.sfx('erro'); }
        if (k > 20) this.go('espera');
        break;
      case 'bug':
        if (k === 0) {
          // Saco embaralhado: todos aparecem antes de algum repetir.
          if (!this.bugBag.length) this.bugBag = ['invertido', 'planilha', 'clones', 'gravidade', 'travado'];
          w.bugs.start(w, this.bugBag.splice(Math.floor(w.rng.next() * this.bugBag.length), 1)[0]);
        }
        if (k > 60) this.go('espera');
        break;
      case 'faz':
        if (k === 0) { this.task = this.newTask(w, this.tasks[this.asked++ % this.tasks.length]); w.sfx('email'); }
        if (k > 20) this.go('espera');
        break;
      default: this.attack(w);
    }
  }
  /** Corrida até o outro lado, com aviso. Dá para pular por cima. */
  protected dash(w: World, speed: number): void {
    if (this.t === 1) w.sfx('grito');
    if (this.t < ARM) return;
    this.x -= this.side * speed;
    if (this.t % 5 === 0) w.dust(this.x, this.y);
    const end = this.bx + 240 - this.side * 190;
    if ((this.x - end) * this.side <= 0) { this.x = end; this.side = -this.side; this.go('espera'); }
  }

  // ---------------------------------------------------------------- pilhas e janelas

  private addBlock(kind: 'pilha' | 'janela', x: number, y: number): void {
    const b = this.blocks.find(q => !q.kind);
    if (!b) return; // arena cheia: melhor faltar um obstáculo do que sobrar
    b.kind = kind; b.x = x; b.y = y; b.t = 0; b.hp = kind === 'pilha' ? 4 : 0.3; // qualquer tiro fecha a janela
  }
  protected addWindows(w: World, n: number): void {
    const cols = [90, 170, 250, 330, 400].filter(x => Math.abs(this.bx + x - this.x) > 70 && this.blocks.every(b => !b.kind || Math.abs(b.x - this.bx - x) > 60));
    for (let i = 0; i < n && cols.length; i++) this.addBlock('janela', this.bx + cols.splice(Math.floor(w.rng.next() * cols.length), 1)[0], this.floor - (w.rng.next() < 0.6 ? 14 : 60));
  }
  private stepBlocks(w: World): void {
    this.blocks.forEach((b, i) => {
      const [ok, body, s] = [this.boxes[1 + i * 2], this.boxes[2 + i * 2], b.surface];
      if (b.kind && ++b.t > LIFE) b.kind = null;
      const win = b.kind === 'janela', armed = b.kind === 'pilha' ? b.y >= this.floor : win && b.t > ARM;
      ok.on = b.kind === 'pilha' || (win && armed); body.on = win && armed; s.on = armed;
      if (!b.kind) return;
      const top = b.y - (win ? WIN_H : PILE_H), wide = win ? WIN_W : PILE_W;
      ok.x = body.x = b.x; ok.y = b.y; body.y = b.y - OK_H;
      ok.w = win ? 30 : PILE_W + 4; ok.h = win ? OK_H : PILE_H;
      s.x = b.x - wide / 2; s.w = wide; s.y = top;
      if (win) return;
      if (!armed) {
        b.y = Math.min(this.floor, b.y + 4);
        w.hurtRect(s.x, top, wide, PILE_H);
        if (b.y === this.floor) { w.dust(b.x, b.y); w.sfx('papel'); }
        return;
      }
      // Pilha é sólida: empurra quem não está em cima. Perto da borda, sempre para dentro da arena.
      for (const p of w.players) {
        const gap = wide / 2 + p.w / 2;
        if (!p.alive || p.y <= top + 5 || Math.abs(p.x - b.x) >= gap) continue;
        p.x = b.x + (p.x < b.x && b.x - gap > this.bx + 8 ? -gap : gap);
        p.vx = 0;
      }
    });
  }
  override onHit(i: number, dmg: number, w: World): void | false {
    const b = i > 0 ? this.blocks[(i - 1) >> 1] : undefined;
    if (!b) { this.hp -= dmg; return; }
    b.hp -= dmg;
    if (b.hp > 0) return false;
    if (b.kind === 'janela') { w.sfx('ok'); w.float('OK', b.x, b.y - 10); } else w.sfx('papel');
    w.burst(b.x, b.y - 14, b.kind === 'janela' ? 'pixel' : 'papel', 14);
    w.addScore(100);
    b.kind = null;
    b.surface.on = this.boxes[i].on = this.boxes[i + 1].on = false;
    return false;
  }

  // ---------------------------------------------------------------- "faz pra mim?"

  /** true = o cliente não aceitou a entrega e pediu outra. */
  protected redo(_w: World, _k: Task): boolean { return false; }
  protected newTask(w: World, id: TaskId): Task {
    const cols = [110, 175, 240, 305, 370], pick = (): number => this.bx + cols.splice(Math.floor(w.rng.next() * cols.length), 1)[0];
    const n = id === 'amostras' ? 3 : id === 'laudos' ? 4 : 1;
    return {
      id, t: 0, done: 0, goal: id === 'leitor' ? 150 : n, max: Math.round(660 * Math.max(0.85, w.run.diff.wait)),
      spots: Array.from({ length: n }, (_, i) => ({ x: pick(), y: this.floor - (id === 'laudos' ? 70 + (i % 2) * 30 : 6), ok: false })),
    };
  }
  private stepTask(w: World, k: Task): void {
    const p = w.players[0];
    if (!p.alive || w.bugs.kind) return; // o prazo não corre enquanto o próprio cliente atrapalha
    if (k.id === 'amostras') k.spots.forEach((s, i) => {
      if (s.ok || Math.abs(p.x - s.x) > 13 || Math.abs(p.y - s.y) > 20) return;
      if (i !== k.done) { if (k.t % 30 === 0) w.sfx('vazio'); return; }
      s.ok = true; k.done++; w.sfx('item');
    });
    else if (k.id === 'laudos') for (const s of k.spots) for (const b of w.shots.items) {
      if (s.ok || !b.active || Math.abs(b.x - s.x) > 13 || Math.abs(b.y - s.y) > 14) continue;
      s.ok = true; k.done++; b.active = false; w.sfx('carimbo'); w.float('LIBERADO', s.x, s.y - 10);
    }
    else {
      const s = k.spots[0];
      s.x = this.bx + 240 + Math.sin(k.t * 0.012) * 90;
      if (Math.abs(p.x - s.x) < 30) { k.done++; if (k.done % 20 === 0) w.sfx('leitor'); }
    }
    k.t++;
    if (k.done >= k.goal) {
      if (this.redo(w, k)) return;
      this.task = null;
      w.addScore(1000); w.charge(50); w.sfx('liberado');
      w.float('TAREFA FEITA! +ESPECIAL', p.x, p.y - 44);
    } else if (k.t >= k.max) {
      this.task = null;
      this.heal(this.maxHp * 0.04);
      w.sfx('erro');
      w.float('NÃO FEZ? +VIDA PRO CLIENTE', this.x, this.y - 90);
    }
  }

  protected override clean(w: World): void {
    super.clean(w);
    this.task = null;
    for (const b of this.blocks) { b.kind = null; b.surface.on = false; }
    this.stepBlocks(w); // desliga também as caixas de colisão
  }
  override dyingStep(w: World): void { this.clean(w); super.dyingStep(w); }

  // ---------------------------------------------------------------- desenho

  protected abstract body(p: Painter, w: World, flash: boolean): void;
  /** Perigos e avisos do chefe, por cima do corpo. */
  protected fx(_p: Painter, _w: World): void { /* opcional */ }
  protected warn(p: Painter, x: number, y = this.floor - 8): void { if (p.t % 10 < 6) p.text('!', x, y, 0xff5050); }

  draw(p: Painter, w: World): void {
    if (this.stage === this.stages) this.dark(p, this.mood, 0.35);
    this.body(p, w, this.flash > 0);
    if (this.stage > 1) this.sparks(p, this.x, this.y - 32, this.stage * 2 - 2);
    if (w.state !== 'boss') return;
    if (this.t < ARM + 8 && this.cries[this.state]) p.bubble(this.cries[this.state], Math.max(this.bx + 90, Math.min(this.bx + 390, this.x)), this.y - 84);
    if (this.state === 'pilhas' && this.t < ARM) for (const x of this.marks) { this.warn(p, x, 72); p.rect(x - 10, this.floor - 2, 20, 2, 0xff5050, 0.8); }
    for (const [i, b] of this.blocks.entries()) {
      if (b.kind === 'pilha') p.foot('l_pilha', b.x, b.y + 1);
      if (b.kind !== 'janela' || (b.t < ARM && b.t % 8 < 4) || (b.t > LIFE - 90 && b.t % 8 < 4)) continue;
      p.foot('l_janela', b.x, b.y + 1, false, false, b.t < ARM ? 0.5 : 1);
      if (b.t >= ARM) p.text(ERRORS[(i + Math.floor(b.x)) % ERRORS.length], b.x, b.y - 22, 0xd8dce8);
    }
    if (this.task) this.drawTask(p, this.task);
    this.fx(p, w);
  }
  private drawTask(p: Painter, k: Task): void {
    k.spots.forEach((s, i) => {
      if (s.ok) return;
      if (k.id === 'leitor') {
        p.rect(s.x - 30, 60, 60, this.floor - 60, 0xe04848, 0.14); p.rect(s.x - 30, 62 + ((p.t * 2) % (this.floor - 66)), 60, 2, 0xff5050, 0.9);
        p.sprite('l_leitor', s.x, 58);
        return;
      }
      const y = s.y + Math.sin(p.t * 0.08 + i) * 2;
      p.sprite(k.id === 'amostras' ? `l_tubo${i}` : 'l_laudo', s.x, y - (k.id === 'amostras' ? 5 : 0));
      if (k.id === 'amostras') p.text(String(i + 1), s.x, y - 24, i === k.done && p.t % 20 < 12 ? 0xfff27a : 0xd8dce8);
    });
  }
}
