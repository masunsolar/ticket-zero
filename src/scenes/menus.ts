import { audio } from '../audio/audio';
import { DIFFICULTIES, newRun } from '../data/difficulty';
import { CLIENTS, LEVELS } from '../data/levels';
import { ACTION_NAMES, ACTIONS, input, keyLabel, padLabel, type Action } from '../input/input';
import { Konami } from '../input/konami';
import { persist, save } from '../save';
import { bar, Menu, UiScene, type MenuItem } from './base';

/** Volume e tremor: os mesmos itens aparecem nas opções e na pausa. */
export function optionItems(): MenuItem[] {
  const vol = (k: 'music' | 'sfx') => (d: number): void => {
    save[k] = Math.max(0, Math.min(10, save[k] + d));
    audio.volumes(); persist();
    if (k === 'sfx') audio.sfx('item');
  };
  const shake = (): void => { save.shake = !save.shake; persist(); };
  return [
    { label: () => `MÚSICA  ${bar(save.music)}`, side: vol('music'), hint: '← → AJUSTA' },
    { label: () => `EFEITOS ${bar(save.sfx)}`, side: vol('sfx'), hint: '← → AJUSTA' },
    { label: () => `TREMOR DE TELA: ${save.shake ? 'LIGADO' : 'DESLIGADO'}`, side: shake },
  ];
}

export class TitleScene extends UiScene {
  private menu!: Menu;
  private readonly code = new Konami();
  private konami = false;
  private flash = 0;
  private stage = 0;
  private bosses = false;
  constructor() { super('titulo'); }

  create(): void {
    this.setup('escritorio');
    this.konami = false;
    this.code.at = 0;
    this.stage = 0;
    this.main();
    audio.play('titulo');
  }
  private main(): void {
    this.menu = new Menu([
      { label: () => 'ABRIR CHAMADO', ok: () => { this.bosses = false; this.levels(); } },
      { label: () => 'CHEFES: OS CLIENTES', ok: () => this.clients(), hint: 'SÓ AS LUTAS DO CAPÍTULO DOS CLIENTES' },
      { label: () => 'OPÇÕES', ok: () => this.scene.start('opcoes') },
      { label: () => 'CONTROLES', ok: () => this.scene.start('controles') },
    ]);
  }
  /** Última fase que dá para escolher: o código libera todas até sair do título. */
  private get top(): number { return this.konami ? LEVELS.length - 1 : save.reached; }
  private levels(): void {
    if (this.top === 0) { this.difficulty(); return; }
    this.stage = 0;
    const pick = (d: number): void => { this.stage = (this.stage + d + this.top + 1) % (this.top + 1); };
    this.menu = new Menu([
      { label: () => `${LEVELS[this.stage].tag}: ${LEVELS[this.stage].name}`, side: pick, ok: () => this.difficulty(), hint: '← → ESCOLHE A FASE' },
      { label: () => 'VOLTAR', ok: () => this.main() },
    ]);
  }
  private clients(): void {
    this.bosses = true;
    const [first, last] = CLIENTS, n = last - first + 1;
    this.stage = first;
    this.menu = new Menu([
      { label: () => `${LEVELS[this.stage].tag}: ${LEVELS[this.stage].name}`, side: d => { this.stage = first + (this.stage - first + d + n) % n; }, ok: () => this.difficulty(), hint: '← → ESCOLHE O CLIENTE' },
      { label: () => 'VOLTAR', ok: () => this.main() },
    ]);
  }
  private difficulty(): void {
    this.menu = new Menu([
      ...DIFFICULTIES.map(d => ({ label: () => d.name, hint: d.desc, ok: () => this.start(d.id) })),
      { label: () => 'VOLTAR', ok: () => this.main() },
    ]);
    this.menu.at = 1;
  }
  private start(id: string): void {
    const run = newRun(DIFFICULTIES.find(d => d.id === id)!, this.konami, this.bosses);
    this.scene.start('cena', { n: this.stage, run, first: true });
  }

  protected frame(n: number): void {
    const p = this.p;
    let busy = this.code.at >= 8;
    for (const k of input.raw.splice(0)) {
      if (this.code.feed(k)) {
        this.konami = true;
        this.flash = 120;
        audio.sfx('konami');
        busy = true;
      }
      busy ||= this.code.at >= 9;
    }
    const m = input.menu();
    // B, A e os tiros fazem parte do código: não podem também acionar o menu.
    if (busy) m.ok = m.back = m.click = false;
    if (m.back) this.main();
    const y = 34 + Math.sin(p.t * 0.04) * 2;
    p.title('TICKET ZERO', 240, y, 5, this.flash > 0 && this.flash % 10 < 5 ? 0xfff27a : 0xf4f4f0, 0xe04848);
    p.text('847 CHAMADOS. 1 GRAMPEADOR. SEXTA, 17H59.', 240, y + 68, 0xf0a050);
    p.rect(0, 222, 480, 48, 0x283049); p.rect(0, 222, 480, 2, 0x8ab0c8);
    p.foot(`teo_f_r${Math.floor(p.t / 5) % 8}`, 70, 222);
    for (let i = 0; i < 3; i++) p.foot(`${['urg', 'foto', 'mex'][i]}_r${Math.floor(p.t / 4 + i * 3) % 8}`, 380 + i * 32, 222, true);
    p.rect(130, 122, 220, 84, 0x181420, 0.72);
    this.menu.draw(p, 240, 136, 17);
    if (this.flash > 0) { this.flash -= n; p.text('30 VIDAS + TODAS AS FASES! O RH NÃO VIU.', 240, 214, 0xfff27a); }
    else if (this.konami) p.text('♥ X 30  TODAS AS FASES', 240, 214, 0xe04848);
    p.text(`RECORDE ${save.hiscore}`, 240, 12, 0xd8dce8);
    if (!this.menu.items[this.menu.at].hint) p.text(`MOUSE OU SETAS ESCOLHEM  ${input.label('jump')} CONFIRMA`, 240, 256, 0x9aa0ae);
    this.menu.step(m);
  }
}

export class OptionsScene extends UiScene {
  private menu!: Menu;
  constructor() { super('opcoes'); }
  create(): void {
    this.setup('servidores');
    this.menu = new Menu([...optionItems(), { label: () => 'CONTROLES', ok: () => this.scene.start('controles') }, { label: () => 'VOLTAR', ok: () => this.scene.start('titulo') }]);
  }
  protected frame(): void {
    const m = input.menu();
    this.p.title('OPÇÕES', 240, 30, 3, 0xf4f4f0);
    this.p.rect(90, 92, 300, 112, 0x181420, 0.72);
    this.menu.draw(this.p, 240, 110, 19);
    if (m.back) { this.scene.start('titulo'); return; }
    this.menu.step(m);
  }
}

/** Remapeamento: três colunas (tecla 1, tecla 2, gamepad). */
export class ControlsScene extends UiScene {
  private row = 0;
  private col = 0;
  private waiting = 0;
  constructor() { super('controles'); }
  create(): void {
    this.setup('servidores');
    this.row = this.col = this.waiting = 0;
    this.events.once('shutdown', () => { input.capture = null; });
  }
  private listen(a: Action): void {
    this.waiting = 60 * 5;
    input.capture = (key, button) => {
      this.waiting = 0;
      if (key === 'Escape' && a !== 'pause') return;
      if (this.col === 2) { if (button !== null) { input.bindPad(a, button); audio.sfx('ok'); } } else if (key) { input.bindKey(this.col, a, key); audio.sfx('ok'); }
    };
  }
  protected frame(n: number): void {
    const p = this.p, rows = ACTIONS.length + 2;
    p.title('CONTROLES', 240, 14, 3, 0xf4f4f0);
    p.rect(30, 54, 420, 194, 0x181420, 0.78);
    ['TECLA 1', 'TECLA 2', 'GAMEPAD'].forEach((s, i) => p.text(s, 210 + i * 90, 66, 0xf0a050));
    ACTIONS.forEach((a, i) => {
      const y = 82 + i * 14;
      p.left(ACTION_NAMES[a], 44, y - 5, this.row === i ? 0xffffff : 0xd8dce8);
      for (let c = 0; c < 3; c++) {
        const on = this.row === i && this.col === c;
        if (on) p.rect(168 + c * 90, y - 7, 84, 13, this.waiting ? 0xf08a30 : 0xe04848);
        const s = c === 2 ? padLabel(input.pad[a]) : keyLabel(input.keys[c][a]);
        p.text(on && this.waiting ? 'APERTE...' : s, 210 + c * 90, y);
      }
    });
    ['RESTAURAR PADRÃO', 'VOLTAR'].forEach((s, i) => {
      const y = 222 + i * 15;
      if (this.row === ACTIONS.length + i) p.rect(180, y - 7, 120, 13, 0xe04848);
      p.text(s, 240, y);
    });
    p.left('MOUSE: ESQUERDO ATIRA, DIREITO ESPECIAL', 44, 201, 0x9aa0ae);
    p.text(this.waiting ? 'ESC CANCELA' : `${input.label('jump')} TROCA  ${input.label('pause')} VOLTA`, 240, 256, 0xfff27a);
    if (this.waiting) { this.waiting -= n; if (this.waiting <= 0) { this.waiting = 0; input.capture = null; } input.flush(); return; }
    const m = input.menu();
    if (m.back) { this.scene.start('titulo'); return; }
    if (m.y) { this.row = (this.row + m.y + rows) % rows; audio.sfx('menu'); }
    if (m.x) { this.col = (this.col + m.x + 3) % 3; audio.sfx('menu'); }
    if (m.click) {
      const r = Math.floor((m.my - 75) / 14), c = Math.floor((m.mx - 165) / 90);
      const foot = Math.floor((m.my - 215) / 15);
      if (r >= 0 && r < ACTIONS.length && c >= 0 && c < 3) { this.row = r; this.col = c; }
      else if ((foot === 0 || foot === 1) && Math.abs(m.mx - 240) < 60) this.row = ACTIONS.length + foot;
      else return;
    } else if (!m.ok) return;
    audio.sfx('ok');
    if (this.row < ACTIONS.length) this.listen(ACTIONS[this.row]);
    else if (this.row === ACTIONS.length) input.reset();
    else this.scene.start('titulo');
  }
}
