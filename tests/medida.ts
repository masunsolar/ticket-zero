/** Mede quanto tempo um chefe aguenta. Serve de régua para a vida deles: ver BALANCEAMENTO.md. */
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import type { BuffId } from '../src/sim/energy';
import { compile } from '../src/sim/level';
import { noInput, type WeaponId } from '../src/sim/types';
import { World } from '../src/sim/world';

export const ARMAS: WeaponId[] = ['G', 'M', 'S', 'L', 'F'];
/** Fração do tempo em que uma pessoa comum está atirando no ponto fraco; no resto, ela desvia. */
export const ACERTO = 0.55;
export interface Tiro { arma: WeaponId; buff?: BuffId; /** Colado, acertando tudo e soltando todo especial: o pior caso possível. */ perfeito?: boolean; diff?: number }

/** Segundos do primeiro tiro à queda do chefe. */
export function mede(n: number, { arma, buff, perfeito = false, diff = 1 }: Tiro, limite = 900): number {
  const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[diff]), { checkpoint: bossDoor(n), retry: true, god: true });
  const p = w.players[0], at = w.level.boss;
  if (!w.boss) { w.cam.x = at.x; p.place(at.x + (w.vertical ? 240 : 100), at.y + (w.vertical ? 14.9 : 13.9) * 16); }
  for (let k = 0; k < 400 && !(w.state === 'boss' && w.bossIntro === 0); k++) { w.step([noInput()]); w.sounds.length = 0; }
  let t = 0;
  for (; t < limite * 60 && w.state === 'boss'; t++) {
    const b = w.boss!, order = (b as unknown as { order?: unknown[] }).order, extra = b as unknown as { task?: unknown; blocks?: { kind: unknown }[] };
    // A pessoa cumpre o "faz pra mim?" e fecha as janelas que tapam a mira.
    if (t % 180 === 0) { if (extra.task) extra.task = null; extra.blocks?.forEach(q => { q.kind = null; }); }
    p.s.weapon = arma; p.s.lives = 3;
    if (buff && p.buff !== buff && !w.sky) p.drink(w, buff);
    const alvos = b.boxes.map((h, i) => ({ h, i })).filter(({ h, i }) => h.on && h.weak && (typeof order?.[0] !== 'number' || i === 0 || order[0] === i));
    const alvo = (alvos.find(a => a.i === 0) ?? alvos[0])?.h;
    const i = noInput();
    if (alvo) {
      const cy = alvo.y - alvo.h / 2, longe = perfeito ? alvo.w / 2 + 14 : 110, lado = alvo.x - longe > at.x + 12 ? -1 : 1;
      if (!w.front) p.x = alvo.x + lado * longe;
      if (!w.front) { p.y = cy + 17; p.vy = 0; }
      i.mouse = true; i.mx = alvo.x - w.cam.x; i.my = cy - w.cam.y;
      if (w.front) { // visão de trás: alinha na pista do alvo, como o robô faz
        const mid = w.cam.x + 240, k = Math.max(0, Math.min(1, (190 - cy) / 136)) * 0.6;
        i.mouse = false; p.x = (alvo.x - mid * k) / (1 - k);
      }
      i.fire = perfeito || t % 60 < ACERTO * 60;
      i.specialPressed = perfeito && p.s.charge >= 100;
    }
    if (!perfeito) p.s.charge = 0;
    p.invuln = 2;
    w.step([i]);
    w.sounds.length = 0;
  }
  return t / 60;
}
