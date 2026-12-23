import type { EnemyDef } from './base';
import { frames, runFrame } from './base';

const PAC = [frames('pac0_r', 8), frames('pac1_r', 8)];

/** Paciente da fila: entra, espera a senha e vai embora. Atender (acertar) libera o lugar. `a` = onde para. */
export const paciente: EnemyDef = {
  w: 10, h: 24, hp: 1, score: 50, debris: 'pixel',
  update(e, w) {
    if (e.age === 1) e.dir = Math.sign(e.a - e.x) || 1;
    if (e.state === 0) { e.vx = e.dir * 2; if ((e.a - e.x) * e.dir <= 0) e.go(1); }
    else if (e.state === 1) { e.vx = 0; if (e.t > 210) { e.dir = -e.dir; e.go(2); } }
    else e.vx = e.dir * 2;
    if (e.y > w.grid.rows * 16) e.active = false; // o chão virou planilha
  },
  onDeath(e, w) { w.float('ATENDIDO!', e.x, e.y - 36); },
  draw(e, p) {
    const f = PAC[e.id % 2];
    p.foot(e.state === 1 ? `pac${e.id % 2}_idle` : runFrame(f, e), e.x, e.y, e.dir < 0, e.flash > 0);
    if (e.state === 1 && e.t % 100 < 50) p.text(`N${String((e.id * 7) % 900 + 100)}`, e.x, e.y - 42, 0xfff27a);
  },
};

const FUSE = 150, R = 32;
/** Cronômetro explosivo: cai, conta e estoura. Dá para desarmar no tiro. */
export const cronometro: EnemyDef = {
  w: 14, h: 15, hp: 2, score: 100, debris: 'papel', touch: false,
  update(e, w) {
    if (e.grounded) e.vx = 0;
    if (e.age % (e.age > 90 ? 10 : 30) === 0) w.sfx('tique');
    if (e.age < FUSE) return;
    e.active = false;
    w.explode(e.x, e.y - 8, R);
    w.hurtRect(e.x - R, e.y - R, R * 2, R);
  },
  draw(e, p) {
    if (e.grounded && p.t % (e.age > 90 ? 6 : 14) < (e.age > 90 ? 3 : 7)) p.rect(e.x - R, e.y - 2, R * 2, 2, 0xff5050);
    p.foot('l_crono', e.x + (e.age > 100 && p.t % 4 < 2 ? 1 : 0), e.y, false, e.flash > 0);
    if (e.grounded) p.text(String(Math.ceil((FUSE - e.age) / 50)), e.x, e.y - 22, 0xff5050);
  },
};
