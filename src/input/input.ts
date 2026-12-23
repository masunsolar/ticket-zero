import { persist, save } from '../save';
import { noInput, type Input } from '../sim/types';

export const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'fire', 'lock', 'pause'] as const;
export type Action = (typeof ACTIONS)[number];
export const ACTION_NAMES: Record<Action, string> = {
  left: 'ESQUERDA', right: 'DIREITA', up: 'CIMA', down: 'BAIXO', jump: 'PULAR', fire: 'ATIRAR', lock: 'MIRAR PARADO', pause: 'PAUSA',
};
const KEYS: [Record<Action, string>, Record<Action, string>] = [
  { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', jump: 'KeyX', fire: 'KeyZ', lock: 'KeyC', pause: 'Escape' },
  { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'KeyG', fire: 'KeyF', lock: 'KeyH', pause: 'KeyP' },
];
/** Atalhos do jogador 1 além das teclas remapeáveis. O J deixa atirar com a mão que não está no WASD. */
const EXTRA: Partial<Record<Action, string>> = { jump: 'Space', fire: 'KeyJ' };
const PAD: Record<Action, number> = { left: 14, right: 15, up: 12, down: 13, jump: 0, fire: 2, lock: 5, pause: 9 };
const RAW: Record<string, string> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', KeyB: 'B', KeyA: 'A',
  'T:up': 'U', 'T:down': 'D', 'T:left': 'L', 'T:right': 'R', 'T:fire': 'B', 'T:jump': 'A' };
const RAW_PAD: Record<number, string> = { 12: 'U', 13: 'D', 14: 'L', 15: 'R', 1: 'B', 0: 'A' };
const LABELS: Record<string, string> = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'ESPAÇO', Escape: 'ESC', Enter: 'ENTER',
  ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT DIR', ControlLeft: 'CTRL', ControlRight: 'CTRL DIR', AltLeft: 'ALT', Tab: 'TAB', Backspace: 'APAGAR',
};
const PAD_LABELS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', '↑', '↓', '←', '→'];

export const keyLabel = (code: string): string => LABELS[code] ?? code.replace(/^(Key|Digit|Numpad)/, '').toUpperCase().slice(0, 10);
export const padLabel = (b: number): string => PAD_LABELS[b] ?? `BOTÃO ${b}`;

/** O mapeamento vem do localStorage, que pode estar incompleto ou adulterado. */
const complete = (m: Partial<Record<Action, unknown>> | null | undefined, type: 'string' | 'number'): boolean =>
  !!m && ACTIONS.every(a => typeof m[a] === type);

const TOUCH_LABELS: Record<Action, string> = { left: '←', right: '→', up: '↑', down: '↓', jump: 'A', fire: 'B', lock: 'MIRA', pause: 'II' };
/**
 * Entrada única para o jogo inteiro: os ouvintes são registrados uma vez e nunca por cena,
 * então reiniciar fases não acumula listeners.
 * Um toque rápido fica retido (latch) até um passo da simulação consumi-lo, mesmo se a tecla
 * já foi solta: nenhum pulo se perde em telas acima de 60 Hz.
 */
class InputManager {
  keys = save.keys?.every(k => complete(k, 'string')) ? save.keys : structuredClone(KEYS);
  pad = complete(save.pad, 'number') ? save.pad! : { ...PAD };
  usingPad = false;
  usingTouch = false;
  /** Teclas brutas em ordem, para o código Konami. */
  readonly raw: string[] = [];
  /** Recebe a próxima tecla ou botão na tela de remapeamento. */
  capture: ((key: string | null, button: number | null) => void) | null = null;
  coop = false;
  private down = new Set<string>();
  private latch = new Set<string>();

  constructor() {
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey) return;
      if (/^(Arrow|Space|Tab|Enter|F[23]$)/.test(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.usingPad = this.usingTouch = false;
      this.press(e.code);
    });
    window.addEventListener('keyup', e => this.down.delete(e.code));
    // Sem isto, trocar de janela com uma tecla apertada deixaria o Téo correndo sozinho.
    window.addEventListener('blur', () => this.down.clear());
  }

  /** Também usado pelos controles de toque, com códigos "T:ação". */
  press(code: string): void {
    if (this.capture && !code.startsWith('T:')) { const c = this.capture; this.capture = null; c(code, null); return; }
    this.down.add(code);
    this.latch.add(code);
    const r = RAW[code];
    if (r && this.raw.length < 32) this.raw.push(r);
    else if (this.raw.length < 32 && !code.startsWith('T:')) this.raw.push('?');
  }
  release(code: string): void { this.down.delete(code); }

  /** Gamepads não geram eventos: precisam ser lidos uma vez por frame. */
  poll(): void {
    let pads: (Gamepad | null)[] = [];
    try { pads = navigator.getGamepads?.() ?? []; } catch { return; } // bloqueado por política do navegador
    pads.forEach((g, n) => {
      if (!g || n > 1) return;
      // Direções são tratadas junto com o analógico, para um não desfazer o outro.
      g.buttons.forEach((b, i) => { if (i < 12 || i > 15) this.padState(n, i, b.pressed); });
      this.padAxis(n, 14, 15, g.axes[0] ?? 0, g);
      this.padAxis(n, 12, 13, g.axes[1] ?? 0, g);
    });
  }
  private padAxis(n: number, neg: number, pos: number, v: number, g: Gamepad): void {
    this.padState(n, neg, v < -0.45 || !!g.buttons[neg]?.pressed);
    this.padState(n, pos, v > 0.45 || !!g.buttons[pos]?.pressed);
  }
  private padState(n: number, i: number, on: boolean): void {
    const code = `P${n}:${i}`;
    if (!on) { this.down.delete(code); return; }
    if (this.down.has(code)) return;
    this.usingPad = true; this.usingTouch = false;
    if (this.capture) { const c = this.capture; this.capture = null; this.down.add(code); c(null, i); return; }
    this.down.add(code);
    this.latch.add(code);
    if (RAW_PAD[i]) this.raw.push(RAW_PAD[i]);
  }

  private is(set: Set<string>, player: number, a: Action): boolean {
    if (set.has(this.keys[player][a])) return true;
    if (player === 0) {
      const extra = EXTRA[a], wasd = this.keys[1][a];
      if (extra && set.has(extra) && this.free(extra)) return true;
      // Sozinho, as teclas do jogador 2 (WASD) também valem para o Téo.
      if (!this.coop && set.has(wasd) && this.free(wasd, true)) return true;
    }
    if (player === 0 && set.has(`T:${a}`)) return true;
    // Um controle só em co-op: fica com o jogador 2 e o teclado com o 1.
    const solo = this.coop && !navigator.getGamepads?.()[1];
    const n = !this.coop ? 0 : solo ? (player === 1 ? 0 : -1) : player;
    return n >= 0 && set.has(`P${n}:${this.pad[a]}`);
  }

  /** Um atalho só vale se a tecla não foi escolhida para outra coisa em CONTROLES. */
  private free(code: string, second = false): boolean {
    return !ACTIONS.some(a => this.keys[0][a] === code || (!second && this.keys[1][a] === code));
  }

  private readonly bufs = [noInput(), noInput()];
  /** Comandos de um jogador para um passo. Chame endStep() depois de ler todos. */
  read(player: number): Input {
    const i = this.bufs[player];
    const on = (a: Action): boolean => this.is(this.down, player, a) || this.is(this.latch, player, a);
    i.x = (on('right') ? 1 : 0) - (on('left') ? 1 : 0);
    i.y = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
    i.jump = on('jump'); i.fire = on('fire'); i.lock = on('lock');
    i.jumpPressed = this.is(this.latch, player, 'jump');
    i.firePressed = this.is(this.latch, player, 'fire');
    return i;
  }
  endStep(): void { this.latch.clear(); }
  pausePressed(): boolean { return this.is(this.latch, 0, 'pause') || this.is(this.latch, 1, 'pause') || this.latch.has('Enter'); }

  /**
   * Navegação de menus. Setas, Enter e Esc valem sempre, mesmo depois de um remapeamento ruim.
   */
  menu(): { x: number; y: number; ok: boolean; back: boolean; any: boolean } {
    const l = this.latch, p = (a: Action): boolean => this.is(l, 0, a) || this.is(l, 1, a) || l.has(`P0:${PAD[a]}`);
    const r = {
      x: (p('right') || l.has('ArrowRight') ? 1 : 0) - (p('left') || l.has('ArrowLeft') ? 1 : 0),
      y: (p('down') || l.has('ArrowDown') ? 1 : 0) - (p('up') || l.has('ArrowUp') ? 1 : 0),
      ok: l.has('Enter') || l.has('Space') || p('jump') || p('fire'),
      back: p('pause') || l.has('Escape') || l.has('Backspace') || l.has('P0:1') || l.has('T:pause'),
      any: l.size > 0,
    };
    l.clear();
    return r;
  }
  hit(code: string): boolean { return this.latch.delete(code); }
  flush(): void { this.latch.clear(); this.raw.length = 0; }

  label(a: Action): string { return this.usingTouch ? TOUCH_LABELS[a] : this.usingPad ? padLabel(this.pad[a]) : keyLabel(this.keys[0][a]); }
  /** Troca {pulo}, {tiro}... pelos controles atuais. */
  fill(s: string): string {
    const keyboard = !this.usingPad && !this.usingTouch;
    const l = (a: Action): string => {
      const extra = EXTRA[a];
      return this.label(a) + (keyboard && extra && this.free(extra) ? `/${keyLabel(extra)}` : '');
    };
    const four = (k: Record<Action, string>): string => (['left', 'right', 'up', 'down'] as const).map(a => keyLabel(k[a])).join('');
    const wasd = !this.coop && (['left', 'right', 'up', 'down'] as const).every(a => this.free(this.keys[1][a], true));
    return s.replace('{pulo}', l('jump')).replace('{tiro}', l('fire')).replace('{mira}', l('lock'))
      .replace('{mover}', keyboard ? four(this.keys[0]) + (wasd ? ` OU ${keyLabel(this.keys[1].up)}${keyLabel(this.keys[1].left)}${keyLabel(this.keys[1].down)}${keyLabel(this.keys[1].right)}` : '') : 'DIRECIONAL');
  }

  /** Grava a nova tecla; se já era de outra ação do mesmo jogador, as duas trocam de lugar. */
  bindKey(player: number, a: Action, code: string): void { swap(this.keys[player], a, code); this.store(); }
  bindPad(a: Action, b: number): void { swap(this.pad, a, b); this.store(); }
  reset(): void { this.keys = structuredClone(KEYS); this.pad = { ...PAD }; this.store(); }
  private store(): void { save.keys = this.keys; save.pad = this.pad; persist(); }
}
export function swap<V>(map: Record<Action, V>, a: Action, v: V): void {
  const other = ACTIONS.find(o => o !== a && map[o] === v);
  if (other) map[other] = map[a];
  map[a] = v;
}
export const input = new InputManager();
