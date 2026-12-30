import type { Painter } from '../types';
import type { World } from '../world';
import { box } from './base';
import { Cliente, type TaskId } from './cliente';

const RIG = 56;

/**
 * Cliente 4. A Gestora do "Era Pra Ontem", em três estágios: a pé, em cima do analisador e com o
 * analisador em curto. O equipamento bloqueia tiros: é preciso acertar a passageira.
 */
export class Gestora extends Cliente {
  readonly name = 'A GESTORA DO "ERA PRA ONTEM"';
  readonly quote = 'RELATÓRIO, ETIQUETA, CONVÊNIO E INTERFACEAMENTO. FAZ PRA MIM?';
  readonly who = 'gestora';
  protected readonly lines = ['O RELATÓRIO É SIMPLES: TUDO, POR DIA, DESDE SEMPRE.', 'O CONVÊNIO MUDOU A TABELA. DE NOVO. JÁ ATUALIZOU?', 'INTERFACEAR É SÓ PLUGAR O CABO, NÉ?', 'EU MANDEI O PEDIDO AGORA. ERA PRA ONTEM.'];
  protected readonly order = [
    ['laudos', 'etiqueta', 'faz', 'convenio', 'corre'],
    ['tubos', 'barras', 'erros', 'etiqueta', 'bug'],
    ['centrifuga', 'interface', 'tubos', 'faz', 'convenio'],
  ];
  protected readonly plats = [[4, 4], [14, 4]] as const;
  protected readonly tasks: readonly TaskId[] = ['laudos', 'amostras', 'leitor'];
  protected readonly cries = { laudos: 'CADÊ O RELATÓRIO?', etiqueta: 'E AS ETIQUETAS?', faz: 'FAZ PRA MIM?', convenio: 'E O CONVÊNIO?', corre: 'ERA PRA ONTEM!', bug: 'O SISTEMA QUE FEZ', tubos: 'PROCESSA TUDO!', barras: 'LÊ O CÓDIGO!', centrifuga: 'MAIS RÁPIDO!', interface: 'É SÓ PLUGAR O CABO!', erros: 'QUE JANELA É ESSA?', pilhas: 'FALTOU ESTES', analisador: 'TRAZ O ANALISADOR!' };
  private rig = 0;
  private low = false;
  private bars: { x: number; w: number }[] = [];
  private readonly machine = box(84, RIG, false, true);

  constructor(w: World, bx: number, by: number) {
    super(w, 310, bx, by, 24, 52);
    this.machine.on = false;
    this.boxes.push(this.machine);
  }
  protected override onStage(w: World): void {
    if (this.stage === 2) { w.say(this.who, 'CHEGA! VOU INTERFACEAR ESSE ANALISADOR EU MESMA!'); this.marks = []; }
    else w.say('duda', 'O ANALISADOR ENTROU EM CURTO. CUIDADO COM A CENTRÍFUGA, ELA CUSPIU A TAMPA!');
  }
  protected override setup(w: World): void { super.setup(w); if (this.stage === 2) this.mount(w, 65); }
  /** Ela sobe para o canto enquanto a máquina desce do teto. Quem estiver embaixo é empurrado para fora. */
  protected override changing(w: World, t: number): void {
    if (this.stage === 2 && t === 1) this.go('analisador');
    super.changing(w, t);
    if (this.stage === 2 && t < 65) this.mount(w, t);
    this.sync();
  }
  private mount(w: World, t: number): void {
    this.side = 1;
    this.x = t < 65 ? this.x + (this.bx + 416 - this.x) * 0.08 : this.bx + 416;
    this.rig = Math.min(RIG, t * 1.2);
    this.y = this.floor - this.rig;
    for (const p of w.players) if (p.alive && p.x > this.bx + 350) p.x = Math.max(this.bx + 350, p.x - 4);
    if (t === 50) { w.shake(6); w.sfx('prensa'); }
    if (t >= 50) this.machine.on = true;
    this.sync();
  }
  protected override sync(): void {
    super.sync();
    if (!this.machine) return; // chamado uma vez pelo construtor da base
    this.machine.x = this.bx + 416; this.machine.y = this.floor;
  }

  protected override update(w: World): void {
    super.update(w);
    if (this.stage > 2 && w.tick % 30 === 0) w.burst(this.bx + 440, this.floor - RIG, 'fumaca', 3, 1);
  }
  protected attack(w: World): void {
    const hard = this.stage > 2, k = this.t - 40, p = w.near(this.x);
    switch (this.state) {
      case 'interface': // o cabo corta as colunas e varre uma faixa junto: ache o vão e pule, depois ache o vão e deite
        if (this.t === 1 || this.t === 96) {
          const first = this.t === 1, o = { warn: 64, hold: 14, color: 0x18c0e0, sfx: 'choque' };
          this.cols([50, 160, 270].map(x => x + (first ? 0 : 55)), 16, o);
          this.zone({ x: this.bx, w: 370, ...(first ? { y: this.floor - 12, h: 12, tip: 'PULE NO VÃO' } : { y: this.floor - 60, h: 44, tip: 'DEITE NO VÃO' }), ...o });
        }
        if (this.t > 185) this.go('espera');
        break;
      case 'etiqueta':
        if (k === 0) this.low = w.rng.next() < 0.5;
        if (k >= 0 && k % 40 === 0 && k < 160) {
          this.low = !this.low;
          for (let i = 0; i < 2; i++) w.foeShot('etiqueta', (this.rig ? this.bx + 366 : this.x - this.side * 18) + i * 16, this.floor - (this.low ? 7 : 20), -this.side * 2.8, 0);
          w.sfx('papel');
        }
        if (k > 190) this.go('espera');
        break;
      case 'convenio':
        if (k >= 0 && k % 34 === 0 && k < 102) { this.marks = [-120, -60, 0, 60, 120].filter((_, i) => i !== (k / 34 + this.stage) % 5).map(d => p.x + d); w.sfx('tique'); }
        if (k >= 0 && k % 34 === 26 && k < 102) for (const x of this.marks) w.foeShot('guia', x, 58, 0, 1.6);
        if (k > 132) this.go('espera');
        break;
      case 'corre': this.dash(w, 5.5); break;
      case 'tubos':
        if (this.t === 1) this.marks = [0, 1, 2, 3, 4].map(i => Math.max(this.bx + 16, Math.min(this.bx + 360, p.x - 130 + i * 65)));
        if (k >= 0 && k % 10 === 0 && k < 50) { w.lob('tubo', this.bx + 390, this.floor - RIG - 6, this.marks[k / 10], this.floor, hard ? 48 : 60); w.sfx('tinta'); }
        if (k > 110) this.go('espera');
        break;
      case 'barras': {
        // Código de barras: linhas finas avisam, depois viram luz. Os vãos têm no mínimo 34 px.
        const turns = hard ? 2 : 1, c = this.t % 90, turn = Math.floor(this.t / 90);
        if (this.t === 1 || (c === 0 && turn < turns)) {
          const off = w.rng.range(0, 50);
          this.bars = Array.from({ length: 6 }, (_, i) => ({ x: this.bx + 8 + off + i * 56, w: [8, 16, 12][i % 3] })).filter(b => b.x < this.bx + 360);
          w.sfx('leitor');
        }
        if (turn < turns && c === 58) { w.sfx('laser'); w.shake(2); }
        if (turn < turns && c >= 58 && c < 74) for (const b of this.bars) w.hurtRect(b.x, 48, b.w, this.floor - 48);
        if (this.t > turns * 90) this.go('espera');
        break;
      }
      case 'centrifuga':
        if (this.t === 1) w.sfx('carrega');
        if (k >= 0 && k % 36 === 0 && k < 144) {
          for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + k * 0.007; w.foeShot('amostra', this.bx + 390, this.floor - RIG - 8, Math.cos(a) * 1.8, Math.sin(a) * 1.8); }
          w.sfx('tinta');
        }
        if (k > 170) this.go('espera');
        break;
    }
  }

  protected body(p: Painter, _w: World, f: boolean): void {
    if (this.rig) {
      const y = this.machine.on ? this.floor : 48 + Math.min(1, this.t / 50) ** 2 * (this.floor - 48);
      p.foot(this.stage > 2 && p.t % 14 < 7 ? 'l_analisador1' : 'l_analisador0', this.bx + 416, y + 1);
      p.sprite(`l_rotor${Math.floor(p.t / (this.state === 'centrifuga' ? 2 : 8)) % 2}`, this.bx + 390, y - RIG - 3);
    }
    const run = this.state === 'corre' && this.t >= 40;
    p.foot(run ? `gestora_r${Math.floor(p.t / 3) % 8}` : this.state === 'espera' ? 'gestora_idle' : this.state === 'analisador' ? 'gestora_ergue' : 'gestora_aponta', this.x, this.y, this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const s = this.state, k = this.t - 40;
    if (s === 'corre' && k < 0 && p.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
    if (s === 'analisador' && this.t < 50) { this.warn(p, this.bx + 416); if (p.t % 8 < 5) p.rect(this.bx + 374, this.floor - 3, 84, 3, 0xff5050); }
    if (s === 'etiqueta' && k < 0) this.warn(p, (this.rig ? this.bx + 362 : this.x - this.side * 26), this.floor - 30);
    if (s === 'tubos' && k < 60) for (const x of this.marks) this.warn(p, x);
    if (s === 'convenio' && k >= 0 && k % 34 < 26 && k < 102) for (const x of this.marks) this.warn(p, x, 62);
    if (s === 'barras' && this.bars.length) {
      const c = this.t % 90;
      for (const b of this.bars) {
        if (c < 58) { if (p.t % 6 < 4) p.rect(b.x + b.w / 2 - 1, 48, 1 + (c > 40 ? 2 : 0), this.floor - 48, 0xff4040, 0.8); }
        else if (c < 74) { p.rect(b.x, 48, b.w, this.floor - 48, 0xe04848); p.rect(b.x + 3, 48, b.w - 6, this.floor - 48, 0xffffff); }
      }
    }
  }
}
