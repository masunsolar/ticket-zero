import { FEEL, TILE, VIEW_H } from './const';
import { BUFF_WARN, ENERGY, HANGOVER, type BuffId } from './energy';
import { DOOR, lane, scaleAt, WALL_TOP } from './frente';
import { isSolid, moveX, moveY, T, under, type Body } from './physics';
import type { Input, Painter, Run } from './types';
import { WEAPONS, type Shot, type Weapon } from './weapons';
import type { World } from './world';
import type { Surface } from './props';

const D = Math.SQRT1_2;
/** Ponta da arma e direção por mira: índice = y da mira (cima, frente, baixo) e se há x. */
export const AIMS = {
  f: { mx: 17, my: -17, dx: 1, dy: 0 },
  u: { mx: 3, my: -40, dx: 0, dy: -1 },
  du: { mx: 14, my: -30, dx: D, dy: -D },
  dd: { mx: 14, my: -7, dx: D, dy: D },
  d: { mx: 3, my: -2, dx: 0, dy: 1 },
  p: { mx: 21, my: -7, dx: 1, dy: 0 },
} as const;
export type AimId = keyof typeof AIMS;
export const LEGS = ['stand', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'jump'] as const;
export type LegId = (typeof LEGS)[number];

// Nomes prontos para não montar strings a cada frame.
const FRAMES = {} as Record<AimId, Record<LegId, string>>;
for (const a of Object.keys(AIMS) as AimId[]) {
  FRAMES[a] = {} as Record<LegId, string>;
  for (const l of LEGS) FRAMES[a][l] = `teo_${a}_${l}`;
}
/** De cabeça para baixo, a pose de mirar para cima é a de mirar para baixo virada. */
const UPSIDE: Record<AimId, AimId> = { f: 'f', u: 'd', du: 'dd', dd: 'du', d: 'u', p: 'p' };
/** Altura do ombro: centro da mira pelo mouse. */
const SHOULDER = 17;

export class Player implements Body {
  x = 0; y = 0; px = 0; py = 0; vx = 0; vy = 0;
  w = 10; h = 26;
  grounded = false; wall = 0;
  dir = 1;
  aim: AimId = 'f';
  prone = false;
  dead = 0;
  /** Sem vidas: não volta até usar um continue. */
  out = false;
  invuln = 0;
  hits = 1;
  /** Quantos clientes "só uma perguntinha" estão pendurados. */
  clingers = 0;
  safeX = 0; safeY = 0;
  ride: Surface | null = null;
  readonly hurt = { x: 0, y: 0, w: 8, h: 20 };
  /** Energético ativo e passos que faltam. Ficam no jogador: morrer limpa e fase nova já nasce sem nada. */
  buff: BuffId | null = null;
  buffT = 0;
  /** Ressaca do Monstrão, em passos. */
  hang = 0;
  /** As asas acabaram: desce planando até tocar o chão. */
  glide = false;
  /** Gravidade ao contrário (bug dos clientes): anda no teto. Relido do mundo a cada passo. */
  flipped = false;
  /** Passos restantes do deslize. Enquanto dura, o corpo é baixo o bastante para um vão de um bloco. */
  slide = 0;
  /** Preso por um cabo: não anda nem pula. Apertar pulo solta mais rápido. */
  snare = 0;
  /** Janela do parry: pulo apertado no ar há pouco. */
  parryT = 0;
  /** Fase de frente: visto de costas, atira para dentro da tela. */
  back = false;
  /** Com água pela cintura: anda devagar; deitado, mergulha e nada acerta. */
  wet = false;
  private slideDir = 1;
  private slideWait = 0;
  private lowRoof = false;
  private carry: { x: number; y: number } | null = null;
  private coyote = 0;
  private jumpBuf = 0;
  private jumping = false;
  private dropT = 0;
  private cool = 0;
  private walk = 0;
  private special: Weapon['special'] | null = null;
  private specialT = 0;
  /** Direção do ombro até o cursor. */
  private mdx = 1;
  private mdy = 0;

  constructor(readonly index: number, readonly s: Run['players'][number], private maxHits: number) {
    this.hits = maxHits;
  }

  /** No ar por causa das asas: checkpoints e portas valem do mesmo jeito. */
  get airborne(): boolean { return this.buff === 'asas' || this.glide; }
  get alive(): boolean { return !this.dead && !this.out; }

  place(x: number, y: number): void {
    this.x = this.px = this.safeX = x;
    this.y = this.py = this.safeY = y;
    this.vx = this.vy = 0;
  }

  step(w: World, i: Input): void {
    if (this.out) return;
    if (this.dead) { this.stepDead(w); return; }
    if (this.invuln > 0) this.invuln--;

    if (this.carry) { this.stepCarry(w, this.carry); return; }
    this.stepBuff(w);

    const flying = this.buff === 'asas';
    this.flipped = w.bugs.on('gravidade') && !flying;
    if (this.parryT > 0) this.parryT--;
    if (i.jumpPressed && !this.grounded && (flying || this.coyote <= 0)) this.parryT = FEEL.parry;
    if (this.snare > 0) {
      this.snare -= i.jumpPressed ? 15 : 1;
      i = { ...i, x: 0, jump: false, jumpPressed: false };
    }
    const lock = i.lock && (this.grounded || flying);
    this.stepSlide(w, flying);
    this.prone = this.slide > 0 || (this.grounded && i.y > 0 && i.x === 0 && !lock && !this.flipped);
    if (i.mouse) {
      const dx = i.mx + w.cam.x - this.x, dy = i.my + w.cam.y - this.shoulder, d = Math.hypot(dx, dy) || 1;
      this.mdx = dx / d; this.mdy = dy / d;
      this.dir = dx < 0 ? -1 : 1;
    } else if (i.x !== 0 && !this.slide) this.dir = i.x;

    this.wet = w.grid.atPx(this.x, this.y - 6) === T.WATER;
    const slow = this.clingers > 0 ? 0.45 : 1;
    const boost = this.buff ? ENERGY[this.buff].run : this.hang > 0 ? HANGOVER.run : 1;
    const want = lock || this.prone ? 0 : i.x * FEEL.run * slow * boost * (this.wet ? 0.62 : 1);
    const acc = this.grounded ? FEEL.accel : FEEL.airAccel;
    this.vx += Math.max(-acc, Math.min(acc, want - this.vx));
    if (this.slide > 0) this.vx = this.slideDir * FEEL.slide;

    if (flying) { this.h = 14; this.fly(w, i, lock, slow); } // voa deitado: cabe nos vãos do deslize
    else this.jumpAndFall(w, i, slow);
    this.aim = this.pickAim(i, lock);
    this.setHurt();
    this.stepSpecial(w, i);
    if (!this.special && !this.dived) this.shoot(w, i);
    this.walk = this.grounded && Math.abs(this.vx) > 0.3 ? this.walk + Math.abs(this.vx) * 0.13 : 0;
  }

  private jumpAndFall(w: World, i: Input, slow: number): void {
    const up = this.flipped ? 1 : -1; // para onde o pulo empurra
    this.jumpBuf = i.jumpPressed ? FEEL.buffer : this.jumpBuf - 1;
    this.coyote = this.grounded ? FEEL.coyote : this.coyote - 1;
    if (this.dropT > 0) this.dropT--;
    if (this.jumpBuf > 0 && this.coyote > 0) {
      if (this.slide > 0 && this.under(w)) return this.physics(w); // teto baixo: não há para onde pular
      const canDrop = this.grounded && !this.flipped && i.y > 0 && (this.ride !== null || under(this, w.grid) === T.ONEWAY);
      this.jumpBuf = this.coyote = 0;
      this.ride = null;
      if (canDrop) {
        this.dropT = 10;
        this.vy = 1;
      } else if (this.grounded && !this.flipped && i.y > 0 && slow === 1) {
        if (this.slideWait <= 0 && this.slide <= 0) this.startSlide(w, i.x || this.dir);
      } else {
        this.endSlide();
        this.vy = up * FEEL.jump * (slow < 1 ? 0.85 : 1);
        this.jumping = true;
        w.sfx('pulo');
        w.dust(this.x, this.y);
      }
    }
    if (this.jumping && !i.jump && this.vy * up > FEEL.jumpCut) this.vy = up * FEEL.jumpCut;
    if (this.vy * up <= 0) this.jumping = false;

    if (this.flipped) this.physicsUp(w);
    else this.physics(w);
  }

  // ---------------------------------------------------------------- deslize e parry

  private startSlide(w: World, dir: number): void {
    this.slide = FEEL.slideSteps;
    this.slideDir = this.dir = dir;
    this.h = 14;
    w.sfx('desliza');
  }
  private endSlide(): void { if (this.slide > 0) this.slideWait = FEEL.slideWait; this.slide = 0; this.h = 26; }
  /** Há teto baixo demais para ficar em pé? */
  private under(w: World): boolean {
    for (const dx of [-4.9, 4.9]) for (const dy of [17, 25]) if (isSolid(w.grid.atPx(this.x + dx, this.y - dy))) return true;
    return false;
  }
  private stepSlide(w: World, flying: boolean): void {
    if (this.slideWait > 0) this.slideWait--;
    if (this.slide <= 0) return;
    const low = this.under(w);
    if (this.wall && low) this.slideDir = this.dir = -this.slideDir; // beco baixo: volta em vez de travar
    if (this.slide % 5 === 0) w.dust(this.x - this.slideDir * 8, this.y);
    // Embaixo de um teto baixo o deslize não acaba: o Téo nunca fica preso dentro do vão.
    if (low) this.slide = Math.max(this.slide - 1, 1);
    else if (--this.slide <= 0 || this.wall || !this.grounded || flying) this.endSlide();
  }
  /** Rebateu um tiro rosa: impulso, um instante a salvo e carga para o especial. */
  parry(w: World): void {
    this.parryT = 5; // dá para emendar em outro rosa logo ao lado
    this.jumping = false;
    if (this.buff !== 'asas') this.vy = this.flipped ? FEEL.parryJump : -FEEL.parryJump;
    this.invuln = Math.max(this.invuln, 14);
    w.hitstop = 4;
    w.charge(25);
    w.addScore(200);
    w.sfx('parry');
    w.burst(this.x, this.y - 14, 'rosa', 14, 3);
    w.float('REBATIDO!', this.x, this.y - 40);
  }

  // ---------------------------------------------------------------- energéticos

  /** Bebe um energético: o novo sempre substitui o anterior, inclusive a ressaca. */
  drink(w: World, id: BuffId): void {
    if (w.sky && id !== 'asas') return; // sem chão, trocar as asas seria uma armadilha
    if (this.buff === 'asas' && id !== 'asas') this.land(w);
    this.buff = id;
    this.buffT = ENERGY[id].steps;
    this.hang = 0;
    w.sfx(ENERGY[id].sfx);
  }
  /** Fim do voo. Dentro de um vão baixo, sai deslizando em vez de ficar entalado. */
  private land(w: World): void {
    this.glide = true;
    if (this.under(w)) { this.slide = 1; this.slideDir = this.dir; } else this.h = 26;
  }
  private stepBuff(w: World): void {
    if (w.sky) { this.buff = 'asas'; this.buffT = ENERGY.asas.steps; this.hang = 0; this.glide = false; return; }
    if (this.hang > 0) this.hang--;
    if (!this.buff || w.bossIntro > 0) return; // a apresentação do chefe não gasta a lata
    if (this.buff === 'monstro' && this.buffT % 2 === 0 && Math.abs(this.vx) + Math.abs(this.vy) > 0.5) w.burst(this.x - this.dir * 5, this.y - 10, 'energia', 1, 0.8);
    this.buffT--;
    if (this.buffT === BUFF_WARN && this.buff === 'monstro') w.float('RESSACA CHEGANDO', this.x, this.y - 40);
    if (this.buffT > 0) { if (this.buffT <= BUFF_WARN && this.buffT % 30 === 0) w.sfx('tique'); return; }
    if (this.buff === 'monstro') this.hang = HANGOVER.steps;
    if (this.buff === 'asas') this.land(w);
    this.buff = null;
    w.sfx('acaba');
  }
  /** Voo livre: sem gravidade, preso à tela e aos blocos. Plataformas de atravessar não seguram. */
  private fly(w: World, i: Input, lock: boolean, slow: number): void {
    const want = lock ? 0 : (i.jump ? -1 : i.y) * FEEL.run * ENERGY.asas.run * slow;
    this.vy += Math.max(-FEEL.accel, Math.min(FEEL.accel, want - this.vy));
    this.ride = null;
    this.jumping = false;
    this.jumpBuf = this.coyote = 0;
    this.wall = 0;
    moveX(this, this.vx, w.grid);
    if (this.wall) this.vx = 0;
    moveY(this, this.vy, w.grid, true);
    this.grounded = false;
    this.lowRoof = this.under(w);
    this.y = Math.max(w.cam.y + (w.front ? 140 : w.sky ? 56 : 20) + this.h, Math.min(w.cam.y + VIEW_H - (w.sky ? 34 : 8), this.y)); // na luta aérea, o rádio e a barra do chefe ocupam as bordas
  }
  /** As asas acabaram em cima de um poço: elas ainda levam o Téo até o chão mais próximo. */
  private stepCarry(w: World, to: { x: number; y: number }): void {
    const dx = to.x - this.x, dy = to.y - this.y, d = Math.hypot(dx, dy);
    this.invuln = 60;
    if (d > 5) { this.x += (dx / d) * 5; this.y += (dy / d) * 5; this.setHurt(); return; }
    this.place(to.x, to.y);
    this.grounded = true;
    this.glide = false;
    this.carry = null;
    w.dust(this.x, this.y);
  }

  /** Movimento e colisão. Separado do resto para a busca de caminhos dos testes usar a mesma física. */
  private physics(w: World): void {
    const wasGrounded = this.grounded;
    const fall = this.vy;
    if (this.ride) {
      moveX(this, this.ride.dx, w.grid);
      this.y += this.ride.dy;
    }
    if (this.grounded) {
      const t = under(this, w.grid);
      if (t === T.BELT_R) moveX(this, w.belt, w.grid);
      else if (t === T.BELT_L) moveX(this, -w.belt, w.grid);
    }
    this.wall = 0;
    this.grounded = false;
    this.vx += w.windX(this);
    moveX(this, this.vx, w.grid);
    if (this.wall) this.vx = 0;

    const lift = w.windY(this);
    this.vy = Math.min(this.vy + FEEL.gravity + lift, this.glide ? 0.9 : FEEL.maxFall);
    if (lift < 0) this.vy = Math.max(this.vy, -3.2);
    const feet = this.y;
    moveY(this, this.vy, w.grid, this.dropT > 0);
    this.landOnSurface(w, feet);
    if (this.grounded && !wasGrounded && fall > 3) { w.dust(this.x, this.y); w.sfx('passo'); }

    // Só é "chão seguro" (onde renasce) o bloco fixo com apoio dos dois lados.
    if (this.grounded && !this.ride) {
      const r = Math.floor((this.y + 1) / TILE);
      const l = w.grid.at(Math.floor((this.x - 8) / TILE), r), rr = w.grid.at(Math.floor((this.x + 8) / TILE), r);
      if ((isSolid(l) || l === T.ONEWAY) && (isSolid(rr) || rr === T.ONEWAY)) { this.safeX = this.x; this.safeY = this.y; }
    }
    if (this.glide) {
      if (this.grounded) { this.glide = false; this.invuln = Math.max(this.invuln, 30); }
      else if (this.y > w.grid.rows * TILE - 4) this.carry = w.safeSpot(this);
      return;
    }
    if (w.grid.atPx(this.x, this.y - 2) === T.SPIKE) w.hurtPlayer(this);
    if (this.y > w.grid.rows * TILE + 30) this.kill(w);
  }

  /** Versão de cabeça para baixo: cai para cima e só o teto serve de chão. */
  private physicsUp(w: World): void {
    this.ride = null;
    this.wall = 0;
    moveX(this, this.vx, w.grid);
    if (this.wall) this.vx = 0;
    this.vy = Math.max(this.vy - FEEL.gravity, -FEEL.maxFall);
    const rising = this.vy < 0;
    moveY(this, this.vy, w.grid, true);
    this.grounded = rising && this.vy === 0;
    if (this.grounded) this.glide = false;
  }

  private landOnSurface(w: World, feet: number): void {
    const was = this.ride;
    this.ride = null;
    if (this.vy < 0 || this.dropT > 0) return;
    for (const s of w.surfaces) {
      if (!s.on || this.x + 5 < s.x || this.x - 5 > s.x + s.w) continue;
      // Compara com a posição anterior da plataforma: vale também quando ela sobe ao encontro do pé.
      if (feet <= s.y - s.dy + 2 + (was === s ? 3 : 0) && this.y >= s.y - 1) {
        this.y = s.y; this.vy = 0; this.grounded = true; this.ride = s;
        return;
      }
    }
  }

  private pickAim(i: Input, lock: boolean): AimId {
    if (this.prone) return 'p';
    // O tiro sai livre para o cursor; o desenho usa a mais próxima das 8 poses.
    if (i.mouse) return (['u', 'du', 'f', 'dd', 'd'] as const)[Math.round(Math.atan2(this.mdy, Math.abs(this.mdx)) / (Math.PI / 4)) + 2];
    if (i.y < 0) return i.x !== 0 ? 'du' : 'u';
    if (i.y > 0) return i.x !== 0 ? 'dd' : this.grounded && !lock && !this.flipped ? 'f' : 'd';
    return 'f';
  }

  private setHurt(): void {
    const h = this.hurt;
    h.x = this.x + (this.prone ? this.dir * 2 : 0);
    h.y = this.y - (this.prone ? 0 : 2);
    h.w = this.prone ? 20 : 8;
    h.h = this.prone ? 8 : 20;
    if (this.dived) h.y = -9999; // debaixo d'água nada alcança; a água eletrificada olha `wet`
  }
  get dived(): boolean { return this.wet && this.prone && !this.slide; }

  private get shoulder(): number { return this.flipped ? this.y - this.h + SHOULDER : this.y - SHOULDER; }
  private muzzle(i: Input): Shot {
    if (i.mouse && !this.prone) return { x: this.x + this.mdx * 17, y: this.shoulder + this.mdy * 17, dx: this.mdx, dy: this.mdy };
    if (this.back) {
      // Mira na própria faixa: o tiro fecha para o centro junto com o corredor.
      const y = this.y - (this.prone ? 10 : 34), dx = lane(this.x, 0) - this.x, dy = WALL_TOP - y, d = Math.hypot(dx, dy);
      return { x: this.x, y, dx: dx / d, dy: dy / d };
    }
    const a = AIMS[this.aim];
    if (this.flipped) return { x: this.x + a.mx * this.dir, y: this.y - this.h - AIMS[UPSIDE[this.aim]].my, dx: a.dx * this.dir, dy: a.dy };
    return { x: this.x + a.mx * this.dir, y: this.y + a.my, dx: a.dx * this.dir, dy: a.dy };
  }

  private stepSpecial(w: World, i: Input): void {
    if (i.specialPressed && !this.special) {
      if (this.s.charge < 100) w.sfx('vazio');
      else {
        this.s.charge = 0;
        this.special = WEAPONS[this.s.weapon].special;
        this.specialT = 0;
        this.invuln = Math.max(this.invuln, 45); // saída de emergência: também salva quem está cercado
        w.sfx('especial');
        w.shake(4);
        w.float(this.special.name, this.x, this.y - 44);
      }
    }
    if (!this.special) return;
    w.special = this.special.boss ?? 1;
    this.special.tick(w, this.index, this.muzzle(i), this.specialT);
    w.special = 0;
    if (++this.specialT >= this.special.steps) this.special = null;
  }

  private shoot(w: World, i: Input): void {
    if (this.cool > 0) this.cool--;
    // Apertar repetidamente dispara um pouco antes do intervalo automático.
    if (!i.fire && !i.firePressed) return;
    if (this.cool > (i.firePressed ? 4 : 0)) return;
    const g = WEAPONS[this.s.weapon];
    this.cool = Math.ceil(g.rate * (this.buff ? ENERGY[this.buff].rate : 1));
    g.fire(w, this.index, this.muzzle(i));
    w.run.stats.shots++;
    w.sfx(g.sfx);
  }

  /** Um toque inimigo. Só o Estagiário aguenta mais de um. */
  touch(w: World): void {
    if (!this.alive || this.invuln > 0) return;
    if (this.s.cafe) {
      this.s.cafe = false;
      this.invuln = 90;
      w.sfx('dano');
      w.shake(3);
      w.float('CAFÉ DERRAMADO!', this.x, this.y - 40);
      return;
    }
    if (--this.hits > 0) {
      this.invuln = 90;
      w.sfx('dano');
      w.shake(3);
      return;
    }
    this.kill(w);
  }

  kill(w: World): void {
    if (!this.alive) return;
    this.dead = 1;
    this.vx = -this.dir * 1.2;
    this.vy = -4;
    this.clingers = 0;
    this.ride = null;
    this.special = null;
    this.buff = this.carry = null;
    this.buffT = this.hang = 0;
    this.glide = this.flipped = false;
    this.snare = this.parryT = 0;
    this.endSlide();
    w.bugs.end(w);
    this.s.cafe = false;
    this.s.lives--;
    this.s.weapon = 'G';
    w.run.stats.deaths++;
    w.sfx('morte');
    w.shake(5);
    w.hitstop = 6;
    w.burst(this.x, this.y - 14, 'pixel', 18);
  }

  private stepDead(w: World): void {
    this.dead++;
    this.vy = Math.min(this.vy + FEEL.gravity, FEEL.maxFall);
    this.x += this.vx;
    this.y += this.vy;
    if (this.dead < 70) return;
    if (this.s.lives <= 0) { this.out = true; return; }
    this.respawn(w);
  }

  respawn(w: World): void {
    this.dead = 0;
    this.out = false;
    this.hits = this.maxHits;
    this.invuln = FEEL.invuln;
    // Com a câmera andando, o último chão seguro pode já ter saído da tela: volta no meio dela.
    if (w.auto) this.x = w.cam.x + 200;
    const at = w.sky ? { x: w.cam.x + 90, y: w.cam.y + 140 } : w.auto ? w.safeSpot(this) : { x: this.safeX, y: this.safeY };
    this.place(at.x, at.y);
    this.grounded = !w.sky;
    w.sonda?.renasceu(w);
    w.sfx('renasce');
  }

  /** x e dir de fora servem aos clones do bug "Téo duplicado". */
  draw(p: Painter, x = this.x, dir = this.dir, door = 0): void {
    if (this.out) return;
    if (door) {
      const k = Math.min(1, door / (DOOR * 0.8)), y = this.y - k * 96, s = scaleAt(y), mid = Math.floor(x / 480) * 480 + 240;
      p.sprite(`teo_b_r${Math.floor(door / 5) % 8}`, x + (mid - x) * k, y - 23 * s, false, false, 1, 0, s);
      return;
    }
    if (this.dead) { p.sprite('teo_dead', this.x, this.y - 12, this.dir < 0, false, 1, this.dead * 0.12 * -this.dir); return; }
    if (this.airborne) p.sprite(p.t % 12 < 6 ? 'asa0' : 'asa1', x - dir * 3, this.y - 20, dir < 0);
    if (this.invuln > 0 && this.invuln % 6 < 3) return;
    const leg: LegId = !this.grounded ? 'jump' : this.walk > 0 ? LEGS[this.vx * this.dir < 0 ? 8 - (Math.floor(this.walk) % 8) : 1 + (Math.floor(this.walk) % 8)] : 'stand';
    // Meia-volta mais espelho = de ponta-cabeça.
    if (this.back) p.rect(x - 9, this.safeY - 1, 18, 2, 0x000000, 0.35);
    if (this.dived) p.foot('teo_mergulho', x, this.y - 12, dir < 0);
    else if (this.back && this.slide <= 0) p.foot(this.prone ? 'teo_b_p' : `teo_b_${leg}`, x, this.y, dir < 0);
    else if (this.slide > 0 || (this.h < 26 && this.lowRoof)) p.foot('teo_desliza', x, this.y, dir < 0);
    else if (this.flipped) p.sprite(FRAMES[UPSIDE[this.aim]][leg], x, this.y - this.h + 22, dir > 0, false, 1, Math.PI);
    else p.foot(FRAMES[this.aim][leg], x, this.y, dir < 0);
    if (this.parryT > 0) for (let k = 0; k < 6; k++) { const a = p.t * 0.4 + k * 1.05; p.rect(x + Math.cos(a) * 17 - 1, this.y - 14 + Math.sin(a) * 17 - 1, 3, 3, 0xff70c0); }
    if (this.snare > 0) { p.foot('cabo0', x, this.y + 2); p.foot('cabo1', x, this.y - 6, true); }
    // Uma xícara flutuando para cada toque extra (o do Estagiário e o do power-up).
    const cups = this.hits - 1 + (this.s.cafe ? 1 : 0);
    for (let k = 0; k < cups; k++) p.sprite('ui_cafe', x - dir * (12 + k * 11), this.y - 34 + Math.sin(p.t * 0.1 + k) * 2);
  }
}
