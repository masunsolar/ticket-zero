import { moveX, T } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { Boss, box } from './base';

/** Altura do centro de cada LED: em pé, no pulo e mirando para cima. */
const LEDS = [22, 62, 102];
const ORDEM = [
  ['cabos', 'pacotes', 'reiniciando'],
  ['laudos', 'atolamento', 'copias'],
  ['puxa', 'queda', 'atolamento', 'reiniciando'],
];
const AVISO = 50, ONDA = 2.8;

/** Fase da Sonda. 1: o servidor caído. 2: ele volta ao ar, e quem levanta é o TSPrint. 3: os dois caem juntos. */
export class SondaCaida extends Boss {
  private turn = 0;
  private spots: number[] = [];
  private low = false;
  /** Frente da onda de "reiniciando", ou -1. */
  private wave = -1;

  constructor(w: World, bx: number, by: number) {
    super(w, 132, bx, by);
    this.x = this.px = bx + 424; this.y = this.py = this.floor;
    this.boxes.push(box(84, 128, false), ...LEDS.map(() => box(22, 24, true, false)));
    this.place();
  }
  get name(): string { return this.form === 1 ? 'A SONDA CAÍDA' : 'TSPRINT'; }
  get quote(): string { return this.form === 1 ? 'SEM RESPOSTA. TENTE DE NOVO. TENTE DE NOVO. TENTE DE NOVO.' : 'DOCUMENTO ENVIADO PARA A IMPRESSORA ERRADA.'; }
  protected override get troca(): number { return this.stage === 2 ? 200 : super.troca; }
  private vira(): void {
    this.form = 2; this.wave = -1;
    Object.assign(this.boxes[0], { w: 88, h: 92 });
    this.place();
  }
  protected override setup(w: World): void { this.tiles(w, this.stage === 2 ? 5 : 14, 11, 4, T.EMPTY); if (this.stage === 2) this.vira(); }
  protected override changing(w: World, t: number): void {
    if (this.stage > 2) { super.changing(w, t); return; }
    if (t === 1) { this.setup(w); w.sfx('liberado'); this.go('resolvido'); }
    if (t === 120) { w.sfx('erro'); this.go('levanta'); w.say('duda', 'A SONDA VOLTOU! MAS A IMPRESSÃO... TÉO, ATRÁS DE VOCÊ. NA SUA FRENTE. ELA LEVANTOU.'); }
    if (t > 120 && t % 12 === 0) w.shake(3);
    if (t === 199) w.sfx('furia');
  }
  protected override onStage(w: World): void {
    if (this.stage > 2) w.say('sonda', 'CAÍ DE NOVO. REINICIANDO O REINÍCIO. AGUARDE NA LINHA.');
  }

  /** LED que fica vermelho enquanto ela ataca. Descansando, os três acendem. */
  private lit(i: number): boolean { return this.form === 1 && (this.state === 'espera' || i === this.turn % 3); }
  private get tray(): boolean { return this.form === 2 && this.state === 'bandeja'; }
  private place(): void {
    const [body, ...leds] = this.boxes;
    body.x = this.x; body.y = this.floor;
    leds.forEach((b, i) => {
      if (this.form === 1) { b.x = this.x - 52; b.y = this.floor - LEDS[i] + 12; b.weak = this.lit(i); return; }
      Object.assign(b, { x: this.x - 58, y: this.floor - 12, w: 34, h: 26, on: i === 0 && this.tray, weak: true });
    });
  }
  /** Termina o ataque: descanso com ponto fraco à mostra. */
  private rest(): void { this.go(this.form === 1 ? 'espera' : 'bandeja'); }

  protected update(w: World): void {
    const t = this.t, p = w.near(this.x), s2 = this.stage > 2, fl = this.floor;
    switch (this.state) {
      case 'espera': case 'bandeja':
        if (this.form === 2 && this.state === 'espera') { this.go('bandeja'); break; }
        if (t > this.wait(w, this.form === 1 ? 74 : 96)) {
          this.turn++;
          this.go(this.pick(w, ORDEM[this.stage - 1]));
          w.sfx('aviso');
        }
        break;
      case 'cabos': {
        if (t === 1) this.spots = [0, -84, 84].map(d => Math.max(this.bx + 20, Math.min(this.bx + 350, p.x + d)));
        if (t === AVISO) { w.sfx('choque'); w.shake(3); }
        if (t >= AVISO && t < AVISO + 28) for (const x of this.spots) w.hurtRect(x - 8, fl - 62, 16, 62);
        // Depois, um cabo sai da parede: alternado, pular ou deitar.
        const k = t - 95, q = s2 ? k % 80 : k;
        if (k >= 0 && q === 0) { this.low = !this.low; w.sfx('aviso'); }
        if (k >= 0 && q === AVISO) w.sfx('choque');
        if (k >= 0 && q >= AVISO && q < AVISO + 22) w.hurtRect(this.bx, fl - (this.low ? 10 : 26), 350, 8);
        if (k >= (s2 ? 159 : 82)) this.rest();
        break;
      }
      case 'pacotes': {
        const every = s2 ? 20 : 27, k = t - AVISO;
        if (k >= 0 && k % every === 0 && k < every * 6) {
          const n = k / every;
          w.aimShot(n === 3 ? 'rosa' : 'pacote', this.x - 50, fl - LEDS[1 + (n % 2)], 1.9, n % 3 === 2 ? -0.22 : 0);
          w.sfx('papel');
        }
        if (k > every * 6 + 30) this.rest();
        break;
      }
      case 'reiniciando': {
        const end = 360 / ONDA + 12, k = t - AVISO, q = k < 0 ? -1 : k % (end + AVISO);
        if (t === 1 || (k > 0 && Math.floor(q) === Math.ceil(end))) { this.low = !this.low; w.sfx('aviso'); }
        if (k === 0) w.sfx('rugido');
        this.wave = q >= 0 && q < end ? this.x - 62 - q * ONDA : -1;
        if (this.wave > this.bx - 12) {
          // Baixa: pular. Alta: deitar, porque só o rodapé fica livre.
          if (this.low) w.hurtRect(this.wave - 6, fl - 14, 12, 14); else w.hurtRect(this.wave - 6, this.by, 12, fl - 18 - this.by);
        }
        if (k > (s2 ? end * 2 + AVISO : end)) { this.wave = -1; this.rest(); }
        break;
      }
      case 'puxa': { // o rolete engole tudo: corra contra, sem trombar nas folhas que vêm por trás
        const k = t - AVISO;
        if (k < 0) break;
        if (k === 0) w.sfx('rugido');
        if (k < 190) for (const q of w.players) if (q.alive) moveX(q, 0.8, w.grid);
        if (k % 48 === 10 && k < 170) { this.low = !this.low; w.foeShot(k === 58 ? 'rosa' : 'laudo2', this.bx - 8, fl - (this.low ? 7 : 21), 2.5, 0); w.sfx('papel'); }
        if (k > 215) this.rest();
        break;
      }
      case 'queda': // a Sonda cai de novo: cabos no chão, laudos no ar
        if (t === 1 || t === 90) this.cols([0, -100, 100].map(d => p.x - this.bx + d).filter(x => x > 10 && x < 350), 18, { warn: 54, hold: 24, y: fl - 62, h: 62, frame: 'sonda_cabo', sfx: 'choque' });
        if (t === 78 || t === 166) { for (let i = -1; i <= 1; i++) w.aimShot(i ? 'laudo2' : 'rosa', this.x - 46, fl - 70, 2, i * 0.36); w.sfx('papel'); }
        if (t > 215) this.rest();
        break;
      case 'laudos': {
        const k = t - AVISO, every = s2 ? 34 : 44;
        if (k >= 0 && k % every === 0 && k < every * 3) {
          const n = k / every;
          for (let i = -2; i <= 2; i++) w.aimShot(i === n - 1 ? 'rosa' : 'laudo2', this.x - 46, fl - 70, 2, i * 0.27);
          w.sfx('papel');
        }
        if (k > every * 3 + 20) this.rest();
        break;
      }
      case 'atolamento': {
        const n = w.enemies.items.filter(e => e.active && e.kind === 'trabalho').length;
        if ((t === 1 || t === 60 || (s2 && t === 110)) && n < 3) w.spawn('trabalho', this.bx + [70, 170, 270][(this.turn + Math.floor(t / 60)) % 3], this.by + 50);
        if (t === 150) for (let i = -1; i <= 1; i++) w.aimShot('laudo2', this.x - 46, fl - 70, 2, i * 0.3);
        if (t > 175) this.rest();
        break;
      }
      case 'copias':
        if ((t === AVISO || (s2 && t === AVISO + 50)) && w.enemies.items.filter(e => e.active && e.kind === 'copia').length < 3) { w.spawn('copia', this.x - 56, fl); w.sfx('gaveta'); }
        if (t > (s2 ? 140 : 100)) this.rest();
        break;
    }
    this.place();
  }

  private servidor(p: Painter, w: World, alpha: number, dx = 0): void {
    const ok = this.stage === 2, x = this.x + dx, fl = this.floor, f = this.flash > 0 && !ok;
    p.sprite('sonda_corpo', x, fl - 68, false, f, alpha);
    // Os olhos acompanham o Téo; de volta ao ar, fecham de alívio.
    const q = w.near(x), a = Math.atan2(q.y - 14 - (fl - 98), q.x - x);
    for (const ex of [x - 20, x + 14]) {
      if (ok) p.rect(ex - 9, fl - 99, 18, 3, 0x70e070, alpha);
      else { p.sprite('sonda_olho', ex, fl - 98, false, f); p.rect(ex + Math.cos(a) * 5 - 3, fl - 98 + Math.sin(a) * 5 - 3, 6, 6, 0x181420); }
    }
    LEDS.forEach((y, i) => p.sprite(ok ? 'sonda_led2' : this.lit(i) && p.t % 10 < 8 ? 'sonda_led1' : 'sonda_led0', x - 52, fl - y, false, f, alpha));
  }
  draw(p: Painter, w: World): void {
    const fl = this.floor, t = this.t, on = t % 8 < 5;
    if (this.stage > 2) this.dark(p, 0x400818, 0.35);
    if (this.form === 1) this.servidor(p, w, 1);
    else {
      // No fundo, a Sonda no ar e feliz: o problema agora é outro.
      const up = this.state === 'resolvido' ? 0 : this.state === 'levanta' ? t / 80 : 1;
      this.servidor(p, w, this.stage > 2 ? 0.8 : 1 - up * 0.65, up * 14);
      if (this.stage > 2) this.sparks(p, this.x + 10, fl - 104, 6);
      if (up) p.foot(this.tray ? 'tsprint1' : 'tsprint0', this.x - 4, fl + (1 - up) * 100, false, this.flash > 0);
      if (this.tray && on) p.text('!', this.x - 58, fl - 50, 0x70e070);
    }
    switch (this.state) {
      case 'resolvido':
        p.rect(this.bx + 130, this.by + 92, 180, 34, 0x181420); p.rect(this.bx + 132, this.by + 94, 176, 30, 0x2a7a4a);
        p.text('RESOLVIDO!', this.bx + 220, this.by + 104, 0xffffff);
        p.text('TODOS OS SERVIÇOS NO AR', this.bx + 220, this.by + 116, 0xc0f0c0);
        break;
      case 'cabos': {
        for (const x of this.spots) {
          if (t < AVISO) { if (on) p.rect(x - 8, fl - 3, 16, 3, 0xff5050); }
          else if (t < AVISO + 28) p.foot('sonda_cabo', x, fl);
        }
        const k = t - 95, q = this.stage > 2 ? k % 80 : k, y = fl - (this.low ? 10 : 26);
        if (k < 0) break;
        if (q < AVISO) { if (on) { p.rect(this.bx, y + 3, 350, 2, 0xff5050, 0.8); p.text(this.low ? 'PULE' : 'DEITE', this.bx + 40, y - 12, 0xff5050); } }
        else if (q < AVISO + 22) { p.rect(this.bx, y - 1, 350, 10, 0x181420); p.rect(this.bx, y, 350, 8, 0x2a7ad0); p.rect(this.bx, y + 1, 350, 2, 0x90d0ff); p.rect(this.bx + 340, y - 2, 12, 12, 0xf0d020); }
        break;
      }
      case 'pacotes': if (t < AVISO && on) p.bubble('PACOTE PERDIDO', this.x - 70, fl - 128); break;
      case 'reiniciando': {
        if (this.wave < 0) { if (on) p.text(this.low ? 'REINICIANDO: PULE' : 'REINICIANDO: DEITE', this.bx + 220, this.by + 100, 0xff5050); break; }
        const y = this.low ? fl - 14 : this.by, h = this.low ? 14 : fl - 18 - this.by;
        p.rect(this.wave - 6, y, 12, h, 0x2a7ad0, 0.75); p.rect(this.wave - 6, y, 3, h, 0xffffff);
        for (let i = 0; i < h; i += 16) p.rect(this.wave + 8 + (i % 32) / 4, y + i, 10, 4, 0x90d0ff, 0.5);
        break;
      }
      case 'puxa': for (let i = 0; i < 7; i++) if (t >= AVISO || on) p.sprite('ui_seta', this.bx + ((i * 52 + p.t * 2) % 360), fl - 8 - (i % 3) * 14, false, false, 0.7); break;
      case 'laudos': if (t < AVISO && on) p.text('!', this.x - 46, fl - 88, 0xff5050); break;
      case 'atolamento': if (t < 60) p.bubble('ATOLAMENTO', this.x - 40, fl - 104); break;
      case 'copias': if (t < AVISO && on) p.bubble('CÓPIAS: INFINITAS', this.x - 50, fl - 104); break;
    }
    // Rodapé: a barra de progresso que nunca termina.
    if (this.form === 1) p.rect(this.x - 30, fl - 60, (w.tick % 200) / 200 * 60 * 0.99, 4, 0x70e070);
  }
}
