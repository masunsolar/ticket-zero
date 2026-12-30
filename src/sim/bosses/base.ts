import { TILE } from '../const';
import { T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';

export interface HitBox {
  x: number; y: number; w: number; h: number;
  on: boolean;
  /** Tiro fere aqui? Senão, ricocheteia. */
  weak: boolean;
  /** Encostar fere o jogador? */
  touch: boolean;
}
export const box = (w: number, h: number, weak = true, touch = true): HitBox => ({ x: 0, y: 0, w, h, on: true, weak, touch });

/** Passos da transformação entre duas fases. */
export const TROCA = 130;

/** Golpe com hora marcada: a área pisca em vermelho por `warn` passos e só depois fere, por `hold` passos. */
export interface Zone {
  x: number; y: number; w: number; h: number;
  warn: number; hold: number; t: number;
  color: number;
  /** Anda enquanto fere (parede de água, fila que atropela). */
  vx: number;
  /** Desenho repetido na base da área; sem ele, um facho de luz. */
  frame?: string;
  /** O desenho despenca do teto nos últimos passos do aviso. */
  drop?: boolean;
  /** O que fazer, escrito durante o aviso. */
  tip?: string;
  sfx: string;
}

export abstract class Boss {
  abstract readonly name: string;
  /** Fala da apresentação. */
  abstract readonly quote: string;
  x = 0; y = 0; px = 0; py = 0;
  hp: number;
  maxHp: number;
  flash = 0;
  state = 'espera';
  t = 0;
  /** Fase atual, a partir de 1. */
  stage = 1;
  /** Passos que faltam da transformação. Enquanto ela dura, nada fere o chefe nem o jogador. */
  morph = 0;
  /** Passos de luta. */
  time = 0;
  readonly zones: Zone[] = [];
  private bag: string[] = [];
  private last = '';
  /** Forma atual, nos chefes que se transformam. */
  form = 1;
  /** Última luta do jogo: o golpe final passa em câmera lenta. */
  readonly finale: boolean = false;
  readonly stages: number = 3;
  /** Divisões da barra de progresso. */
  get parts(): number { return this.stages; }
  readonly boxes: HitBox[] = [];
  /** Chão da arena. */
  readonly floor: number;

  constructor(w: World, hp: number, readonly bx: number, readonly by: number, floorRow = 14) {
    this.hp = this.maxHp = Math.round(hp * w.run.diff.bossHp);
    this.floor = by + floorRow * 16;
  }

  /** Quanto da luta já foi vencido, de 0 a 1. */
  get progress(): number { return 1 - Math.max(0, this.hp) / this.maxHp; }
  /** Vida no começo e no fim da fase atual. */
  get top(): number { return this.maxHp * (1 - (this.stage - 1) / this.stages); }
  get end(): number { return this.maxHp * (1 - this.stage / this.stages); }
  /** Cura sem voltar para a fase anterior. */
  protected heal(n: number): void { this.hp = Math.min(this.top, this.hp + n); }
  go(s: string): void { this.state = s; this.t = 0; }
  /** Intervalo já ajustado pela dificuldade. */
  wait(w: World, n: number): number { return n * w.run.diff.wait; }

  tick(w: World): void {
    this.t++;
    if (this.flash > -6) this.flash--;
    this.time++;
    if (this.stage < this.stages && this.hp <= this.end) this.change(w);
    if (this.morph > 0) {
      this.changing(w, this.troca - --this.morph);
      // Quem estava encostado no chefe tem um instante para sair de perto.
      if (this.morph === 0) { this.go('espera'); for (const p of w.players) p.invuln = Math.max(p.invuln, 45); }
      return;
    }
    this.stepZones(w);
    this.update(w);
  }
  /** Fim de uma fase: o dano que sobrou se perde, a tela fica limpa e o chefe se transforma. */
  private change(w: World): void {
    this.hp = this.end;
    this.stage++;
    this.morph = this.troca;
    this.clean(w);
    this.go('troca');
    w.foeShots.clear();
    w.bugs.end(w);
    for (const e of w.enemies.items) if (e.active && e.def.debris) w.killEnemy(e);
    w.hitstop = 10;
    w.shake(7);
    w.sfx('furia');
    w.addScore(2000);
    this.onStage(w);
  }
  /** Quanto dura a transformação para a fase atual. */
  protected get troca(): number { return TROCA; }
  /** Tira da arena o que o ataque interrompido deixou. */
  protected clean(_w: World): void { this.zones.length = 0; this.bag.length = 0; }
  /** Um passo da transformação, `t` de 1 a `troca`. No meio dela a arena e o corpo mudam. */
  protected changing(w: World, t: number): void {
    if (t % 9 === 0) { const b = this.boxes[0]; w.explode(b.x + w.rng.range(-0.7, 0.7) * b.w, b.y - w.rng.next() * b.h, 26); }
    if (t === TROCA / 2) { this.setup(w); w.shake(4); w.sfx('acorda'); }
  }
  /** Deixa corpo e arena como a fase atual pede. Também roda ao recomeçar direto nela. */
  protected setup(_w: World): void { /* opcional */ }
  /** Começa na fase `n`, sem a transformação: nova tentativa e menu de debug. */
  startAt(n: number, w: World): void {
    while (this.stage < Math.min(n, this.stages)) { this.stage++; this.setup(w); }
    this.hp = this.top;
  }
  /**
   * Próximo ataque. Saco embaralhado: todos saem uma vez antes de repetir, então a ordem varia,
   * nenhum some por azar e o último de um saco não abre o seguinte.
   */
  protected pick(w: World, list: readonly string[]): string {
    if (!this.bag.length) this.bag = [...list];
    const open = this.bag.filter(a => a !== this.last || this.bag.length === 1);
    this.last = open[Math.floor(w.rng.next() * open.length)];
    this.bag.splice(this.bag.indexOf(this.last), 1);
    return this.last;
  }
  /** Descansa `pause` passos e escolhe o próximo ataque. */
  protected choose(w: World, pause: number, list: readonly string[]): void {
    if (this.t > this.wait(w, pause)) { this.go(this.pick(w, list)); w.sfx('aviso'); }
  }

  // ---------------------------------------------------------------- golpes com hora marcada

  protected zone(z: Partial<Zone> & Pick<Zone, 'x' | 'y' | 'w' | 'h'>): void {
    this.zones.push({ warn: 50, hold: 18, t: 0, color: 0xff5050, vx: 0, sfx: 'laser', ...z });
  }
  /** Colunas do teto ao chão, centradas em `xs` (contados da borda da arena). */
  protected cols(xs: readonly number[], w: number, o: Partial<Zone> = {}): void {
    for (const x of xs) this.zone({ x: this.bx + x - w / 2, y: this.by + 28, w, h: this.floor - this.by - 28, ...o });
  }
  /** Faixa na arena toda: a baixa se pula, a alta se passa deitado. */
  protected band(low: boolean, o: Partial<Zone> = {}): void {
    this.zone({ x: this.bx, w: 480, tip: low ? 'PULE' : 'DEITE', ...(low ? { y: this.floor - 12, h: 12 } : { y: this.floor - 60, h: 44 }), ...o });
  }
  /** Troca blocos da arena: coluna e linha contadas a partir do canto dela. */
  protected tiles(w: World, c: number, r: number, n: number, t: number): void {
    for (let i = 0; i < n; i++) {
      w.grid.set(this.bx / TILE + c + i, this.by / TILE + r, t);
      if (t === T.EMPTY) w.burst(this.bx + (c + i) * TILE + 8, this.by + r * TILE + 6, 'fumaca', 2, 1.5);
    }
  }
  /** Faíscas em volta do corpo: marca de que a fase mudou. */
  protected sparks(p: Painter, x: number, y: number, n: number): void {
    for (let i = 0; i < n; i++) if ((p.t + i * 9) % 26 < 14) p.sprite(p.t % 6 < 3 ? 'p_raio0' : 'p_raio1', x + Math.cos(i * 2.4 + 0.6) * 24, y + Math.sin(i * 2.4) * 20);
  }
  /** Penumbra da última fase, com a luz falhando. */
  protected dark(p: Painter, color: number, alpha: number): void { p.rect(this.bx, this.by, 480, 272, color, p.t % 190 < 6 ? alpha * 0.4 : alpha); }
  private stepZones(w: World): void {
    for (const z of this.zones) {
      z.t++;
      if (z.t === z.warn) { w.sfx(z.sfx); w.shake(2); }
      if (z.t < z.warn || z.t >= z.warn + z.hold) continue;
      z.x += z.vx;
      w.hurtRect(z.x, z.y, z.w, z.h);
    }
    for (let i = this.zones.length - 1; i >= 0; i--) if (this.zones[i].t >= this.zones[i].warn + this.zones[i].hold) this.zones.splice(i, 1);
  }
  drawZones(p: Painter): void {
    for (const z of this.zones) {
      const on = z.t >= z.warn, k = z.t / z.warn, foot = z.y + z.h, mid = z.x + z.w / 2;
      if (!on) {
        // O contorno mostra a área; a barra embaixo enche até a hora do golpe.
        p.rect(z.x, z.y, z.w, z.h, z.color, p.t % 8 < 5 ? 0.36 : 0.16);
        p.rect(mid - (z.w / 2) * k, foot - 2, z.w * k, 2, 0xff5050);
        if (z.tip && p.t % 16 < 11) p.text(z.tip, z.w > 400 ? z.x + 60 : mid, z.h > 100 ? foot - 44 : z.y - 9, 0xff5050);
        if (z.vx) p.text(z.vx > 0 ? '→' : '←', Math.max(this.bx + 12, Math.min(this.bx + 468, mid)), z.y - 9, 0xff5050);
      }
      if (z.frame) {
        const fall = on ? 0 : z.drop ? Math.min(1, (z.warn - z.t) / 7) * (foot - this.by - 40) : -1;
        const n = Math.max(1, Math.round(z.w / 60));
        if (fall >= 0) for (let i = 0; i < n; i++) p.foot(z.frame, z.x + ((i + 0.5) * z.w) / n, foot - fall);
      } else if (on) {
        p.rect(z.x, z.y, z.w, z.h, z.color, 0.85);
        const wide = z.w > z.h;
        p.rect(wide ? z.x : mid - z.w / 6, wide ? z.y + z.h / 3 : z.y, wide ? z.w : z.w / 3, wide ? z.h / 3 : z.h, 0xffffff, 0.8);
      }
    }
  }
  intro(_w: World): void { /* maioria dos chefes entra parada */ }
  protected onStage(_w: World): void { /* opcional */ }
  protected abstract update(w: World): void;
  abstract draw(p: Painter, w: World): void;
  /** Camada por cima do jogador e da água. */
  drawFront(_p: Painter, _w: World): void { /* opcional */ }

  /** Devolver false = o alvo não era o corpo do chefe (não pisca). */
  onHit(_i: number, dmg: number, _w: World): void | false { this.hp -= dmg; }

  dyingStep(w: World): void {
    this.zones.length = 0;
    if (this.flash > -6) this.flash--;
    if (w.clearT < 170 && w.clearT % 9 === 0) {
      const b = this.boxes[0];
      w.explode(b.x + (Math.random() - 0.5) * b.w * 1.4, b.y - Math.random() * b.h, 34);
      this.flash = 4;
    }
    if (w.clearT === 170) { w.explode(this.x, this.y - 30, 60); w.burst(this.x, this.y - 30, 'papel', 60, 5); w.sfx('chefe'); }
  }
}
