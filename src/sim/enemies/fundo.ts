import { VIEW_W } from '../const';
import { BACK, FRONT, lane, scaleAt } from '../frente';
import type { World } from '../world';
import { frames, runFrame, type Enemy, type EnemyDef } from './base';

/** Inimigos das fases de frente. Vivem na parede do fundo; `fly` porque o chão deles é só desenho. */
const URG = frames('urg_r', 8), MEX = frames('mex_r', 8);
const mid = (w: World): number => w.cam.x + VIEW_W / 2;
/** Para, avisa e atira. true = está no aviso ou no tiro. */
function volley(e: Enemy, w: World, every: number, fire: () => void): boolean {
  if (e.t === 1) w.sfx('aviso');
  if (e.t === 34) fire();
  if (e.t > every * w.run.diff.wait) e.t = 0;
  return e.t > 0 && e.t < 40;
}

/** Cliente que atravessa a sala lá no fundo e para para reclamar. */
export const corre: EnemyDef = {
  w: 14, h: 24, hp: 1, score: 150, debris: 'pixel', fly: true, touch: false,
  init(e, w) { e.dir = e.x < mid(w) ? 1 : -1; e.t = 40 + Math.floor(w.rng.next() * 60); },
  update(e, w) {
    if (e.x > mid(w) + 78) e.dir = -1;
    if (e.x < mid(w) - 78) e.dir = 1;
    e.vx = volley(e, w, 150, () => { w.aimShot('papel', e.x, e.y - 14, 1.9); w.sfx('papel'); }) ? 0 : e.dir * 1.15 * w.run.diff.speed;
  },
  draw(e, p) {
    p.sprite(e.vx ? runFrame(URG, e) : 'urg_r0', e.x, e.y - 17, e.dir < 0, e.flash > 0, 1, 0, 0.75);
    if (!e.vx) p.text('!', e.x, e.y - 40, 0xff5050);
  },
};

/** Cliente que vem do fundo correndo até a frente, pela faixa em que o Téo estava. */
export const avanca: EnemyDef = {
  w: 9, h: 14, hp: 2, score: 200, debris: 'pixel', fly: true, touch: false,
  init(e, w) { e.a = w.cam.x + Math.max(40, Math.min(440, w.near(e.x).x - w.cam.x)); e.y = e.py = BACK; w.sfx('aviso'); },
  update(e) {
    e.y += 0.45 + e.age * 0.006;
    e.x = lane(e.a, e.y);
    const k = scaleAt(e.y);
    e.w = 14 * k; e.h = 25 * k;
    e.touch = e.y > FRONT - 12 && e.y < FRONT + 12;
    if (e.y > FRONT + 46) e.active = false; // passou direto: não achou o balcão
  },
  draw(e, p) {
    const k = scaleAt(e.y);
    if (e.y < FRONT - 20 && p.t % 8 < 4) p.rect(e.a - 9, FRONT - 1, 18, 2, 0xff5050);
    p.sprite(runFrame(MEX, e), e.x, e.y - 23 * k, Math.floor(e.age / 8) % 2 === 0, e.flash > 0, 1, 0, k);
  },
};

/** Câmera de segurança armada, presa na parede do fundo. */
export const vigia: EnemyDef = {
  w: 20, h: 18, hp: 4, score: 200, debris: 'papel', fly: true, touch: false,
  init(e, w) { e.t = 60 + Math.floor(w.rng.next() * 80); },
  update(e, w) { e.a = volley(e, w, 170, () => { w.aimShot(e.b++ % 3 === 2 ? 'rosa' : 'pino', e.x, e.y - 6, 2.1); w.sfx('matricial'); }) ? 1 : 0; },
  draw(e, p) { p.foot(e.a && p.t % 8 < 4 ? 'vigia1' : 'vigia0', e.x, e.y + 1, e.x > lane(e.x, 0), e.flash > 0); },
};

/** Quadro que tranca a porta. Só abre depois que as câmeras caem. */
export const disjuntor: EnemyDef = {
  w: 34, h: 38, hp: 12, score: 800, debris: 'papel', fly: true, touch: false,
  init(e, w) { e.hp = Math.round(12 * w.run.diff.bossHp); },
  update(e, w) {
    const shut = w.enemies.items.some(o => o.active && o.kind === 'vigia');
    if (shut) { e.state = 0; e.t = 0; return; }
    if (e.state === 0) { e.go(1); w.sfx('acorda'); }
    e.a = volley(e, w, 130, () => { for (const d of [-0.32, 0, 0.32]) w.aimShot(d ? 'choque' : 'rosa', e.x, e.y - 20, 1.8, d); w.sfx('choque'); }) ? 1 : 0;
  },
  onHit: e => e.state === 1,
  draw(e, p) { p.foot(e.state ? 'disj1' : 'disj0', e.x + (e.a && p.t % 4 < 2 ? 1 : 0), e.y + 1, false, e.flash > 0); if (e.a) p.text('!', e.x, e.y - 48, 0xff5050); },
};
