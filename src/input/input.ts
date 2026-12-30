import { persist, save } from '../save';
import { VIEW_H, VIEW_W } from '../sim/const';
import { noInput, type Input } from '../sim/types';

export const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'fire', 'special', 'lock', 'pause'] as const;
export type Action = (typeof ACTIONS)[number];
export const ACTION_NAMES: Record<Action, string> = {
  left: 'ESQUERDA', right: 'DIREITA', up: 'CIMA', down: 'BAIXO', jump: 'PULAR', fire: 'ATIRAR', special: 'ESPECIAL', lock: 'MIRAR PARADO', pause: 'PAUSA',
};
/** Duas teclas por ação: setas ou WASD, à escolha. */
const KEYS: [Record<Action, string>, Record<Action, string>] = [
  { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', jump: 'KeyX', fire: 'KeyZ', special: 'KeyV', lock: 'KeyC', pause: 'Escape' },
  { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'Space', fire: 'KeyJ', special: 'KeyK', lock: 'ShiftLeft', pause: 'KeyP' },
];
const PAD: Record<Action, number> = { left: 14, right: 15, up: 12, down: 13, jump: 0, fire: 2, special: 3, lock: 5, pause: 9 };
const RAW: Record<string, string> = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', KeyW: 'U', KeyS: 'D', KeyD: 'R', KeyB: 'B', KeyA: 'A',
  'T:up': 'U', 'T:down': 'D', 'T:left': 'L', 'T:right': 'R', 'T:fire': 'B', 'T:jump': 'A' };
const RAW_PAD: Record<number, string> = { 12: 'U', 13: 'D', 14: 'L', 15: 'R', 1: 'B', 0: 'A' };
const LABELS: Record<string, string> = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'ESPAÇO', Escape: 'ESC', Enter: 'ENTER',
  ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT DIR', ControlLeft: 'CTRL', ControlRight: 'CTRL DIR', AltLeft: 'ALT', Tab: 'TAB', Backspace: 'APAGAR',
};
const PAD_LABELS = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', '↑', '↓', '←', '→'];

export const keyLabel = (code: string): string => LABELS[code] ?? code.replace(/^(Key|Digit|Numpad)/, '').toUpperCase().slice(0, 10);
export const padLabel = (b: number): string => PAD_LABELS[b] ?? `BOTÃO ${b}`;

export interface MenuInput { x: number; y: number; ok: boolean; back: boolean; any: boolean; click: boolean; mx: number; my: number }

/** O mapeamento vem do save (cookie), que pode estar incompleto ou adulterado. */
const complete = (m: Partial<Record<Action, unknown>> | null | undefined, type: 'string' | 'number'): boolean =>
  !!m && ACTIONS.every(a => typeof m[a] === type);

const TOUCH_LABELS: Record<Action, string> = { left: '←', right: '→', up: '↑', down: '↓', jump: 'A', fire: 'B', special: 'ESP', lock: 'MIRA', pause: 'II' };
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
  /** Liga no clique e desliga ao atirar por teclado, gamepad ou toque. */
  usingMouse = false;
  /** Cursor em pixels da tela do jogo. */
  mx = 0;
  my = 0;
  private down = new Set<string>();
  private latch = new Set<string>();

  constructor() {
    window.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey) return;
      if (/^(Arrow|Space|Tab|Enter|F[23]$)/.test(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.usingPad = this.usingTouch = false;
      if (this.keys.some(k => k.fire === e.code || k.special === e.code)) this.usingMouse = false;
      this.press(e.code);
    });
    window.addEventListener('keyup', e => this.down.delete(e.code));
    // Só o mouse de verdade: o toque tem botões próprios.
    const move = (e: PointerEvent): void => {
      const r = document.querySelector('canvas')?.getBoundingClientRect();
      if (e.pointerType !== 'mouse' || !r) return;
      this.mx = ((e.clientX - r.left) / r.width) * VIEW_W;
      this.my = ((e.clientY - r.top) / r.height) * VIEW_H;
    };
    window.addEventListener('pointermove', move);
    // mousedown, e não pointerdown: só ele avisa de um segundo botão com o primeiro ainda apertado.
    window.addEventListener('mousedown', e => {
      if (this.usingTouch || (e.button !== 0 && e.button !== 2)) return;
      this.usingPad = false; this.usingMouse = true;
      this.down.add(`M${e.button}`); this.latch.add(`M${e.button}`);
      if (e.button === 0 && this.raw.length < 32) this.raw.push('F'); // clique também é tiro no código
    });
    window.addEventListener('mouseup', e => this.down.delete(`M${e.button}`));
    window.addEventListener('contextmenu', e => e.preventDefault()); // o botão direito é o especial
    // Sem isto, trocar de janela com uma tecla apertada deixaria o Téo correndo sozinho.
    window.addEventListener('blur', () => this.down.clear());
  }

  /** Também usado pelos controles de toque, com códigos "T:ação". */
  press(code: string): void {
    if (this.capture && !code.startsWith('T:')) { const c = this.capture; this.capture = null; c(code, null); return; }
    this.down.add(code);
    this.latch.add(code);
    const r = RAW[code] ?? (code === this.keys[0].fire || code === this.keys[1].fire ? 'F' : undefined);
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
    this.usingPad = true; this.usingTouch = this.usingMouse = false;
    if (this.capture) { const c = this.capture; this.capture = null; this.down.add(code); c(null, i); return; }
    this.down.add(code);
    this.latch.add(code);
    const r = RAW_PAD[i] ?? (i === this.pad.fire ? 'F' : undefined);
    if (r) this.raw.push(r);
  }

  private is(set: Set<string>, a: Action): boolean {
    return set.has(this.keys[0][a]) || set.has(this.keys[1][a]) || set.has(`T:${a}`)
      || set.has(`P0:${this.pad[a]}`) || set.has(`P1:${this.pad[a]}`);
  }

  private readonly buf = noInput();
  /** Comandos de um passo. Chame endStep() depois de usar. */
  read(): Input {
    const i = this.buf, l = this.latch;
    const on = (a: Action): boolean => this.is(this.down, a) || this.is(l, a);
    i.x = (on('right') ? 1 : 0) - (on('left') ? 1 : 0);
    i.y = (on('down') ? 1 : 0) - (on('up') ? 1 : 0);
    i.jump = on('jump'); i.lock = on('lock');
    i.fire = on('fire') || this.down.has('M0') || l.has('M0');
    i.jumpPressed = this.is(l, 'jump');
    i.firePressed = this.is(l, 'fire') || l.has('M0');
    i.specialPressed = this.is(l, 'special') || l.has('M2');
    i.mouse = this.usingMouse; i.mx = this.mx; i.my = this.my;
    return i;
  }
  endStep(): void { this.latch.clear(); }
  pausePressed(): boolean { return this.is(this.latch, 'pause') || this.latch.has('Enter'); }

  /**
   * Navegação de menus. Setas, Enter e Esc valem sempre, mesmo depois de um remapeamento ruim.
   */
  menu(): MenuInput {
    const l = this.latch, p = (a: Action): boolean => this.is(l, a) || l.has(`P0:${PAD[a]}`) || l.has(`P1:${PAD[a]}`);
    const r = {
      x: (p('right') || l.has('ArrowRight') ? 1 : 0) - (p('left') || l.has('ArrowLeft') ? 1 : 0),
      y: (p('down') || l.has('ArrowDown') ? 1 : 0) - (p('up') || l.has('ArrowUp') ? 1 : 0),
      ok: l.has('Enter') || l.has('Space') || p('jump') || p('fire'),
      back: p('pause') || l.has('Escape') || l.has('Backspace') || l.has('P0:1') || l.has('P1:1') || l.has('T:pause'),
      any: l.size > 0,
      click: l.has('M0'), mx: this.mx, my: this.my,
    };
    l.clear();
    return r;
  }
  hit(code: string): boolean { return this.latch.delete(code); }
  flush(): void { this.latch.clear(); this.raw.length = 0; }

  label(a: Action): string { return this.usingTouch ? TOUCH_LABELS[a] : this.usingPad ? padLabel(this.pad[a]) : keyLabel(this.keys[0][a]); }
  /** Troca {pulo}, {tiro}... pelos controles atuais. */
  fill(s: string): string {
    const keyboard = !this.usingPad && !this.usingTouch, [k1, k2] = this.keys;
    const l = (a: Action): string => (keyboard ? `${keyLabel(k1[a])}/${keyLabel(k2[a])}` : this.label(a));
    const four = (k: Record<Action, string>, order: Action[]): string => order.map(a => keyLabel(k[a])).join('');
    const arrows = four(k1, ['left', 'right', 'up', 'down']);
    return s.replace('{pulo}', l('jump')).replace('{mira}', l('lock'))
      .replace('{tiro}', keyboard ? `CLIQUE OU ${l('fire')}` : l('fire'))
      .replace('{especial}', keyboard ? `BOTÃO DIREITO OU ${l('special')}` : l('special'))
      .replace('{alvo}', keyboard ? `O MOUSE OU ${arrows}` : 'O DIRECIONAL')
      .replace('{mover}', keyboard ? `${arrows} OU ${four(k2, ['up', 'left', 'down', 'right'])}` : 'DIRECIONAL');
  }

  /** Grava a nova tecla; se já era de outra ação, em qualquer coluna, as duas trocam de lugar. */
  bindKey(col: number, a: Action, code: string): void {
    const old = this.keys[col][a];
    for (const m of this.keys) for (const o of ACTIONS) if (m[o] === code) m[o] = old;
    this.keys[col][a] = code;
    this.store();
  }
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
