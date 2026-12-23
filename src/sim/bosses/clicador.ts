import type { Painter } from '../types';
import type { World } from '../world';
import { Cliente, type TaskId } from './cliente';

const EXAMS = ['HEMOGRAMA', 'GLICOSE', 'COLESTEROL', 'UREIA', 'CREATININA', 'TSH'];

/** Cliente 3. Doutor Cliquei-em-Tudo: 40 janelas, cadastro apagado e o rei dos bugs impossíveis. */
export class Clicador extends Cliente {
  readonly name = 'DOUTOR CLIQUEI-EM-TUDO';
  readonly quote = 'SUMIU TUDO SOZINHO. CADASTRA OS EXAMES DE NOVO PRA MIM?';
  readonly who = 'clicador';
  protected readonly lines = ['PERGUNTOU SE EU TINHA CERTEZA. EU SEMPRE TENHO CERTEZA.', 'EU SÓ CLIQUEI EM "SIM PARA TODOS". QUATRO VEZES.', 'NÃO FIZ NADA. INCLUSIVE TENHO TRÊS DOUTORADOS.', 'ESSE BOTÃO VERMELHO SEMPRE ESTEVE AÍ?'];
  protected readonly order = [['cliques', 'bug', 'janelas', 'apagar', 'faz', 'bug', 'corre'], ['apagar', 'bug', 'cliques', 'janelas', 'bug', 'faz', 'corre', 'erros', 'bug', 'laudos']];
  protected readonly tasks: readonly TaskId[] = ['amostras', 'laudos'];
  protected readonly cries = { cliques: 'CLICA AQUI... E AQUI', bug: 'JURO QUE NÃO FIZ NADA', janelas: 'ABRIU UMAS 40 JANELAS', apagar: 'EXCLUIR? SIM!', faz: 'REFAZ O CADASTRO?', corre: 'VOU CHAMAR ALGUÉM!', erros: 'O QUE DIZ? NÃO LI', laudos: 'ISSO É MEU?' };
  private low = false;
  private exam = 0;

  constructor(w: World, bx: number, by: number) { super(w, 95, bx, by, 24, 56); }
  protected override onStage(w: World): void { w.say(this.who, 'APARECEU "FORMATAR". PARECIA IMPORTANTE, ENTÃO EU CLIQUEI!'); }

  /** Faixa do cadastro que será apagada: a de baixo se pula, a de cima se passa deitado. */
  private get band(): [y: number, h: number] { return this.low ? [this.floor - 24, 24] : [this.floor - 70, 56]; }

  protected attack(w: World): void {
    const s2 = this.stage > 1, k = this.t - 40, p = w.near(this.x);
    switch (this.state) {
      case 'cliques': {
        const n = s2 ? 7 : 5, c = k % 34;
        if (k >= 0 && c === 0 && k / 34 < n) this.marks = [p.x, p.y - 13];
        if (k >= 0 && c === 27 && k / 34 < n) { w.hurtRect(this.marks[0] - 14, this.marks[1] - 14, 28, 28); w.burst(this.marks[0], this.marks[1], 'faisca', 8); w.sfx('clique'); }
        if (k > 34 * n) this.go('espera');
        break;
      }
      case 'janelas': // 40 de verdade: uma a cada 4 passos, com uma coluna livre que anda devagar
        if (k >= 0 && k < 160 && k % 4 === 0) {
          const safe = this.lane(k);
          let x = this.bx + w.rng.range(14, 466);
          if (Math.abs(x - safe) < 34) x = safe + (x < safe ? -34 : 34) + w.rng.range(-4, 4);
          w.foeShot('popup', x, 58, 0, s2 ? 2 : 1.6);
          if (k % 12 === 0) w.sfx('erro');
        }
        if (k > 210) this.go('espera');
        break;
      case 'apagar': {
        const again = 110;
        if (this.t === 1) { this.low = w.rng.next() < 0.5; this.exam = Math.floor(w.rng.next() * EXAMS.length); w.sfx('carrega'); }
        if (this.t === again) { this.low = !this.low; this.exam = (this.exam + 1) % EXAMS.length; w.sfx('carrega'); }
        const c = this.t < again ? this.t : this.t - again;
        if (c === 60) { w.sfx('laser'); w.shake(3); }
        if (c >= 60 && c < 76) w.hurtRect(this.bx, this.band[0], 480, this.band[1]);
        if (this.t > (s2 ? again + 90 : 90)) this.go('espera');
        break;
      }
      case 'corre': this.dash(w, 4.8); break;
    }
  }
  private lane(k: number): number { return this.bx + 240 + Math.sin(k * 0.018 + this.side) * 130; }

  protected body(p: Painter, _w: World, f: boolean): void {
    const run = this.state === 'corre' && this.t >= 40;
    p.foot(run ? `clicador_r${Math.floor(p.t / 3) % 8}` : this.state === 'espera' ? 'clicador_idle' : this.state === 'bug' || this.state === 'apagar' ? 'clicador_ergue' : 'clicador_aponta', this.x, this.y, this.side > 0, f);
  }
  protected override fx(p: Painter): void {
    const k = this.t - 40, c = k % 34;
    if (this.state === 'corre' && k < 0 && p.t % 8 < 4) p.rect(this.bx, this.floor - 3, 480, 2, 0xff5050, 0.7);
    if (this.state === 'cliques' && k >= 0 && this.marks.length === 2 && c < 30) {
      const [x, y] = this.marks, r = 14 + Math.max(0, 27 - c) * 0.8, col = c < 27 ? 0xff5050 : 0xffffff;
      p.rect(x - r, y - r, r * 2, 1, col); p.rect(x - r, y + r, r * 2, 1, col); p.rect(x - r, y - r, 1, r * 2, col); p.rect(x + r, y - r, 1, r * 2, col);
      p.sprite('l_cursor', x + 5, y + 8 - (c < 27 ? 4 : 0));
    }
    if (this.state === 'janelas' && k < 160) {
      if (k < 0 && p.t % 10 < 7) p.rect(this.lane(0) - 24, 50, 48, this.floor - 50, 0x50c070, 0.25);
      p.text(`JANELAS: ${Math.max(0, Math.min(40, Math.floor(k / 4) + 1))}`, this.x, this.y - 76, 0xfff27a);
    }
    if (this.state === 'apagar') {
      const t = this.t < 110 ? this.t : this.t - 110, [y, h] = this.band;
      if (t < 60) { p.rect(this.bx, y, 480, h, 0x3a7bd5, p.t % 10 < 6 ? 0.45 : 0.25); p.text(`EXCLUIR ${EXAMS[this.exam]}`, this.bx + 240, y + h / 2, 0xffffff); }
      else if (t < 76) { p.rect(this.bx, y, 480, h, 0xffffff, 0.6); p.rect(this.bx, y + h / 2 - 1, 480, 3, 0xe04848); }
    }
  }
}
