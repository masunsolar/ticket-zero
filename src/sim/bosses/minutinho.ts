import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type TaskId } from './cliente';

/** Cliente 2. Seu Só-Um-Minutinho: puxa o Téo pelo cabo do acesso remoto e não aceita tchau. */
export class Minutinho extends Cliente {
  readonly name = 'SEU SÓ-UM-MINUTINHO';
  readonly quote = 'ACEITA O ACESSO REMOTO? É SÓ UM MINUTINHO. FAZ PRA MIM?';
  readonly who = 'minutinho';
  protected readonly lines = ['NÃO DESLIGA NÃO! LEMBREI DE MAIS UMA COISINHA.', 'JÁ QUE VOCÊ ESTÁ AÍ, DÁ UMA OLHADA NA MINHA TELEVISÃO?', 'SÃO SÓ TRÊS DÚVIDAS. CADA UMA TEM CINCO PARTES.', 'VOCÊ VAI ALMOÇAR? EU ESPERO NA LINHA.'];
  protected readonly order = [['cabo', 'cronos', 'faz', 'cadeira', 'bug', 'laudos'], ['cabo', 'cronos', 'cadeira', 'faz', 'cabo', 'bug', 'erros', 'cronos', 'pilhas']];
  protected readonly tasks: readonly TaskId[] = ['leitor', 'amostras'];
  protected readonly cries = { cabo: 'VEM CÁ RAPIDINHO', cronos: 'SÓ UM MINUTINHO!', faz: 'ACEITA O ACESSO?', cadeira: 'JÁ VOU AÍ!', bug: 'FICOU ASSIM SOZINHO', laudos: 'E ESSES AQUI?', erros: 'O QUE É ISSO AQUI?', pilhas: 'SÓ MAIS ESSES' };
  /** Ponta do cabo e quem ele pegou. */
  private tip = { x: 0, y: 0, dx: 0, dy: 0, out: false };
  private hooked = false;
  private pulls = 0;
  private casts = 0;
  private again = true;

  constructor(w: World, bx: number, by: number) { super(w, 90, bx, by, 26, 48); }
  protected override onStage(w: World): void { w.say(this.who, 'TÁ QUASE! SÓ MAIS UM MINUTINHO! SÃO DOIS MINUTINHOS!'); }

  /** Ninguém consegue desligar na cara dele: na primeira derrota ele puxa assunto de novo. */
  override tick(w: World): void {
    if (this.hp <= 0 && this.again) {
      this.again = false;
      this.hp = this.maxHp * 0.15;
      w.shake(4); w.sfx('furia');
      w.say(this.who, 'PERA! ANTES DE DESLIGAR: SÓ MAIS UM MINUTINHO!');
      this.go('espera');
    }
    super.tick(w);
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
      case 'cadeira': this.dash(w, s2 ? 5 : 4.2); break;
    }
  }
  private release(w: World): void {
    this.hooked = this.tip.out = false;
    if (this.stage > 1 && this.casts++ % 2 === 0) this.go('cabo'); else this.go('espera');
    w.sfx('tinido');
  }
  protected body(p: Painter, _w: World, f: boolean): void {
    const roll = this.state === 'cadeira' && this.t >= 40;
    p.foot(roll ? 'minutinho_ergue' : this.state === 'espera' ? 'minutinho_idle' : 'minutinho_aponta', this.x, this.y - (roll && p.t % 6 < 3 ? 1 : 0), this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const x0 = this.x - this.side * 16, y0 = this.y - 30, t = this.tip;
    if (this.state === 'cadeira' && this.t < 40 && p.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
    if (this.state !== 'cabo') return;
    if (this.t < 40 && this.t > 1) { for (let i = 1; i < 24; i++) if ((i + Math.floor(p.t / 3)) % 2) p.rect(x0 + t.dx * i * 18, y0 + t.dy * i * 18, 3, 3, this.t < 28 ? 0xf08a30 : 0xff4040); return; }
    if (!t.out) return;
    for (let i = 0; i <= 28; i++) p.rect(x0 + ((t.x - x0) * i) / 28 - 1, y0 + ((t.y - y0) * i) / 28 - 1 + Math.sin(i + p.t * 0.4) * 2, 4, 3, i % 2 ? 0x18c0e0 : 0x0a7aa0);
    p.sprite('l_plugue', t.x, t.y, this.side > 0);
  }
}
