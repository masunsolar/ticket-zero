import { SUPREMOS } from '../../data/supremos';
import { TILE } from '../const';
import { T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

const S = SUPREMOS.supremo;
/** Passos de aviso antes de qualquer ataque ferir. */
const ARM = 46;
/** Forma do corpo em cada fase. */
const FORMA = [1, 1, 2, 3, 3];
/** Ataques de cada fase. "a+b" roda os dois juntos. */
const COMBOS = [
  ['soco', 'torretas', 'varre', 'sinais'],
  ['desaba', 'soco+torretas', 'abraco', 'varre'],
  ['espiral', 'cortina', 'raios', 'cc+raios', 'anel'],
  ['sinais', 'grade', 'carimbos', 'cc'],
  ['reabre', 'grade+sinais', 'carimbos+cc', 'grade+cc'],
];
/** Duração de cada ataque, em passos, já contando o aviso. */
const STEPS: Record<string, number> = { soco: 270, torretas: 210, varre: 250, sinais: 230, espiral: 250, cortina: 270, raios: 230, anel: 220, grade: 250, carimbos: 240, cc: 210, desaba: 200, abraco: 200, reabre: 215 };

type Skin = 'soco' | 'raio' | 'laser' | 'carimbo';
/** Golpe com hora marcada: a área pisca durante o aviso e só depois fere. */
interface Strike { skin: Skin; x: number; w: number; t: number; hold: number }
const HOLD: Record<Skin, number> = { soco: 18, raio: 20, laser: 18, carimbo: 18 };

/** Chefe final: os dois clientes fundidos. Colosso (chão), Tempestade (voo) e Ticket Infinito (perseguição). */
export class Supremo extends Boss {
  readonly name = S.name;
  readonly quote = S.quote;
  override readonly finale = true;
  override readonly stages = 5;
  private strikes: Strike[] = [];
  /** Já fez o comentário da metade da fase. */
  private spoke = false;
  private low = false;
  /** Vão da cortina, do centro da arena, e lado da espiral. */
  private gap = 0;
  private spin = 1;
  /** Mão que varre: posição x, ou null quando não há. */
  private hand: number | null = null;

  constructor(w: World, bx: number, by: number) {
    super(w, 1060, bx, by);
    this.x = this.px = bx + 372; this.y = this.py = this.floor;
    // Forma 1: três monitores no peito, em alturas diferentes. Formas 2 e 3 usam só a primeira caixa (o núcleo).
    this.boxes.push(box(46, 38), box(46, 38), box(46, 38), box(120, 150, false));
    this.place();
  }
  protected override get troca(): number { return this.moves ? 150 : super.troca; }
  /** A fase atual começou trocando de forma (asas ou esteira)? */
  private get moves(): boolean { return this.stage === 3 || this.stage === 4; }
  protected override clean(w: World): void { super.clean(w); this.strikes = []; this.hand = null; }
  protected override changing(w: World, t: number): void {
    if (this.moves) this.muda(w, t); else super.changing(w, t);
    this.place();
  }
  protected override setup(w: World): void { if (this.stage === 2) { this.tiles(w, 2, 11, 4, T.EMPTY); this.tiles(w, 10, 11, 4, T.EMPTY); } }
  /** Começa direto na fase pedida, sem a transformação: nova tentativa e menu de debug. */
  override startAt(n: number, w: World): void {
    super.startAt(n, w);
    this.form = FORMA[this.stage - 1];
    if (this.form === 2) this.takeOff(w);
    if (this.form === 3) { this.landing(w); for (const p of w.players) p.place(this.bx + 250, this.floor); }
    this.home(1);
    this.px = this.x; this.py = this.y;
    this.place();
  }
  /** Forma 2: o Téo ganha asas antes de o chão sumir. */
  private takeOff(w: World): void {
    w.sky = true;
    for (let c = 0; c < 30; c++) this.crumble(w, c);
  }
  private crumble(w: World, c: number): void {
    for (let r = 3; r < 17; r++) w.grid.set(this.bx / TILE + c, r, T.EMPTY);
    w.burst(this.bx + c * TILE + 8, this.floor + 4, 'fumaca', 3, 2);
  }
  /** Forma 3: a esteira aparece embaixo e as asas se desfazem planando. */
  private landing(w: World): void {
    for (const p of w.players) if (p.y > this.floor) p.place(p.x, this.floor);
    for (let c = 0; c < 30; c++) for (let r = 3; r < 17; r++) w.grid.set(this.bx / TILE + c, r, r < 14 ? T.EMPTY : r === 14 ? T.BELT_L : T.SOLID);
    w.belt = 0.7;
    w.sky = false;
    for (const p of w.players) if (p.buff === 'asas') p.buffT = 1;
    w.sfx('acorda');
  }

  /** Vai para o lugar da forma; k = quanto do caminho anda neste passo. */
  private home(k: number): void {
    const x = this.bx + (this.form === 3 ? 44 : 372), y = this.form === 2 ? this.floor - 26 + Math.sin(this.t * 0.03) * 10 : this.floor;
    this.x += (x - this.x) * k; this.y += (y - this.y) * k;
  }
  private get lit(): number { return Math.floor(this.clock / 190) % 3; }
  private clock = 0;
  private place(): void {
    const b = this.boxes, on = this.state !== 'troca';
    for (let i = 0; i < 3; i++) {
      const m = b[i];
      m.on = on && (this.form === 1 || i === 0);
      m.weak = this.form > 1 || i === this.lit;
      m.touch = this.form > 1;
      if (this.form === 1) { m.x = this.x + [-34, 16, -26][i]; m.y = this.y - [6, 52, 98][i]; }
    }
    if (this.form > 1) { b[0].w = 52; b[0].h = 52; b[0].x = this.x + (this.form === 2 ? -40 : 34); b[0].y = this.y - (this.form === 2 ? 48 : 6); }
    const body = b[3];
    body.on = on; body.x = this.x + (this.form === 3 ? -24 : 22); body.y = this.y; body.w = this.form === 3 ? 96 : 130; body.h = 170;
  }

  protected override onStage(w: World): void {
    this.form = FORMA[this.stage - 1];
    this.spoke = false;
    w.shake(9);
    w.say('supremo', S.stages[this.stage - 2]);
  }

  protected update(w: World): void {
    this.clock++;
    this.stepStrikes(w);
    this.home(0.06);
    // O chefe é uma parede: nem invencível dá para atravessar e ficar preso atrás dele.
    for (const p of w.players) if (p.alive) p.x = this.form === 3 ? Math.max(p.x, this.bx + 90) : Math.min(p.x, this.bx + 330);
    // Quanto da fase já foi.
    const k = (this.top - this.hp) / (this.top - this.end);
    if (k > 0.5 && !this.spoke && this.stage % 2) { this.spoke = true; w.say('supremo', S.lines[this.form - 1]); }
    if (this.form === 3) {
      w.belt = 0.7 + 0.15 * (this.stage - 4 + k); // nunca mais rápida que o Téo, nem de ressaca
      for (const p of w.players) p.safeX = Math.max(p.safeX, this.bx + 250); // ninguém renasce dentro do chefe
    }
    if (this.state === 'espera') {
      // Na última forma o respiro encolhe a cada golpe: é a luta acelerando.
      if (this.t > this.wait(w, this.stage === 5 ? 40 - 22 * k : [48, 34, 40, 46][this.stage - 1])) {
        this.go(this.pick(w, COMBOS[this.stage - 1]));
        w.sfx('codigo');
      }
    } else {
      let end = 0;
      for (const a of this.state.split('+')) { this.act(w, a, this.t); end = Math.max(end, STEPS[a]); }
      if (this.t >= end) { this.hand = null; this.go('espera'); }
    }
    this.place();
  }

  /** Transformação: tempo sem perigo nenhum, para o jogador se ajeitar. */
  private muda(w: World, t: number): void {
    if (t % 9 === 0) w.explode(this.x + w.rng.range(-70, 70), this.y - w.rng.range(20, 150));
    if (this.form === 2) {
      for (const p of w.players) if (p.alive) p.x = Math.min(p.x, this.bx + 330);
      if (t === 1) { w.sky = true; w.sfx('asas'); w.float(S.asas, this.bx + 150, this.by + 110); }
      if (t > 50 && t <= 80) { this.crumble(w, t - 51); if (t % 6 === 0) w.sfx('racha'); }
    } else {
      if (t === 70) this.landing(w);
      // O chefe passa para a esquerda: um vento tira o Téo do caminho antes de ele chegar.
      for (const p of w.players) if (p.alive && p.x < this.bx + 200) p.x += 2.4;
    }
    if (t > 40) this.home(0.05);
  }

  private strike(w: World, skin: Skin, xs: number[], width: number): void {
    w.sfx('aviso');
    for (const x of xs) this.strikes.push({ skin, x: Math.max(this.bx + 10, Math.min(this.bx + 470, x)), w: width, t: 0, hold: HOLD[skin] });
  }
  private stepStrikes(w: World): void {
    for (const s of this.strikes) {
      if (++s.t === ARM) {
        w.shake(s.skin === 'soco' ? 6 : 3);
        w.sfx(s.skin === 'raio' ? 'choque' : s.skin === 'laser' ? 'laser' : 'prensa');
        if (s.skin === 'soco') { w.dust(s.x, this.floor); w.foeShot('onda', s.x - 26, this.floor - 6, -2.3, 0); w.foeShot('onda', s.x + 26, this.floor - 6, 2.3, 0); }
      }
      if (s.t >= ARM && s.t < ARM + s.hold) w.hurtRect(s.x - s.w / 2, this.by, s.w, 272);
    }
    this.strikes = this.strikes.filter(s => s.t < ARM + s.hold + 10);
  }

  private act(w: World, a: string, t: number): void {
    const p = w.near(this.x), fl = this.floor, k = t - ARM, s2 = this.stage === 2 || this.stage === 5, right = this.form === 3;
    switch (a) {
      case 'soco': // o punho marca onde você está; as ondas correm pelos dois lados
        if (t === 1 || t === 91 || (s2 && t === 181)) this.strike(w, 'soco', [Math.min(p.x, this.bx + 225)], 46);
        break;
      case 'torretas':
        if (k >= 0 && k % 44 < 15 && k % 7 === 0 && k < 150) {
          const up = Math.floor(k / 44) % 2;
          w.aimShot(k % 44 === 7 ? 'rosa' : 'popup', this.x - 62 + up * 26, fl - 138 - up * 12, 2.2);
          w.sfx('foto');
        }
        break;
      case 'varre': { // baixa: pule. Alta: deite ou deslize
        if (t === 1 || t === 125) { this.low = t === 1 ? w.rng.next() < 0.5 : !this.low; w.sfx('aviso'); }
        const c = t < 125 ? t : t - 124;
        if (c <= ARM) { this.hand = this.bx + 262; break; }
        this.hand! -= s2 ? 5.2 : 4.4;
        if (this.hand! < this.bx - 40) { this.hand = null; break; }
        w.hurtRect(this.hand! - 20, fl - (this.low ? 18 : 42), 40, this.low ? 18 : 28);
        break;
      }
      case 'sinais': {
        const every = right ? 40 : 44;
        if (k < 0 || k % every || k > every * 4) break;
        this.low = !this.low;
        w.foeShot(k === every ? 'rosa' : 'sinal', this.x + (right ? 70 : -80), fl - (this.low ? 8 : 21), right ? 3 : -2.8, 0);
        w.sfx('email');
        break;
      }
      case 'espiral': { // braços que giram: ande com o giro, pelo meio
        if (t === 1) this.spin = -this.spin;
        const every = s2 ? 8 : 10;
        if (k < 0 || k > 170 || k % every) break;
        for (let i = 0; i < 5; i++) { const r = k * 0.021 * this.spin + (i * Math.PI * 2) / 5; w.foeShot(i === 0 && k % (every * 4) === 0 ? 'rosa' : 'laudo2', this.x - 40, this.y - 74, Math.cos(r) * 1.5, Math.sin(r) * 1.5); }
        if (k % (every * 3) === 0) w.sfx('papel');
        break;
      }
      case 'cortina': { // paredes de janelas com uma abertura; a próxima abre perto da anterior
        const every = s2 ? 62 : 74;
        if (t === 1) { this.gap = 140; w.sfx('aviso'); }
        if (k < 0 || k % every || k > every * 2 + 1) break;
        for (let y = 26; y < 262; y += 15) if (Math.abs(y - this.gap) > 34) w.foeShot('popup', this.bx + 292, this.by + y, -1.7, 0);
        this.gap = Math.max(100, Math.min(196, this.gap + (w.rng.next() < 0.5 ? -1 : 1) * 46));
        w.sfx('erro');
        break;
      }
      case 'anel':
        if (k < 0 || k % 48 || k > 145) break;
        for (let i = 0; i < 18; i++) { const r = k * 0.013 + (i * Math.PI) / 9; w.foeShot(i % 6 === 0 ? 'rosa' : 'sinal', this.x - 40, this.y - 74, Math.cos(r) * 1.6, Math.sin(r) * 1.6); }
        w.sfx('choque');
        break;
      case 'raios': // um em você, os outros a dois corpos de distância
        if (t === 1 || t === 86 || (s2 && t === 160)) this.strike(w, 'raio', [p.x, p.x - 96, p.x + 96].filter(x => x > this.bx && x < this.bx + 270), 22);
        break;
      case 'grade': // a grade do gaúcho, sempre deslocada meio vão
        if (t === 1 || t === 91 || (s2 && t === 170)) {
          this.gap = t === 1 ? w.rng.range(0, 40) : this.gap + 44;
          this.strike(w, 'laser', [0, 1, 2, 3, 4].map(i => this.bx + 116 + (this.gap % 88) + i * 88).filter(x => x < this.bx + 476), 10);
        }
        break;
      case 'carimbos': // os carimbos da Júlia, em pares
        if (t === 1 || t === 85 || (s2 && t === 165)) this.strike(w, 'carimbo', [p.x, p.x + (p.x < this.bx + 300 ? 120 : -120)], 56);
        break;
      case 'desaba': // os monitores do teto caem em duas levas, com um vão marcado
        if (t === 1 || t === 88) {
          this.gap = t === 1 ? Math.floor(w.rng.next() * 5) : this.gap + (this.gap < 2 || (this.gap === 2 && w.rng.next() < 0.5) ? 2 : -2); // no máximo duas faixas de distância
          this.cols([0, 1, 2, 3, 4, 5].filter(i => i !== this.gap && i !== this.gap + 1).map(i => i * 54 + 30), 46, { warn: 60, hold: 14, frame: 'sup_mon0', drop: true, sfx: 'prensa' });
        }
        break;
      case 'abraco': // as duas mãos rasteiras se fecham no meio: pule quando chegarem
        if (t === 1 || t === 80) for (const d of [1, -1]) this.zone({ x: this.bx + (d > 0 ? -20 : 296), y: fl - 18, w: 36, h: 18, vx: d * 2.7, warn: 54 + (d < 0 ? 22 : 0), hold: 64, frame: 'sup_palma', tip: 'PULE', sfx: 'desliza' });
        break;
      case 'reabre': // fecha uma metade das faixas e reabre a outra, no mesmo compasso
        if (t === 1 || t === 53 || t === 105) this.strike(w, 'laser', [0, 1, 2, 3, 4].map(i => this.bx + 110 + (t === 53 ? 44 : 0) + i * 88).filter(x => x < this.bx + 470), 40);
        break;
      case 'cc': // leque "com cópia para todos"
        if (k < 0 || k % 52 || k > 105) break;
        for (let i = -2; i <= 2; i++) w.aimShot(i === 0 ? 'rosa' : 'popup', this.x + (right ? 60 : -66), this.boxes[0].y - 26, 2, i * 0.3);
        w.sfx('email');
        break;
    }
  }

  override dyingStep(w: World): void { this.clean(w); super.dyingStep(w); }

  // ---------------------------------------------------------------- desenho

  draw(p: Painter, w: World): void {
    if (this.stage === 5) this.dark(p, 0x500818, 0.4);
    const f = this.flash > 0, shake = this.state === 'troca' && p.t % 4 < 2 ? 2 : 0, x = this.x + shake, y = this.y, b = this.boxes;
    if (this.form === 1) {
      p.foot('sup_corpo', x + 14, y, false, f);
      p.foot('sup_cabeca', x + 18, y - 116 + Math.round(Math.sin(p.t * 0.05) * 2), true, f);
      for (let i = 0; i < 3; i++) {
        const on = i === this.lit, soon = this.clock % 190 > 150 && i === (this.lit + 1) % 3 && p.t % 10 < 5;
        p.foot(on || soon ? 'sup_mon1' : 'sup_mon0', b[i].x, b[i].y + 3, false, f && on);
      }
      const shoot = this.state.includes('torretas');
      p.sprite('sup_torre', x - 62, y - 138, true, shoot && this.t < ARM && p.t % 8 < 4);
      p.sprite('sup_torre', x - 36, y - 150, true, shoot && this.t < ARM && p.t % 8 < 4);
    } else {
      this.drawStorm(p, x, y);
      p.foot('sup_cabeca', x + (this.form === 2 ? 26 : -18), y - (this.form === 2 ? 92 : 62), this.form === 2, f);
      const c = b[0], big = p.t % 20 < 10;
      p.sprite(big ? 'sup_nucleo1' : 'sup_nucleo0', c.x, c.y - c.h / 2, false, f);
    }
    if (this.stage === 2 || this.stage === 5) this.sparks(p, x + (this.form === 1 ? 10 : 20), y - 80, 8);
    this.drawFx(p, w);
  }
  /** Corpo das formas 2 e 3: janelas, laudos e cabos girando em volta do núcleo. */
  private drawStorm(p: Painter, x: number, y: number): void {
    const cy = y - 74, cx = x + (this.form === 2 ? 14 : -14), v = this.form === 3 ? 0.05 : 0.025;
    for (let i = 0; i < 26; i++) {
      const a = p.t * v * (1 + (i % 3) * 0.35) + i * 2.4, r = 34 + (i % 7) * 11;
      p.sprite(['sup_mon0', 'l_pilha', 'comp0', 'l_janela', 'sup_mon0'][i % 5], cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.82, false, false, 1, Math.sin(a) * 0.5);
    }
  }
  private drawFx(p: Painter, w: World): void {
    const fl = this.floor, blink = p.t % 8 < 5;
    for (const s of this.strikes) {
      const c = s.t - ARM, x0 = s.x - s.w / 2;
      if (c < 0) p.rect(x0, w.sky ? this.by + 28 : fl - 3, s.w, w.sky ? 240 : 3, 0xff5050, w.sky ? (blink ? 0.28 : 0.1) : blink ? 1 : 0.3);
      if (s.skin === 'laser' || s.skin === 'raio') {
        if (c < 0 && blink) p.rect(s.x, this.by + 28, 1, 240, 0xff5050);
        if (c < 0 && s.w > 30) p.rect(x0, this.by + 28, s.w, fl - this.by - 28, 0xff5050, blink ? 0.3 : 0.12);
        if (c >= 0 && c < s.hold) {
          p.rect(x0, this.by + 28, s.w, s.skin === 'raio' ? 240 : fl - this.by - 28, s.skin === 'raio' ? 0xfff27a : 0xff3a50, 0.8);
          p.rect(s.x - 1, this.by + 28, 3, s.skin === 'raio' ? 240 : fl - this.by - 28, 0xffffff);
        }
      } else {
        const drop = c < -6 ? this.by + 56 : c < 0 ? this.by + 56 + ((c + 7) / 7) * (fl - this.by - 56) : c < s.hold ? fl : fl - (c - s.hold) * 16;
        p.foot(s.skin === 'soco' ? 'sup_punho' : 'l_carimbao', s.x, drop);
      }
    }
    if (this.hand !== null && this.state.includes('varre')) {
      const c = this.t < 125 ? this.t : this.t - 124, y = fl - (this.low ? 0 : 15);
      if (c < ARM && blink) { p.rect(this.bx, fl - (this.low ? 18 : 42), 250, 2, 0xff5050); p.rect(this.bx, fl - (this.low ? 1 : 14), 250, 1, 0xff5050); }
      p.foot('sup_palma', this.hand + (c < ARM && p.t % 4 < 2 ? 1 : 0), y, true);
    }
    if (this.state === 'cortina' && blink) { p.rect(this.bx + 284, this.by + this.gap - 30, 3, 60, 0x50ff70); p.rect(this.bx + 8, this.by + this.gap - 30, 3, 60, 0x50ff70); }
    if (this.state !== 'espera' && this.t < ARM && w.state === 'boss' && this.form > 1 && blink) p.rect(this.boxes[0].x - 30, this.boxes[0].y + 2, 60, 2, 0xff5050);
    const cry = S.cries[this.state.split('+')[0] as keyof typeof S.cries];
    if (this.t < ARM + 8 && cry) p.bubble(cry, this.bx + (this.form === 3 ? 130 : 330), this.by + 74);
    if (this.form === 3) for (let i = 0; i < 9; i++) p.rect(this.bx + 480 - ((p.t * 5 + i * 57) % 480), this.by + 50 + ((i * 47) % 150), 34, 1, 0xffffff, 0.25);
  }
}
