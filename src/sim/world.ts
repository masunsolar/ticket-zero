import { RITMO } from '../data/ritmo';
import { FEEL, TILE, VIEW_H, VIEW_W } from './const';
import { camRangeY, type Level } from './level';
import { DOOR, FRONT, scaleAt, WALL_TOP } from './frente';
import { isSolid, overlap, T } from './physics';
import { Player } from './player';
import { Pool } from './pool';
import { Sonda } from './sonda';
import { makeProp, type Prop, type Surface } from './props';
import { Rng } from './rng';
import { apagado, FOE_SHOTS, quase, type FoeShot } from './shots';
import { Bugs } from './bugs';
import { ENERGY, type BuffId } from './energy';
import { PLAYER_SHOTS, randomDrop, WEAPONS, type PlayerShot } from './weapons';
import { ENEMIES, Enemy, type EnemyKind } from './enemies';
import { makeBoss, type Boss } from './bosses';
import { noInput, type Input, type ItemId, type Painter, type RadioLine, type Run, type WeaponId, type Who } from './types';

export class Bullet {
  active = false;
  x = 0; y = 0; px = 0; py = 0; vx = 0; vy = 0; w = 0; h = 0;
  life = 0; rot = 0; owner = 0;
  kind: PlayerShot = 'grampo';
  foe: FoeShot = 'tinta';
  /** Quem este tiro já acertou (chefe = negativo): atravessar não pode ferir o mesmo alvo a cada passo. */
  readonly hit = new Set<number>();
  /** Tiro de especial: fração do dano em chefes. 0 = tiro comum. */
  special = 0;
}
/** Marca, em `Bullet.hit`, de que o tiro já tirou vida do chefe. */
const BOSS = 0;
class Item { active = false; x = 0; y = 0; px = 0; py = 0; w = 14; h = 12; vx = 0; vy = 0; grounded = false; wall = 0; id: ItemId = 'M'; life = 0 }
export type Debris = 'pixel' | 'rosa' | 'papel' | 'tinta' | 'toner' | 'faisca' | 'fumaca' | 'energia' | 'agua';
class Particle { active = false; x = 0; y = 0; px = 0; py = 0; vx = 0; vy = 0; life = 0; max = 1; size = 1; color = 0; g = 0; frame = '' }
class Float { active = false; x = 0; y = 0; life = 0; text = '' }

const COLORS: Record<Debris, number[]> = {
  pixel: [0x3a7bd5, 0xe8a878, 0x4a2c20, 0xf4f4f0, 0x3b3f63],
  rosa: [0xff70c0, 0xffc0e8, 0xffffff],
  papel: [0xf4f4f0, 0xd8dce8, 0xffffff],
  tinta: [0x18c0e0, 0xe03a9a, 0xf0d020, 0x2a1a50],
  toner: [0x2a2438, 0x4a4460, 0x181420],
  faisca: [0xfff27a, 0xffb030, 0xffffff],
  agua: [0xa8e0f0, 0x3a90d0, 0xffffff],
  energia: [0x70ff50, 0x30c040, 0xd0ffb0],
  fumaca: [0x9aa0ae, 0x5b6070, 0xd8dce8],
};

/** retry = nova tentativa na mesma luta: apresentação curta. */
export interface WorldOpts { checkpoint?: number; seed?: number; god?: boolean; retry?: boolean;
  /** Fase da luta em que o chefe começa. */
  form?: number }

export class World {
  tick = 0;
  hitstop = 0;
  god: boolean;
  state: 'play' | 'boss' | 'clear' | 'over' = 'play';
  readonly rng: Rng;
  readonly grid;
  readonly players: Player[];
  readonly shots = new Pool(96, () => new Bullet());
  readonly foeShots = new Pool(260, () => new Bullet());
  readonly enemies = new Pool(48, () => new Enemy());
  readonly items = new Pool(8, () => new Item());
  readonly particles = new Pool(420, () => new Particle());
  readonly floats = new Pool(10, () => new Float());
  readonly props: Prop[];
  readonly surfaces: Surface[];
  readonly bugs = new Bugs();
  boss: Boss | null = null;
  bossIntro = 0;
  /** Arma com que o jogador entrou na luta: volta com ela na nova tentativa. */
  armed: WeaponId = 'G';
  /** Passos desde a derrota do chefe. */
  clearT = 0;
  cam = { x: 0, y: 0, px: 0, py: 0, min: 0, max: 0 };
  belt = FEEL.belt;
  windPower = 1;
  checkpoint: number;
  /** Tempo restante em passos; -1 = fase sem prazo. */
  time = -1;
  shakeAmt = 0;
  /** Fila de chamados e serviços da fase "A Sonda Caiu". */
  readonly sonda: Sonda | null;
  /** Diferente de 0 enquanto um especial atira: vai para cada tiro criado. */
  special = 0;
  /** Luta aérea: sem chão e com asas que não acabam. */
  sky = false;
  /** Câmera lenta: passos que faltam. Quem desacelera o relógio é a cena; a simulação não muda. */
  slowT = 0;
  arena: { left: number; total: number } | null = null;
  radio: (RadioLine & { t: number }) | null = null;
  readonly sounds: string[] = [];
  private radioQ: RadioLine[] = [];
  private radioAt = 0;
  private foeDone: boolean[];
  private arenaI = 0;
  private wave = 0;
  private waveT = 0;
  private bossDrone = 0;
  /** Fase de frente: passos desde que o Téo entrou na porta do fundo; 0 = parado na sala. */
  door = 0;
  /** Trecho em que a câmera anda sozinha. */
  auto: Level['autos'][number] | null = null;

  constructor(readonly level: Level, readonly run: Run, private readonly o: WorldOpts = {}) {
    this.rng = new Rng(o.seed ?? 7);
    this.god = o.god ?? false;
    this.checkpoint = o.checkpoint ?? -1;
    this.sonda = level.data.fila ? new Sonda(this.rng) : null;
    this.grid = level.grid;
    this.props = level.props.map(makeProp);
    this.surfaces = this.props.flatMap(p => (p.surface ? [p.surface] : []));
    this.time = level.data.timeLimit ? level.data.timeLimit * 60 : -1;
    const at = this.checkpoint >= 0 ? level.checkpoints[this.checkpoint] : level.start;
    this.players = run.players.map((s, i) => {
      const p = new Player(i, s, run.diff.hits);
      p.place(at.x - i * 14, at.y);
      p.back = this.front;
      p.invuln = FEEL.invuln; // cobre o letreiro com o nome da fase, que esconde quem chega
      return p;
    });
    const up = this.vertical;
    // O que ficou para trás do checkpoint não volta a acontecer.
    const passed = (x: number, y: number): boolean => this.checkpoint >= 0 && (up ? y > at.y + 40 : x < at.x - 40);
    // Fração de inimigos da dificuldade, espalhada por igual. Drone e Kauã sempre vêm: trazem os itens.
    const rate = RITMO.inimigos[run.diff.id];
    let acc = 0;
    this.foeDone = level.foes.map(f => {
      if (f.kind !== 'drone' && f.kind !== 'kaua') { acc += Math.min(1, rate); if (acc < 0.999) return true; acc -= 1; }
      return passed(f.x, f.y) || (this.checkpoint >= 0 && Math.hypot(f.x - at.x, f.y - at.y) < 90);
    });
    while (this.radioAt < level.radio.length && this.checkpoint >= 0 && (up ? level.radio[this.radioAt].at > at.y : level.radio[this.radioAt].at < at.x)) this.radioAt++;
    while (this.arenaI < level.arenas.length && (up ? level.arenas[this.arenaI].y > at.y : level.arenas[this.arenaI].x < at.x - (this.front ? VIEW_W : 40))) this.arenaI++;
    this.cam.max = this.grid.cols * TILE - VIEW_W;
    this.cam.x = this.front ? Math.floor(at.x / VIEW_W) * VIEW_W : Math.max(0, Math.min(this.cam.max, at.x - 200));
    const [y0, y1] = camRangeY(this.grid);
    this.cam.y = Math.max(y0, Math.min(y1, at.y - 170));
    this.cam.px = this.cam.x; this.cam.py = this.cam.y;
  }

  get vertical(): boolean { return this.level.data.dir === 'up'; }
  /** Vista por trás do Téo (ver frente.ts). */
  get front(): boolean { return this.level.data.dir === 'frente'; }

  /** false = o mundo não andou (pausa de impacto ou tela "travada"); quem chamou guarda os comandos. */
  step(inputs: readonly Input[]): boolean {
    this.savePrev();
    if (this.hitstop > 0) { this.hitstop--; return false; }
    if (this.bugs.step(this)) return false;
    const inv = this.bugs.on('invertido');
    this.tick++;
    this.run.stats.steps++;
    if (this.slowT > 0) this.slowT--;
    if (this.shakeAmt > 0) this.shakeAmt = Math.max(0, this.shakeAmt - 0.35);
    for (const p of this.props) p.step(this);
    if (this.door) this.stepDoor();
    for (const p of this.players) {
      const i = this.door ? noInput() : inputs[p.index];
      p.step(this, inv ? { ...i, x: -i.x, y: -i.y } : i);
      if (p.alive) { this.clampToCamera(p); this.reveal(p); }
    }
    this.camera();
    this.script();
    for (const e of this.enemies.items) if (e.active) this.stepEnemy(e);
    this.stepBoss();
    this.stepShots();
    this.stepFoeShots();
    this.stepItems();
    this.stepParticles();
    if (this.state !== 'clear' && this.players.every(p => p.out)) this.state = 'over';
    return true;
  }

  /** Guarda a posição anterior de tudo: o desenho interpola entre ela e a atual. */
  private savePrev(): void {
    this.cam.px = this.cam.x; this.cam.py = this.cam.y;
    for (const p of this.players) { p.px = p.x; p.py = p.y; }
    if (this.boss) { this.boss.px = this.boss.x; this.boss.py = this.boss.y; }
    for (const pool of [this.shots, this.foeShots, this.enemies, this.items, this.particles])
      for (const o of pool.items) if (o.active) { o.px = o.x; o.py = o.y; }
  }

  // ---------------------------------------------------------------- serviços usados pelas entidades

  sfx(name: string): void { if (this.sounds.length < 12) this.sounds.push(name); }
  shake(n: number): void { this.shakeAmt = Math.max(this.shakeAmt, n); }
  say(who: Who, text: string): void {
    // Quem corre pela fase não fica ouvindo recado velho.
    if (this.radioQ.length > 1) this.radioQ.shift();
    this.radioQ.push({ who, text });
  }
  addTime(s: number): void { if (this.time >= 0) this.time = Math.max(60, this.time + s * 60); }

  /** Jogador vivo mais próximo, ou o último conhecido se todos estiverem caídos. */
  near(x: number): Player {
    let best = this.players[0], d = Infinity;
    for (const p of this.players) {
      const k = Math.abs(p.x - x) + (p.alive ? 0 : 1e6);
      if (k < d) { d = k; best = p; }
    }
    return best;
  }
  /** Chão firme mais próximo de x que esteja na tela: é para onde as asas levam quem parou sobre um poço. */
  safeSpot(p: Player): { x: number; y: number } {
    const g = this.grid, c0 = Math.ceil((this.cam.x + 8) / TILE), c1 = Math.floor((this.cam.x + VIEW_W - 8) / TILE) - 1;
    const floor = (c: number, r: number): boolean => isSolid(g.at(c, r)) || g.at(c, r) === T.ONEWAY;
    let best = { x: p.safeX, y: p.safeY }, d = Infinity;
    for (let c = c0; c <= c1; c++) for (let r = Math.floor(this.cam.y / TILE) + 3; r < g.rows; r++) {
      const x = c * TILE + 8, k = Math.abs(x - p.x);
      if (k >= d || !floor(c, r) || !floor(c - 1, r) || !floor(c + 1, r) || g.at(c, r - 1) !== T.EMPTY || isSolid(g.at(c, r - 2))) continue;
      d = k; best = { x, y: r * TILE };
    }
    return best;
  }
  hurtPlayer(p: Player): void { if (!this.god && this.state !== 'clear') p.touch(this); }
  hurtRect(x: number, y: number, w: number, h: number): void {
    for (const p of this.players) {
      const b = p.hurt;
      if (p.alive && b.x + b.w / 2 > x && b.x - b.w / 2 < x + w && b.y > y && b.y - b.h < y + h) this.hurtPlayer(p);
    }
  }
  windX(p: Player): number { return this.wind(p, 'fx'); }
  windY(p: Player): number { return this.wind(p, 'fy'); }
  private wind(p: Player, k: 'fx' | 'fy'): number {
    let f = 0;
    for (const pr of this.props) {
      const z = pr.wind;
      if (z && p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y - 10 < z.y + z.h) f += z[k];
    }
    return f;
  }

  playerShot(owner: number, kind: PlayerShot, x: number, y: number, vx: number, vy: number): void {
    const d = PLAYER_SHOTS[kind], b = this.shots.get();
    b.kind = kind; b.owner = owner; b.w = d.w; b.h = d.h; b.life = d.life; b.hit.clear(); b.special = this.special;
    b.x = b.px = x; b.y = b.py = y; b.vx = vx; b.vy = vy;
    b.rot = d.spin ? 0 : Math.atan2(vy, vx);
  }
  foeShot(kind: FoeShot, x: number, y: number, vx: number, vy: number, life = 300): void {
    const d = FOE_SHOTS[kind], b = this.foeShots.get();
    const k = d.g ? 1 : this.run.diff.speed; // tiros em arco são calculados para acertar o alvo; não escalar
    b.foe = kind; b.w = d.w; b.h = d.h; b.life = life;
    b.x = b.px = x; b.y = b.py = y; b.vx = vx * k; b.vy = vy * k; b.rot = 0;
    b.owner = -Math.sign(vx); // para que lado o bumerangue volta
  }
  aimShot(kind: FoeShot, x: number, y: number, speed: number, off = 0): void {
    const p = this.near(x);
    const a = Math.atan2(p.y - 14 - y, p.x - x) + off;
    this.foeShot(kind, x, y, Math.cos(a) * speed, Math.sin(a) * speed);
  }
  /** Arremesso que cai em (tx, ty) depois de `t` passos. */
  lob(kind: FoeShot, x: number, y: number, tx: number, ty: number, t: number): void {
    const g = FOE_SHOTS[kind].g;
    this.foeShot(kind, x, y, (tx - x) / t, (ty - y) / t - (g * t) / 2);
  }
  spawn(kind: EnemyKind, x: number, y: number, param = ''): Enemy {
    const e = this.enemies.get();
    e.reset(kind, x, y, param);
    if (this.near(x).x < x) e.dir = -1;
    e.def.init?.(e, this);
    return e;
  }
  dropItem(id: ItemId, x: number, y: number): void {
    const it = this.items.get();
    it.id = id; it.x = it.px = x; it.y = it.py = y; it.vx = 0.4; it.vy = -3; it.life = 720;
  }
  burst(x: number, y: number, kind: Debris, n: number, power = 2.4): void {
    for (let i = 0; i < n; i++) {
      const p = this.particles.get(), a = Math.random() * Math.PI * 2, s = Math.random() * power;
      const c = COLORS[kind];
      p.x = p.px = x; p.y = p.py = y;
      p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s - (kind === 'fumaca' ? 0.4 : 0.8);
      p.g = kind === 'papel' ? 0.04 : kind === 'fumaca' ? -0.01 : 0.13;
      p.max = p.life = 22 + Math.random() * (kind === 'papel' ? 50 : 22);
      p.size = kind === 'papel' ? 4 : kind === 'fumaca' ? 3 : 1 + Math.floor(Math.random() * 3);
      p.color = c[Math.floor(Math.random() * c.length)];
    }
  }
  dust(x: number, y: number): void { this.burst(x, y - 1, 'fumaca', 4, 0.9); }
  explode(x: number, y: number, r = 20): void {
    this.sfx('explosao');
    this.shake(r > 30 ? 4 : 2);
    this.burst(x, y, 'faisca', 8, 3);
    this.burst(x, y, 'fumaca', 8, 2);
  }
  float(text: string, x: number, y: number): void {
    const f = this.floats.get();
    f.text = text; f.x = x; f.y = y; f.life = 50;
  }
  /** Enche a barra do especial. */
  charge(n: number): void {
    const s = this.run.players[0];
    if (s.charge < 100 && (s.charge = Math.min(100, s.charge + n)) === 100) this.sfx('cheio');
  }
  addScore(n: number): void { this.run.score += Math.round((n * this.run.diff.score) / 10) * 10; }

  // ---------------------------------------------------------------- roteiro da fase

  private clampToCamera(p: Player): void {
    const c = this.cam;
    const pushed = p.x < c.x + 8;
    p.x = Math.max(c.x + 8, Math.min(c.x + VIEW_W - 8, p.x));
    // A borda empurrou para dentro de uma parede: ficou para trás.
    if (this.auto && pushed && isSolid(this.grid.atPx(p.x + 4, p.y - 6))) { this.float('FICOU PARA TRÁS!', p.x + 40, p.y - 40); p.kill(this); }
  }
  /** Parede falsa: encostar desfaz o bloco inteiro de paredes falsas ligadas. */
  private reveal(p: Player): void {
    const g = this.grid;
    for (const dx of [-7, 7]) for (const dy of [4, 20]) {
      const c = Math.floor((p.x + dx) / TILE), r = Math.floor((p.y - dy) / TILE);
      if (g.at(c, r) !== T.FAKE) continue;
      const open = [[c, r]];
      while (open.length) {
        const [a, b] = open.pop()!;
        if (g.at(a, b) !== T.FAKE) continue;
        g.set(a, b, T.EMPTY);
        this.burst(a * TILE + 8, b * TILE + 8, 'fumaca', 4, 1.5);
        open.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
      this.sfx('segredo');
    }
  }
  /** Cabo do chão agarrou o jogador. */
  snare(p: Player): void {
    if (this.god) return;
    p.snare = 80; p.vx = 0;
    this.sfx('gruda');
    this.float('PULE PARA SOLTAR!', p.x, p.y - 44);
  }
  /** Atravessa a porta do fundo e aparece na sala seguinte. */
  private stepDoor(): void {
    for (const p of this.players) p.invuln = 110; // cobre a chegada: algo pode já estar vindo do fundo
    if (++this.door <= DOOR) return;
    this.door = 0;
    const c = this.cam;
    c.x = c.px = c.x + VIEW_W;
    this.foeShots.clear();
    this.shots.clear();
    for (const p of this.players) p.place(c.x + VIEW_W / 2, FRONT);
  }
  private stepAuto(lead: Player): void {
    const c = this.cam;
    if (!this.auto) {
      const a = this.level.autos.find(z => lead.x >= z.x + 40 && lead.x < z.x + z.w - VIEW_W);
      if (!a) return;
      this.auto = a;
      c.min = c.x;
      this.sfx('alerta');
      this.float('A TELA ESTÁ ANDANDO SOZINHA!', c.x + 240, c.y + 90);
    }
    c.min += this.auto.speed;
    if (c.min >= this.auto.x + this.auto.w - VIEW_W) { this.auto = null; c.min = 0; this.sfx('liberado'); }
  }

  private camera(): void {
    const c = this.cam;
    let n = 0, sx = 0, sy = 0;
    for (const p of this.players) if (p.alive) { n++; sx += p.x; sy += p.y; }
    if (!n) return;
    sx /= n; sy /= n;
    if (this.front) return; // sala de uma tela: a câmera só muda na porta
    // Janela morta: a câmera só anda quando o jogador empurra a borda, sempre em bloco com ele.
    let tx = c.x;
    if (sx > c.x + 225) tx = sx - 225; else if (sx < c.x + 180) tx = sx - 180;
    tx = Math.max(c.min, Math.min(c.max, tx));
    let ty = c.y;
    const lo = this.vertical ? 150 : 90;
    if (sy > c.y + 215) ty = sy - 215; else if (sy < c.y + lo) ty = sy - lo;
    const [y0, y1] = camRangeY(this.grid);
    ty = Math.max(y0, Math.min(y1, ty));
    if (this.vertical && this.arena) ty = this.level.arenas[this.arenaI].y;
    if (this.vertical && this.boss) ty = this.level.boss.y; // a arena inteira, senão o chefe fica fora da tela
    c.x += Math.max(-4, Math.min(4, tx - c.x));
    c.y += Math.max(-5.5, Math.min(5.5, ty - c.y));
  }

  private script(): void {
    const lv = this.level, c = this.cam;
    let lead: Player | null = null;
    for (const p of this.players) if (p.alive && (!lead || (this.vertical ? p.y < lead.y : p.x > lead.x))) lead = p;

    if (this.radio) { if (--this.radio.t <= 0) this.radio = null; }
    else if (this.radioQ.length) {
      const l = this.radioQ.shift()!;
      this.radio = { ...l, t: 90 + l.text.length * 3 };
      this.sfx('radio');
    }
    if (this.time > 0 && this.state === 'play') {
      this.time--;
      if (this.time < 600 && this.time % 60 === 0) this.sfx('tique');
      if (this.time === 0) {
        this.time = 60 * 60;
        this.say('prazo', 'PRAZO ESTOURADO! MAIS 60 SEGUNDOS, E É O ÚLTIMO!');
        if (!this.god) for (const p of this.players) { p.invuln = 0; p.hits = 1; p.kill(this); }
      }
    }
    this.sonda?.step(this);
    if (!lead) return;
    const past = (v: number): boolean => (this.vertical ? lead.y <= v : lead.x >= v);

    while (this.radioAt < lv.radio.length && past(lv.radio[this.radioAt].at)) {
      const r = lv.radio[this.radioAt++];
      this.say(r.who, r.text);
    }
    lv.checkpoints.forEach((k, i) => {
      if (i > this.checkpoint && past(this.vertical ? k.y : k.x) && (lead.grounded || lead.airborne)) {
        this.checkpoint = i;
        this.sfx('checkpoint');
        this.float('CHAMADO SALVO', k.x, k.y - 50);
      }
    });
    lv.foes.forEach((f, i) => {
      if (this.foeDone[i] || this.state !== 'play') return;
      if (f.x > c.x - 24 && f.x < c.x + VIEW_W + 20 && f.y > c.y - 24 && f.y < c.y + VIEW_H + 40) {
        this.foeDone[i] = true;
        this.enter(f);
        // Acima de 1, parte dos corredores entra em dupla.
        if ((f.kind === 'urgente' || f.kind === 'perguntinha') && this.rng.next() < RITMO.inimigos[this.run.diff.id] - 1) this.enter({ ...f, x: f.x + 34 });
      }
    });
    this.reinforce(lead);
    this.stepAuto(lead);
    this.stepArena(lead);
    this.checkBossDoor(lead);
  }

  /** Inimigo da fase. Quem aparece já dentro da tela vem piscando e sem ferir. */
  private enter(f: { kind: EnemyKind; x: number; y: number; param: string }): Enemy {
    const c = this.cam, e = this.spawn(f.kind, f.param === 'atras' ? c.x - 12 : f.x, f.y, f.param);
    if (e.touch && ((e.x > c.x && e.x < c.x + VIEW_W) || Math.abs(e.x - this.near(e.x).x) < 60)) e.born = 45;
    return e;
  }
  /** Contra o jogador parado: de tempos em tempos um cliente apressado entra correndo pela borda. */
  private reinforce(lead: Player): void {
    const every = RITMO.reforco[this.run.diff.id];
    if (!every || this.vertical || this.front || this.arena || this.state !== 'play' || this.tick % every || lead.x < 40 * TILE || this.enemies.count() > 6) return;
    const back = this.tick % (every * 3) === 0, x = back ? this.cam.x - 12 : this.cam.x + VIEW_W + 12;
    // Só entra se houver chão embaixo dele, perto da altura do jogador.
    for (let r = Math.floor(lead.y / TILE) - 2; r < this.grid.rows; r++) {
      const t = this.grid.atPx(x, r * TILE);
      if (t === T.EMPTY || isSolid(this.grid.atPx(x, (r - 1) * TILE))) continue;
      if (x > 0 && x < this.level.boss.x) this.enter({ kind: 'urgente', x, y: r * TILE, param: '' });
      return;
    }
  }

  private stepArena(lead: Player): void {
    const a = this.level.arenas[this.arenaI];
    if (!a || this.door) return;
    if (!this.arena) {
      if (this.vertical ? !((lead.grounded || lead.airborne) && lead.y <= a.y + a.h - 2 * TILE + 1) : lead.x < a.x + 100) return;
      if (this.vertical) this.closeFloor((a.y + a.h) / TILE - 2);
      this.arena = { left: a.waves.reduce((n, w) => n + w.length, 0), total: 0 };
      this.arena.total = this.arena.left;
      // Quem ficou fora da sala não pode atirar de onde o jogador não alcança.
      for (const e of this.enemies.items) if (e.active && (this.vertical || e.x < a.x - (this.front ? 30 : 8)) && !(e.kind === 'perguntinha' && e.state === 1)) e.active = false;
      if (!this.vertical) { this.cam.min = a.x; this.cam.max = a.x + a.w - VIEW_W; }
      this.wave = 0;
      this.waveT = 40;
      this.sfx('senha');
    }
    let live = 0;
    for (const e of this.enemies.items) if (e.active && e.arena) live++;
    if (this.waveT > 0) {
      if (--this.waveT === 0) {
        for (const f of a.waves[this.wave]) {
          const e = this.enter(f);
          e.arena = true;
          live++;
        }
        this.wave++;
      }
    } else if (live === 0) {
      if (this.wave < a.waves.length) this.waveT = 50;
      else {
        this.arenaI++;
        this.arena = null;
        this.cam.min = 0;
        this.cam.max = this.grid.cols * TILE - VIEW_W;
        this.sfx('liberado');
        if (this.front) this.door = 1;
        this.float(this.front ? 'PORTA ABERTA!' : 'FILA LIBERADA!', this.cam.x + 240, this.cam.y + 90);
        return;
      }
    }
    let waiting = live;
    for (let i = this.wave; i < a.waves.length; i++) waiting += a.waves[i].length;
    this.arena.left = waiting;
  }

  /** Fecha o alçapão: a sala vira chão inteiro e ninguém cai de volta. */
  private closeFloor(r: number): void { for (let c = 0; c < this.grid.cols; c++) if (!isSolid(this.grid.at(c, r))) this.grid.set(c, r, T.SOLID); }

  private checkBossDoor(lead: Player): void {
    if (this.state !== 'play') return;
    const b = this.level.boss;
    if (this.vertical ? !((lead.grounded || lead.airborne) && lead.y <= b.y + 15 * TILE) : lead.x < b.x + 90) return;
    this.state = 'boss';
    this.bossIntro = this.o.retry ? 40 : 150;
    this.enemies.clear();
    this.foeShots.clear();
    for (const p of this.players) p.clingers = 0;
    if (this.vertical) {
      this.closeFloor((b.y + 15 * TILE) / TILE);
      for (const p of this.players) if (p.alive && p.y > b.y + 15 * TILE) p.place(lead.x, lead.y);
    } else {
      this.cam.min = b.x;
      this.cam.max = b.x;
    }
    this.checkpoint = this.level.checkpoints.length - 1;
    this.armed = this.players[0].s.weapon;
    this.boss = makeBoss(b.id, this, b.x, b.y);
    if (this.o.form) this.boss.startAt(this.o.form, this);
    this.sfx('alerta');
  }

  // ---------------------------------------------------------------- entidades

  private stepEnemy(e: Enemy): void {
    if (e.born > 0) {
      // Só vira perigo quando ninguém está em cima dele.
      if (e.born > 1 || !this.players.some(p => p.alive && overlap(p, e))) e.born--;
      return;
    }
    e.step(this);
    if (!e.active) return;
    const c = this.cam;
    if (e.x < c.x - 90 || e.x > c.x + VIEW_W + 90 || e.y > c.y + VIEW_H + 160 || e.y < c.y - 260) { e.active = false; return; }
    for (const p of this.players) {
      if (!p.alive) continue;
      // Ligado no 220: inimigo comum cai só de encostar.
      if (p.buff === 'monstro' && e.def.debris && !e.def.mini && overlap(p, e)) { this.killEnemy(e); return; }
      if (e.touch && overlap(p.hurt, e)) this.hurtPlayer(p);
    }
  }

  damage(e: Enemy, dmg: number, bx = e.x, by = e.y - e.h / 2): boolean {
    if (!e.shootable || e.born > 0) return false;
    if (e.def.onHit && !e.def.onHit(e, this)) {
      this.sfx('tinido');
      this.burst(bx, by, 'faisca', 3);
      return true;
    }
    e.hp -= dmg;
    e.flash = 4;
    this.run.stats.hits++;
    this.burst(bx, by, 'faisca', 2);
    if (e.hp <= 0) this.killEnemy(e);
    else this.sfx('acerto');
    return true;
  }
  killEnemy(e: Enemy): void {
    e.active = false;
    e.def.onDeath?.(e, this);
    this.run.stats.kills++;
    this.charge(20);
    this.addScore(e.def.score);
    if (e.def.score) this.sonda?.alivia(RITMO.atendido);
    if (e.def.score) this.float(String(e.def.score), e.x, e.y - e.h);
    const d = e.def.debris;
    if (d === 'pixel') { this.sfx('desinstala'); this.burst(e.x, e.y - e.h / 2, 'pixel', 22); }
    else { this.explode(e.x, e.y - e.h / 2); this.burst(e.x, e.y - e.h / 2, 'papel', 10, 3); this.burst(e.x, e.y - e.h / 2, 'tinta', 12, 3); }
  }

  private stepBoss(): void {
    const b = this.boss;
    if (!b) return;
    if (this.bossIntro > 0) { this.bossIntro--; b.intro(this); return; }
    if (this.state === 'clear') { this.clearT++; b.dyingStep(this); return; }
    b.tick(this);
    // Nunca deixa a luta sem alternativa: um drone de arma passa de tempos em tempos.
    if (++this.bossDrone % 1100 === 300) this.spawn('drone', this.cam.x - 10, this.cam.y + 60, randomDrop(this.rng));
    for (const box of b.boxes)
      if (box.on && box.touch && !b.morph) for (const p of this.players) if (p.alive && overlap(p.hurt, box)) this.hurtPlayer(p);
    if (b.hp <= 0) {
      this.state = 'clear';
      this.clearT = 0;
      this.hitstop = 14;
      if (b.finale) this.slowT = 60;
      this.bugs.end(this);
      this.foeShots.clear();
      for (const e of this.enemies.items) if (e.active && e.def.debris) this.killEnemy(e);
      this.addScore(5000);
      this.run.stats.kills++;
      this.sfx('chefe');
      this.shake(8);
    }
  }

  private stepShots(): void {
    const c = this.cam;
    for (const b of this.shots.items) {
      if (!b.active) continue;
      const d = PLAYER_SHOTS[b.kind];
      b.x += b.vx; b.y += b.vy;
      if (d.spin) b.rot += d.spin;
      if (this.front && b.y < WALL_TOP) { b.active = false; this.burst(b.x, b.y, 'faisca', 2, 1); if (d.blast) this.blast(b, d.blast); continue; }
      const off = b.x < c.x - 12 || b.x > c.x + VIEW_W + 12 || b.y < c.y - 12 || b.y > c.y + VIEW_H + 12;
      if (--b.life <= 0 || off) { b.active = false; if (!off && d.blast) this.blast(b, d.blast); continue; }
      if (isSolid(this.grid.atPx(b.x, b.y))) {
        b.active = false;
        this.burst(b.x - b.vx, b.y - b.vy, 'faisca', 3, 1.4);
        if (d.blast) this.blast(b, d.blast);
        continue;
      }
      this.shotVsTargets(b, d);
    }
  }

  private shotVsTargets(b: Bullet, d: (typeof PLAYER_SHOTS)[PlayerShot]): void {
    // Projéteis têm y no centro; a caixa de colisão usa y na base.
    const box = { x: b.x, y: b.y + b.h / 2, w: b.w, h: b.h };
    for (const e of this.enemies.items) {
      if (!e.active || !e.shootable || e.born > 0 || b.hit.has(e.id) || !overlap(box, e)) continue;
      this.damage(e, d.dmg, b.x, b.y);
      b.hit.add(e.id);
      if (d.pierce) continue;
      b.active = false;
      if (d.blast) this.blast(b, d.blast);
      return;
    }
    const boss = this.boss;
    if (!boss || this.bossIntro > 0 || this.state !== 'boss') return;
    for (let i = 0; i < boss.boxes.length; i++) {
      const h = boss.boxes[i];
      if (!h.on || b.hit.has(-1 - i) || (h.weak && b.hit.has(BOSS)) || !overlap(box, h)) continue;
      b.hit.add(-1 - i);
      this.hitBoss(i, d.boss, b);
      if (d.pierce && h.weak) continue;
      b.active = false;
      if (d.blast) this.blast(b, d.blast);
      return;
    }
  }

  /** Única porta de entrada do dano de tiro em chefe. */
  private hitBoss(i: number, base: number, b: Bullet): void {
    const boss = this.boss!, buff = this.players[b.owner].buff, hp = boss.hp;
    this.burst(b.x, b.y, 'faisca', 2);
    if (boss.boxes[i].weak && !boss.morph) {
      const dmg = base * (b.special || 1) * (buff ? ENERGY[buff].boss : 1);
      const hurt = boss.onHit(i, dmg, this) !== false;
      if (boss.hp < hp) b.hit.add(BOSS); // cada tiro tira vida do chefe uma vez só
      if (hurt && boss.flash <= -6) boss.flash = 3; // rajada não pode deixar o chefe branco o tempo todo
      this.run.stats.hits++;
      if (!b.special) this.charge(dmg * 0.4); // o especial não recarrega a si mesmo
      this.sfx('acerto');
    } else this.sfx('tinido');
  }

  /** Explosão do Format C: fere tudo no raio, inclusive um chefe com ponto fraco exposto. */
  private blast(b: Bullet, r: number): void {
    this.explode(b.x, b.y, r);
    for (const e of this.enemies.items)
      if (e.active && e.shootable && Math.hypot(e.x - b.x, e.y - e.h / 2 - b.y) < r + e.w / 2) this.damage(e, 2);
    const boss = this.boss;
    if (!boss || this.state !== 'boss' || this.bossIntro > 0) return;
    const box = { x: b.x, y: b.y + r / 2, w: r, h: r };
    const i = boss.boxes.findIndex(h => h.on && h.weak && overlap(box, h));
    if (i >= 0 && !b.hit.has(BOSS)) this.hitBoss(i, 2, b);
  }

  private stepFoeShots(): void {
    const c = this.cam;
    for (const b of this.foeShots.items) {
      if (!b.active) continue;
      const d = FOE_SHOTS[b.foe];
      if ('back' in d) b.vx += b.owner * d.back;
      b.vy += d.g; b.x += b.vx; b.y += b.vy; b.rot += d.r;
      if (--b.life <= 0 || b.x < c.x - 40 || b.x > c.x + VIEW_W + 40 || b.y > c.y + VIEW_H + 20 || b.y < c.y - 120) { b.active = false; continue; }
      if (b.foe !== 'celula' && b.foe !== 'onda' && b.y > c.y && isSolid(this.grid.atPx(b.x, b.y + b.h / 2))) {
        b.active = false;
        this.burst(b.x, b.y, d.splash, 5, 1.6);
        continue;
      }
      const box = { x: b.x, y: b.y + b.h / 2, w: b.w, h: b.h };
      if ('parry' in d) for (const p of this.players) {
        // Zona do parry bem maior que a do dano: quem aperta no tempo certo é recompensado, não punido por pixel.
        if (!p.alive || p.parryT <= 0 || Math.abs(b.x - p.x) > 18 || Math.abs(b.y - (p.y - 13)) > 24) continue;
        b.active = false;
        p.parry(this);
      }
      if (!b.active || ('some' in d && apagado(b.life))) continue;
      for (const p of this.players) if (p.alive && p.invuln <= 0 && overlap(box, p.hurt)) { b.active = false; this.hurtPlayer(p); }
    }
  }

  private stepItems(): void {
    for (const it of this.items.items) {
      if (!it.active) continue;
      if (--it.life <= 0) { it.active = false; continue; }
      it.grounded = false;
      it.vy = Math.min(it.vy + 0.18, 3);
      // Nasceu dentro de um bloco (drone abatido no forro): atravessa até sair, em vez de "pousar" lá dentro.
      const inside = isSolid(this.grid.atPx(it.x, it.y - 1));
      const nx = Math.max(this.cam.x + 12, Math.min(this.cam.x + VIEW_W - 12, it.x + it.vx));
      if (inside || !isSolid(this.grid.atPx(nx, it.y - 1))) it.x = nx;
      if (!inside && it.vy < 0 && isSolid(this.grid.atPx(it.x, it.y + it.vy - it.h))) it.vy = 0; // bateu no teto
      // Itens param em qualquer chão, inclusive plataformas de atravessar.
      const ny = it.y + it.vy, r = Math.floor(ny / TILE), t = this.grid.at(Math.floor(it.x / TILE), r);
      if (it.vy > 0 && !inside && (isSolid(t) || (t === T.ONEWAY && it.y <= r * TILE + 0.01))) { it.y = r * TILE; it.vy = 0; it.vx = 0; } else it.y = ny;
      // Caiu num poço: flutua para o jogador ter chance de pegar.
      const floor = this.cam.y + VIEW_H - 40;
      if (it.y > floor) { it.y = floor; it.vy = 0; it.vx = 0; }
      for (const p of this.players) {
        if (!p.alive || !overlap(p, it)) continue;
        it.active = false;
        this.pickup(p, it.id);
        break;
      }
    }
  }

  pickup(p: Player, id: ItemId): void {
    this.sfx('item');
    this.addScore(500);
    if (id === 'R') { this.reboot(); return; }
    if (id === 'F5') {
      this.sfx('f5');
      this.float('PÁGINA ATUALIZADA!', this.cam.x + 240, this.cam.y + 110);
      const c = this.cam;
      for (const e of this.enemies.items) if (e.active && e.def.debris && !e.def.mini && e.x > c.x - 12 && e.x < c.x + VIEW_W + 12) this.killEnemy(e);
      return;
    }
    const buff = BUFFS[id];
    if (buff) {
      if (id === 'C') p.s.cafe = true;
      p.drink(this, buff);
      this.float(ENERGY[buff].name, p.x, p.y - 40);
      return;
    }
    if (id === 'V') { p.s.lives++; this.sfx('vida'); this.float('CRACHÁ: +1 VIDA', p.x, p.y - 40); return; }
    p.s.weapon = id as WeaponId;
    this.float(WEAPONS[p.s.weapon].name, p.x, p.y - 40);
  }
  /** "Já tentou reiniciar?": limpa a tela e tira um pedaço do chefe. */
  reboot(): void {
    this.sfx('reboot');
    this.shake(7);
    this.float('JÁ TENTOU REINICIAR?', this.cam.x + 240, this.cam.y + 110);
    this.foeShots.clear();
    for (const e of this.enemies.items) if (e.active && e.def.debris) { if (e.def.mini) this.damage(e, 8); else this.killEnemy(e); }
    if (this.boss && this.state === 'boss' && !this.boss.morph) this.boss.hp = Math.max(1, this.boss.hp - this.boss.maxHp * 0.1);
  }

  private stepParticles(): void {
    for (const p of this.particles.items) {
      if (!p.active) continue;
      if (--p.life <= 0) { p.active = false; continue; }
      p.vy += p.g; p.vx *= 0.97; p.x += p.vx; p.y += p.vy;
    }
    for (const f of this.floats.items) if (f.active) { f.y -= 0.5; if (--f.life <= 0) f.active = false; }
  }

  /** Água por cima do jogador, só na parte visível. */
  private drawWater(p: Painter, a: Level['waters'][number]): void {
    const x0 = Math.max(a.x, Math.floor(this.cam.x / 8) * 8 - 8), x1 = Math.min(a.x + a.w, this.cam.x + VIEW_W + 8);
    if (x1 <= x0) return;
    p.rect(x0, a.y + 3, x1 - x0, a.h - 3, 0x2a7ab0, 0.6);
    for (let x = x0; x < x1; x += 8) p.rect(x, a.y + 2 + Math.round(Math.sin(p.t * 0.06 + x * 0.09)), 8, 2, 0xa8e0f0, 0.85);
  }

  liveObjects(): number {
    return this.shots.count() + this.foeShots.count() + this.enemies.count() + this.items.count() + this.particles.count();
  }

  // ---------------------------------------------------------------- desenho (uma camada por laço)

  draw(p: Painter & { at(px: number, py: number, x: number, y: number): void }): void {
    const c = this.cam;
    const vis = (x: number, y: number): boolean => x > c.x - 60 && x < c.x + VIEW_W + 60 && y > c.y - 60 && y < c.y + VIEW_H + 60;
    const still = (): void => p.at(0, 0, 0, 0);
    still();
    for (const d of this.level.decor) if (vis(d.x, d.y)) p.foot(d.frame, d.x, d.y);
    this.level.checkpoints.forEach((k, i) => { if (vis(k.x, k.y)) p.foot(i <= this.checkpoint ? 'p_check1' : 'p_check0', k.x, k.y); });
    for (const s of this.props) s.draw(p, this);
    if (this.boss) { const b = this.boss; p.at(b.px, b.py, b.x, b.y); b.draw(p, this); b.drawZones(p); }
    for (const e of this.enemies.items) if (e.active && e.kind !== 'perguntinha' && (e.born % 8 < 4)) { p.at(e.px, e.py, e.x, e.y); e.def.draw(e, p, this); }
    for (const it of this.items.items) if (it.active && (it.life > 120 || it.life % 8 < 5)) {
      p.at(it.px, it.py, it.x, it.y);
      p.foot(ITEM_FRAME[it.id], it.x, it.y);
    }
    for (const pl of this.players) { p.at(pl.px, pl.py, pl.x, pl.y); pl.draw(p, pl.x, pl.dir, this.door); }
    still();
    for (const a of this.level.waters) this.drawWater(p, a);
    this.boss?.drawFront(p, this);
    // Quem gruda no jogador é desenhado por cima dele.
    for (const e of this.enemies.items) if (e.active && e.kind === 'perguntinha') { p.at(e.px, e.py, e.x, e.y); e.def.draw(e, p, this); }
    for (const b of this.shots.items) if (b.active) { p.at(b.px, b.py, b.x, b.y); p.sprite(PLAYER_SHOTS[b.kind].frame, b.x, b.y, false, false, 1, b.rot, this.front ? scaleAt(b.y) : 1); }
    for (const b of this.foeShots.items) if (b.active) {
      const off = 'some' in FOE_SHOTS[b.foe] && apagado(b.life);
      p.at(b.px, b.py, b.x, b.y); p.sprite(FOE_SHOTS[b.foe].frame, b.x, b.y, b.vx < 0, off && quase(b.life) && b.life % 4 < 2, off ? 0.3 : 1, b.rot, this.front ? scaleAt(b.y) : 1);
    }
    for (const q of this.particles.items) if (q.active) {
      p.at(q.px, q.py, q.x, q.y);
      p.rect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size, q.color, Math.min(1, (q.life / q.max) * 2));
    }
    still();
    this.bugs.draw(p, this);
    for (const f of this.floats.items) if (f.active) p.text(f.text, f.x, f.y, 0xfff27a);
  }
}
const ITEM_FRAME: Record<ItemId, string> = { G: 'i_M', M: 'i_M', S: 'i_S', L: 'i_L', F: 'i_F', R: 'i_R', V: 'i_V', C: 'i_C', E: 'i_E', A: 'i_A', F5: 'i_F5' };
const BUFFS: Partial<Record<ItemId, BuffId>> = { C: 'cafe', E: 'monstro', A: 'asas' };

export { ENEMIES };
