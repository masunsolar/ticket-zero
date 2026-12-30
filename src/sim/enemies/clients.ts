import { frames, runFrame, runner, type EnemyDef } from './base';

const URG = frames('urg_r', 8), MEX = frames('mex_r', 8), FOTO = frames('foto_r', 8), PERG = frames('perg_r', 8);

/** "É Urgente": corre gritando na direção do Téo. */
export const urgente: EnemyDef = {
  w: 12, h: 26, hp: 1, score: 100, debris: 'pixel',
  init(_e, w) { w.sfx('grito'); },
  update(e, w) {
    const dx = w.near(e.x).x - e.x;
    // Só dá meia-volta depois de passar bastante: dá para pular por cima e ganhar tempo.
    if (Math.abs(dx) > 70) e.dir = Math.sign(dx);
    runner(e, w, 1.35 * w.run.diff.speed);
  },
  draw(e, p, w) {
    p.foot(runFrame(URG, e, 0.22), e.x, e.y, e.dir < 0, e.flash > 0);
    if (e.age < 70) p.bubble(w.sonda ? 'CAIU AÍ TAMBÉM?' : 'É URGENTE!', e.x, e.y - 34);
  },
};

/** "Não Mexi em Nada": inofensivo de frente; ataca quando o Téo vira as costas. */
export const naomexi: EnemyDef = {
  w: 12, h: 26, hp: 2, score: 200, debris: 'pixel', touch: false,
  update(e, w) {
    const p = w.near(e.x), dx = p.x - e.x;
    if (e.state === 0) {
      e.vx = 0;
      e.dir = -Math.sign(dx) || 1; // assobia olhando para o outro lado
      const back = p.dir === Math.sign(dx);
      if (Math.abs(dx) > 28 && Math.abs(dx) < 210 && back && Math.abs(p.y - e.y) < 70) e.go(1);
    } else if (e.state === 1) {
      e.dir = Math.sign(dx) || 1;
      if (e.t > 22) { e.go(2); e.touch = true; w.sfx('grito'); }
    } else {
      if (Math.abs(dx) > 90) e.dir = Math.sign(dx);
      runner(e, w, 2.1 * w.run.diff.speed);
    }
  },
  draw(e, p) {
    if (e.state < 2) p.foot(e.state ? 'mex_alerta' : 'mex_idle', e.x, e.y, e.dir < 0, e.flash > 0);
    else p.foot(runFrame(MEX, e, 0.28), e.x, e.y, e.dir < 0, e.flash > 0);
    if (e.state === 0 && e.age % 200 < 90) p.bubble('NÃO MEXI EM NADA', e.x, e.y - 34);
    if (e.state === 1) p.text('!', e.x, e.y - 44, 0xff5050);
  },
};

/** Cliente da Foto da Tela: mira o celular, pisca e dispara um flash reto. */
export const foto: EnemyDef = {
  w: 12, h: 26, hp: 2, score: 200, debris: 'pixel',
  init(e) { e.a = 60; },
  update(e, w) {
    const p = w.near(e.x), dx = p.x - e.x;
    e.dir = Math.sign(dx) || 1;
    if (e.state === 0) {
      e.vx = Math.abs(dx) > 190 ? e.dir * 0.8 : 0;
      if (e.t > e.a) { e.go(1); e.vx = 0; }
    } else {
      e.vx = 0;
      if (e.t === 34) { w.aimShot('flash', e.x + e.dir * 13, e.y - 20, 2.4); w.sfx('foto'); }
      if (e.t > 50) { e.go(0); e.a = 80 * w.run.diff.wait; }
    }
  },
  draw(e, p) {
    if (e.state) {
      p.foot('foto_mira', e.x, e.y, e.dir < 0, e.flash > 0);
      if (e.t < 34 && e.t % 8 < 4) p.sprite('e_flash', e.x + e.dir * 13, e.y - 20, false, false, 1, 0, 0.6);
    } else p.foot(e.vx ? runFrame(FOTO, e) : 'foto_idle', e.x, e.y, e.dir < 0, e.flash > 0);
  },
};

/** "Só uma Perguntinha": não mata, mas gruda e deixa lento até ser sacudido com pulos. */
export const perguntinha: EnemyDef = {
  w: 10, h: 20, hp: 1, score: 150, debris: 'pixel', touch: false,
  update(e, w) {
    const p = w.players[e.state === 1 ? e.b : w.near(e.x).index];
    if (e.state === 0) {
      e.dir = Math.sign(p.x - e.x) || 1;
      runner(e, w, 1.05 * w.run.diff.speed);
      if (e.age > 20 && p.alive && p.invuln <= 0 && Math.abs(p.x - e.x) < 11 && Math.abs(p.y - e.y) < 22) {
        e.go(1);
        e.b = p.index; e.a = 0; e.shootable = false;
        p.clingers++;
        w.sfx('gruda');
      }
      return;
    }
    e.x = p.x - p.dir * 8; e.y = p.y; e.vx = 0; e.vy = 0;
    if (p.vy < -4 && e.t > 12) { e.a++; e.t = 0; w.sfx('passo'); }
    const free = e.a >= 3 || e.age > 60 * 9;
    if (!p.alive || free) {
      w.killEnemy(e);
    }
  },
  // Também roda quando o "reiniciar" limpa a tela: o jogador nunca fica lento para sempre.
  onDeath(e, w) {
    const p = w.players[e.b];
    if (e.state === 1) p.clingers = Math.max(0, p.clingers - 1);
  },
  draw(e, p) {
    p.foot(e.state ? 'perg_gruda' : runFrame(PERG, e), e.x, e.y, e.dir < 0, e.flash > 0);
    if (e.state ? e.age % 90 < 60 : e.age < 80) p.bubble(e.state ? 'PULE 3X!' : 'SÓ UMA PERGUNTINHA', e.x, e.y - 40);
  },
};
