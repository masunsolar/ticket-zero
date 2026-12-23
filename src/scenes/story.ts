import { audio } from '../audio/audio';
import { CUTSCENES, type Shot } from '../data/cutscenes';
import { input } from '../input/input';
import { persist, save } from '../save';
import type { Run, Who } from '../sim/types';
import { wrap } from '../ui/painter';
import { UiScene } from './base';

export const NAMES: Record<Who, string> = { teo: 'TÉO', duda: 'DUDA (N2)', kaua: 'KAUÃ (ESTAGIÁRIO)', mae: 'IMPRESSORA-MÃE', valdemar: 'SEU VALDEMAR', prazo: 'DR. PRAZO', cliente: 'CLIENTE' };
/** Letras reveladas por passo na máquina de escrever. */
const TYPE = 0.6;

/** Toca a cutscene `n` e segue para a fase `n`, ou para os créditos depois da última. */
export class CutsceneScene extends UiScene {
  private n = 0;
  private run!: Run;
  private shot = 0;
  private line = 0;
  private chars = 0;
  private age = 0;
  constructor() { super('cena'); }

  create(d: { n: number; run: Run }): void {
    this.n = d.n; this.run = d.run;
    this.shot = 0;
    this.drift = 0;
    this.setup(CUTSCENES[d.n][0].bg);
    this.enter();
    audio.play('cena');
  }
  private get cur(): Shot { return CUTSCENES[this.n][this.shot]; }
  private enter(): void {
    this.line = this.chars = this.age = 0;
    this.theme(this.cur.bg);
    if (this.cur.sfx) audio.sfx(this.cur.sfx);
    if (this.cur.shake && save.shake) this.cameras.main.shake(350, 0.008);
  }
  private leave(): void {
    if (this.n >= CUTSCENES.length - 1) this.scene.start('creditos', { run: this.run });
    else this.scene.start('jogo', { level: this.n, run: this.run });
  }

  protected frame(n: number): void {
    const p = this.p, s = this.cur, [who, text] = s.lines[this.line];
    this.age += n;
    const before = Math.floor(this.chars);
    this.chars = Math.min(text.length, this.chars + n * TYPE);
    if (Math.floor(this.chars) > before && before % 3 === 0) audio.sfx('letra');

    p.rect(0, 176, 480, 94, 0x181420);
    for (const a of s.actors) {
      const f = a.anim ? `${a.anim}${Math.floor(this.age / 6) % 8}` : a.f;
      const x = a.x + Math.max(-90, Math.min(90, (a.walk ?? 0) * this.age));
      p.big(f, x, a.y, a.n ?? 1, a.flip);
    }
    if (s.title) { p.rect(0, 14, 480, 20, 0x181420, 0.75); p.text(s.title, 240, 24, 0xfff27a); }
    // Faixas de cinema.
    p.rect(0, 0, 480, 10, 0x000000);
    p.panel(12, 186, 456, 62);
    p.rect(18, 192, 50, 50, 0x9aa0ae);
    p.sprite(`ret_${who}`, 43, 217);
    p.left(NAMES[who], 78, 191, 0xf0a050);
    wrap(text, 62).reduce((left, l, i) => { if (left > 0) p.left(l.slice(0, left), 78, 206 + i * 13); return left - l.length - 1; }, Math.floor(this.chars));
    const done = this.chars >= text.length;
    if (done && p.t % 40 < 25) p.text('↓', 458, 238, 0xfff27a);
    p.text(`${input.label('jump')} AVANÇA   ${input.label('pause')} PULA A CENA`, 240, 260, 0x9aa0ae);

    const m = input.menu();
    if (m.back) { this.leave(); return; }
    if (!m.ok && !m.click) return;
    if (!done) { this.chars = text.length; return; }
    this.chars = 0;
    if (++this.line < s.lines.length) return;
    if (++this.shot >= CUTSCENES[this.n].length) { this.shot--; this.line--; this.leave(); return; }
    this.enter();
  }
}

export const clock = (steps: number): string => {
  const s = Math.floor(steps / 60);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export class CreditsScene extends UiScene {
  private y = 0;
  private lines: [string, number][] = [];
  constructor() { super('creditos'); }
  create(d: { run: Run }): void {
    const r = d.run, st = r.stats;
    this.drift = 0.6;
    this.setup('diretoria');
    this.y = 270;
    const record = r.score > save.hiscore;
    if (record) save.hiscore = r.score;
    save.finished = true;
    persist();
    const Y = 0xf0a050, W = 0xf4f4f0;
    this.lines = [
      ['TICKET ZERO', 0xfff27a], ['', W], ['RELATÓRIO DE ATENDIMENTO', Y],
      [`NÍVEL: ${r.diff.name}${r.konami ? ' + 30 VIDAS' : ''}`, W],
      [`TEMPO DE ATENDIMENTO: ${clock(st.steps)}`, W],
      [`CHAMADOS ENCERRADOS: ${st.kills}`, W],
      [`GRAMPOS E AFINS: ${st.shots}`, W],
      [`PRECISÃO: ${st.shots ? Math.min(100, Math.round((st.hits / st.shots) * 100)) : 0}%`, W],
      [`VEZES QUE O TÉO CAIU: ${st.deaths}`, W],
      [`CONTINUES: ${st.continues}`, W],
      [`PONTOS: ${r.score}${record ? '  NOVO RECORDE!' : ''}`, 0xfff27a], ['', W],
      ['ELENCO', Y], ['TÉO: O SUPORTE', W], ['DUDA: A VOZ DA RAZÃO', W], ['KAUÃ: O MOTIVO', W], ['IMPRESSORA-MÃE: ELA MESMA', W],
      ['SEU VALDEMAR: NÃO MEXEU EM NADA', W], ['DR. PRAZO: JÁ FOI EMBORA', W], ['', W],
      ['ARTE, SOM E CÓDIGO', Y], ['CADA PIXEL E CADA NOTA', W], ['FORAM GERADOS POR CÓDIGO', W], ['', W],
      ['NENHUMA IMPRESSORA FOI FERIDA.', W], ['ALGUMAS MERECIAM.', W], ['', W], ['', W],
      ['OBRIGADO POR LIGAR PARA O SUPORTE.', 0xfff27a], ['SEU CHAMADO É MUITO IMPORTANTE.', 0xfff27a],
    ];
    audio.play('creditos');
  }
  protected frame(n: number): void {
    const p = this.p, m = input.menu(), end = 120 - (this.lines.length - 2) * 16;
    this.y = Math.max(end, this.y - n * (m.any ? 6 : 0.45));
    p.rect(90, 0, 300, 270, 0x181420, 0.75);
    this.lines.forEach(([s, c], i) => { const y = this.y + i * 16; if (s && y > -10 && y < 280) p.text(s, 240, y, c); });
    p.foot(`teo_f_r${Math.floor(p.t / 6) % 8}`, 45, 250);
    p.foot(`duda_f_r${Math.floor(p.t / 6 + 3) % 8}`, 435, 250);
    if (this.y <= end) {
      p.text(`${input.label('jump')} VOLTA AO TÍTULO`, 240, 258, p.t % 40 < 25 ? 0xffffff : 0x9aa0ae);
      if (m.ok || m.click || m.back) this.scene.start('titulo');
    } else if (m.back) this.scene.start('titulo');
  }
}
