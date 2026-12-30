import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type TaskId } from './cliente';

/** Raio do mostrador de horas. */
const HORAS = 118;

/** Cliente 2. Seu Só-Um-Minutinho: puxa o Téo pelo cabo do acesso remoto e não aceita tchau. */
export class Minutinho extends Cliente {
  readonly name = 'SEU SÓ-UM-MINUTINHO';
  readonly quote = 'ACEITA O ACESSO REMOTO? É SÓ UM MINUTINHO. FAZ PRA MIM?';
  readonly who = 'minutinho';
  protected readonly lines = ['NÃO DESLIGA NÃO! LEMBREI DE MAIS UMA COISINHA.', 'JÁ QUE VOCÊ ESTÁ AÍ, DÁ UMA OLHADA NA MINHA TELEVISÃO?', 'SÃO SÓ TRÊS DÚVIDAS. CADA UMA TEM CINCO PARTES.', 'VOCÊ VAI ALMOÇAR? EU ESPERO NA LINHA.'];
  protected readonly order = [
    ['cabo', 'cronos', 'cadeira', 'laudos', 'faz'],
    ['meiodia', 'cabo', 'cronos', 'erros', 'bug'],
    ['meiodia', 'cadeira', 'cronos', 'cabo', 'faz'],
  ];
  protected readonly plats = [[5, 4], [21, 4]] as const;
  protected readonly tasks: readonly TaskId[] = ['leitor', 'amostras'];
  protected readonly cries = { cabo: 'VEM CÁ RAPIDINHO', cronos: 'SÓ UM MINUTINHO!', meiodia: 'JÁ É MEIO-DIA?', faz: 'ACEITA O ACESSO?', cadeira: 'JÁ VOU AÍ!', bug: 'FICOU ASSIM SOZINHO', laudos: 'E ESSES AQUI?', erros: 'O QUE É ISSO AQUI?', pilhas: 'SÓ MAIS ESSES' };
  /** Ponta do cabo e quem ele pegou. */
  private tip = { x: 0, y: 0, dx: 0, dy: 0, out: false };
  private hooked = false;
  private pulls = 0;
  private casts = 0;
  private clock = 0;

  constructor(w: World, bx: number, by: number) { super(w, 310, bx, by, 26, 48); }
  protected override onStage(w: World): void { w.say(this.who, this.stage === 2 ? 'TÁ QUASE! SÓ MAIS UM MINUTINHO! SÃO DOIS MINUTINHOS!' : 'PERA! ANTES DE DESLIGAR: SÓ MAIS UM MINUTINHO!'); }

  /** O pêndulo da última fase começa no alto, do lado dele. */
  private get swing(): [x: number, y: number] { const a = 0.95 * Math.cos(this.clock * 0.022), r = this.floor - this.by - 46; return [this.bx + 240 + Math.sin(a) * r, this.by + 34 + Math.cos(a) * r]; }
  protected override update(w: World): void {
    super.update(w);
    if (this.stage < 3) return;
    this.clock++;
    const [x, y] = this.swing;
    w.hurtRect(x - 10, y - 10, 20, 20);
    if (this.clock % 143 === 71) w.sfx('tique');
  }

  protected attack(w: World): void {
    const s2 = this.stage > 1, k = this.t - 40, p = w.players[0], tip = this.tip;
    switch (this.state) {
      case 'cabo': {
        const x0 = this.x - this.side * 16, y0 = this.y - 30;
        if (this.t === 1) { this.hooked = tip.out = false; this.pulls = 0; w.sfx('carrega'); }
        if (this.t < 28) { // a mira trava 12 passos antes do disparo: é a hora de sair da linha
          const d = Math.hypot(p.x - x0, p.y - 14 - y0) || 1;
          tip.dx = (p.x - x0) / d; tip.dy = (p.y - 14 - y0) / d;
        }
        if (k === 0) { tip.x = x0; tip.y = y0; tip.out = true; w.sfx('arremesso'); }
        if (!tip.out) break;
        if (this.hooked) {
          tip.x = p.x; tip.y = p.y - 14;
          // O pulo sacode o cabo, como com os clientes que grudam.
          if (p.vy < -5.5 && !p.flipped) { this.pulls++; w.sfx('passo'); p.vy = -5.4; }
          const near = Math.abs(p.x - this.x) < 34;
          if (!p.alive || this.pulls >= 3 || near || k > 150) { this.release(w); break; }
          p.x += Math.sign(this.x - p.x) * 1.5;
        } else {
          tip.x += tip.dx * 7; tip.y += tip.dy * 7;
          if (p.alive && p.invuln <= 0 && Math.abs(tip.x - p.x) < 11 && Math.abs(tip.y - (p.y - 13)) < 15) { this.hooked = true; w.sfx('gruda'); w.float('PULE 3X!', p.x, p.y - 44); }
          else if (k > 60 || tip.x < this.bx || tip.x > this.bx + 480 || tip.y > this.floor || tip.y < 48) this.release(w);
        }
        break;
      }
      case 'cronos':
        if (k >= 0 && k % 16 === 0 && k / 16 < (s2 ? 4 : 3)) {
          const e = w.spawn('cronometro', this.x - this.side * 14, this.y - 32);
          const tx = Math.max(this.bx + 24, Math.min(this.bx + 456, p.x + (k / 16 - 1) * 75));
          e.vx = (tx - e.x) / 50; e.vy = -6.9;
          w.sfx('tique');
        }
        if (k > 90) this.go('espera');
        break;
      case 'meiodia': { // as horas fecham em volta de onde você estava: saia antes, ou pelo vão
        const c = this.t % 150, turns = this.stage > 2 ? 2 : 1;
        if (this.t > turns * 150) { this.go('espera'); break; }
        if (c === 1) { this.marks = [Math.max(this.bx + 50, Math.min(this.bx + 430, p.x)), 1 + Math.floor(w.rng.next() * 8)]; w.sfx('aviso'); }
        if (c === 58) {
          for (let i = 0; i <= 10; i++) if (i !== this.marks[1] && i !== this.marks[1] + 1) {
            const a = (i * Math.PI) / 10, v = 1.5;
            w.foeShot(i === 5 ? 'rosa' : 'sinal', this.marks[0] + Math.cos(a) * HORAS, this.floor - 14 - Math.sin(a) * HORAS, -Math.cos(a) * v, Math.sin(a) * v, Math.round(HORAS / v / w.run.diff.speed));
          }
          w.sfx('tique');
        }
        break;
      }
      case 'cadeira': this.dash(w, s2 ? 5 : 4.2); break;
    }
  }
  private release(w: World): void {
    this.hooked = this.tip.out = false;
    if (this.stage > 1 && this.casts++ % 2 === 0) this.go('cabo'); else this.go('espera');
    w.sfx('tinido');
  }
  protected body(p: Painter, _w: World, f: boolean): void {
    if (this.stage === 2) { // o relógio da parede, disparado
      p.sprite('p_relogio', this.bx + 240, this.by + 90, false, false, 0.55, 0, 4);
      for (let i = 4; i < 26; i += 4) p.rect(this.bx + 239 + Math.sin(p.t * 0.12) * i, this.by + 89 - Math.cos(p.t * 0.12) * i, 3, 3, 0xe04848);
    }
    const roll = this.state === 'cadeira' && this.t >= 40;
    p.foot(roll ? 'minutinho_ergue' : this.state === 'espera' ? 'minutinho_idle' : 'minutinho_aponta', this.x, this.y - (roll && p.t % 6 < 3 ? 1 : 0), this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const x0 = this.x - this.side * 16, y0 = this.y - 30, t = this.tip;
    if (this.stage > 2) {
      const [x, y] = this.swing;
      for (let i = 0; i < 20; i++) p.rect(this.bx + 239 + ((x - this.bx - 240) * i) / 20, this.by + 34 + ((y - this.by - 34) * i) / 20, 3, 5, i % 2 ? 0xf0c030 : 0x8a6440);
      p.sprite('p_relogio', x, y, false, false, 1, 0, 1.5);
    }
    if (this.state === 'meiodia' && this.t % 150 > 0 && this.t % 150 < 58) for (let i = 0; i <= 10; i++) {
      const a = (i * Math.PI) / 10, gap = i === this.marks[1] || i === this.marks[1] + 1;
      if (gap || p.t % 10 < 7) p.text(gap ? '+' : String(i + 1), this.marks[0] + Math.cos(a) * HORAS, this.floor - 14 - Math.sin(a) * HORAS, gap ? 0x50ff70 : 0xff5050);
    }
    if (this.state === 'cadeira' && this.t < 40 && p.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
    if (this.state !== 'cabo') return;
    if (this.t < 40 && this.t > 1) { for (let i = 1; i < 24; i++) if ((i + Math.floor(p.t / 3)) % 2) p.rect(x0 + t.dx * i * 18, y0 + t.dy * i * 18, 3, 3, this.t < 28 ? 0xf08a30 : 0xff4040); return; }
    if (!t.out) return;
    for (let i = 0; i <= 28; i++) p.rect(x0 + ((t.x - x0) * i) / 28 - 1, y0 + ((t.y - y0) * i) / 28 - 1 + Math.sin(i + p.t * 0.4) * 2, 4, 3, i % 2 ? 0x18c0e0 : 0x0a7aa0);
    p.sprite('l_plugue', t.x, t.y, this.side > 0);
  }
}
