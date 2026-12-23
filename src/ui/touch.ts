import { input, type Action } from '../input/input';

const CSS = `
#touch{position:fixed;inset:0;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none;font:bold 18px monospace;color:#fff}
#touch div{position:absolute;pointer-events:auto;touch-action:none;border:2px solid #ffffff70;background:#18142050;border-radius:50%;display:grid;place-items:center}
#touch div.on{background:#e0484890}
#touch .dir{left:3vw;bottom:5vh;width:min(38vh,30vw);aspect-ratio:1;font-size:26px}
#touch .jump{right:3vw;bottom:6vh;width:18vh;height:18vh}
#touch .fire{right:calc(3vw + 20vh);bottom:3vh;width:18vh;height:18vh}
#touch .special{right:3vw;bottom:27vh;width:13vh;height:13vh;font-size:12px}
#touch .lock{right:calc(3vw + 17vh);bottom:24vh;width:13vh;height:13vh;font-size:12px}
#touch .pause{right:3vw;top:9vh;width:11vh;height:11vh}`;

const set = (a: Action, on: boolean): void => { if (on) input.press(`T:${a}`); else input.release(`T:${a}`); };

/** Botões na tela. Só aparecem depois do primeiro toque, então não atrapalham quem usa mouse. */
export function setupTouch(): void {
  window.addEventListener('touchstart', () => {
    document.head.appendChild(document.createElement('style')).textContent = CSS;
    const root = document.body.appendChild(document.createElement('div'));
    root.id = 'touch';
    const add = (cls: string, text: string): HTMLElement => {
      const e = root.appendChild(document.createElement('div'));
      e.className = cls; e.textContent = text;
      return e;
    };
    dpad(add('dir', '✥'));
    const buttons: [Action, string][] = [['jump', 'A'], ['fire', 'B'], ['special', 'ESP'], ['lock', 'MIRA'], ['pause', 'II']];
    for (const [a, text] of buttons) {
      const e = add(a, text);
      const on = (v: boolean) => (ev: PointerEvent): void => { ev.preventDefault(); input.usingTouch = true; input.usingMouse = false; e.classList.toggle('on', v); set(a, v); };
      e.addEventListener('pointerdown', on(true));
      e.addEventListener('pointerup', on(false));
      e.addEventListener('pointercancel', on(false));
    }
  }, { once: true });
}

/** Direcional: o ângulo do dedo em relação ao centro vira uma das 8 direções. */
function dpad(e: HTMLElement): void {
  const state: Partial<Record<Action, boolean>> = {};
  const apply = (x: number, y: number): void => {
    const want: Partial<Record<Action, boolean>> = { left: x < 0, right: x > 0, up: y < 0, down: y > 0 };
    for (const a of ['left', 'right', 'up', 'down'] as const) if (!!state[a] !== want[a]) { state[a] = want[a]; set(a, !!want[a]); }
  };
  const move = (ev: PointerEvent): void => {
    ev.preventDefault();
    input.usingTouch = true; input.usingMouse = false;
    const r = e.getBoundingClientRect(), x = ev.clientX - r.x - r.width / 2, y = ev.clientY - r.y - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.12) { apply(0, 0); return; }
    const o = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
    apply(Math.round(Math.cos(o)), Math.round(Math.sin(o)));
  };
  e.addEventListener('pointerdown', ev => { e.setPointerCapture(ev.pointerId); move(ev); });
  e.addEventListener('pointermove', ev => { if (e.hasPointerCapture(ev.pointerId)) move(ev); });
  const end = (): void => apply(0, 0);
  e.addEventListener('pointerup', end);
  e.addEventListener('pointercancel', end);
}
