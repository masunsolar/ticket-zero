import type { EnemyDef } from './base';

const inRange = (dx: number): boolean => Math.abs(dx) < 270;

/** Jato de tinta: três manchas em arco que caem perto do Téo. */
export const jato: EnemyDef = {
  w: 24, h: 20, hp: 4, score: 300, debris: 'papel',
  init(e) { e.a = 40; },
  update(e, w) {
    const p = w.near(e.x), dx = p.x - e.x;
    e.dir = Math.sign(dx) || 1;
    if (e.state === 0) { if (e.t > e.a && inRange(dx)) e.go(1); return; }
    if (e.t >= 26 && e.t % 9 === 0 && e.t < 50) {
      w.lob('tinta', e.x, e.y - 20, p.x + (e.t - 36) * 3, p.y - 8, 62);
      w.sfx('tinta');
    }
    if (e.t > 60) { e.go(0); e.a = 85 * w.run.diff.wait; }
  },
  draw(e, p) {
    const shake = e.state && e.t < 26 ? (e.t % 4 < 2 ? 1 : -1) : 0;
    p.foot('jato', e.x + shake, e.y, e.dir < 0, e.flash > 0);
    if (e.state && e.t < 26) p.rect(e.x - 2, e.y - 24, 4, 3, 0xe03a9a);
  },
};

const BEAM = 230;
/** Laser: linha de aviso, depois feixe na altura do peito. Deitar passa por baixo. */
export const laser: EnemyDef = {
  w: 26, h: 24, hp: 5, score: 400, debris: 'papel',
  init(e) { e.a = 50; },
  update(e, w) {
    const dx = w.near(e.x).x - e.x;
    if (e.state === 0) { e.dir = Math.sign(dx) || 1; if (e.t > e.a && inRange(dx)) { e.go(1); w.sfx('carrega'); } return; }
    if (e.t === 50) { w.sfx('laser'); w.shake(2); }
    if (e.t > 50 && e.t < 76) w.hurtRect(e.dir > 0 ? e.x + 12 : e.x - 12 - BEAM, e.y - 20, BEAM, 6);
    if (e.t > 85) { e.go(0); e.a = 80 * w.run.diff.wait; }
  },
  draw(e, p) {
    const x = e.dir > 0 ? e.x + 12 : e.x - 12 - BEAM;
    if (e.state && e.t < 50 && e.t % 6 < 3) p.rect(x, e.y - 17, BEAM, 1, 0xff4040, 0.8);
    if (e.state && e.t > 50 && e.t < 76) { p.rect(x, e.y - 20, BEAM, 6, 0xff4040, 0.9); p.rect(x, e.y - 18, BEAM, 2, 0xffffff); }
    p.foot('laser', e.x, e.y, e.dir < 0, e.flash > 0);
  },
};

/** Matricial: rajada barulhenta de agulhas. Alterna altura alta e baixa. */
export const matricial: EnemyDef = {
  w: 28, h: 20, hp: 5, score: 400, debris: 'papel',
  init(e) { e.a = 40; },
  update(e, w) {
    const dx = w.near(e.x).x - e.x;
    if (e.state === 0) { e.dir = Math.sign(dx) || 1; if (e.t > e.a && inRange(dx)) e.go(1); return; }
    if (e.t > 28 && e.t % 6 === 0 && e.t < 70) {
      w.foeShot('pino', e.x + e.dir * 16, e.y - (e.b % 2 ? 6 : 17), e.dir * 3, 0);
      w.sfx('matricial');
    }
    if (e.t > 80) { e.go(0); e.b++; e.a = 70 * w.run.diff.wait; }
  },
  draw(e, p) {
    const busy = e.state === 1;
    p.foot('matricial', e.x + (busy ? (e.t % 4 < 2 ? 1 : -1) : 0), e.y, e.dir < 0, e.flash > 0);
    // O ponto vermelho mostra a altura da próxima rajada.
    if (busy && e.t < 28 && e.t % 8 < 5) p.rect(e.x + e.dir * 16 - 2, e.y - (e.b % 2 ? 8 : 19), 4, 4, 0xff4040);
  },
};

/** Offline: nada a atinge até acordar; depois cospe papel em leque. */
export const offline: EnemyDef = {
  w: 26, h: 24, hp: 6, score: 500, debris: 'papel',
  onHit: e => e.state >= 2,
  update(e, w) {
    const p = w.near(e.x), dx = p.x - e.x;
    e.dir = Math.sign(dx) || 1;
    if (e.state === 0) { if (Math.abs(dx) < 120 && Math.abs(p.y - e.y) < 90) { e.go(1); w.sfx('acorda'); } return; }
    if (e.state === 1) { if (e.t > 50) e.go(2); return; }
    if (e.state === 2) { if (e.t > 45 * w.run.diff.wait) e.go(3); return; }
    if (e.t === 24) {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.62;
        w.foeShot('papel', e.x, e.y - 24, Math.cos(a) * 2.1, Math.sin(a) * 2.1 + 0.3);
      }
      w.sfx('papel');
      if (e.grounded) e.vy = -3;
    }
    if (e.t > 40) e.go(2);
  },
  draw(e, p) {
    const shake = e.state === 1 || (e.state === 3 && e.t < 24) ? (e.t % 4 < 2 ? 1 : -1) : 0;
    p.foot(e.state === 0 ? 'offline0' : 'offline1', e.x + shake, e.y, e.dir < 0, e.flash > 0);
    if (e.state === 0) p.text('OFFLINE', e.x, e.y - 34 + Math.sin(p.t * 0.05) * 2, 0x9aa0ae);
    if (e.state === 1) p.text('ONLINE!', e.x, e.y - 34, 0x70e070);
  },
};
