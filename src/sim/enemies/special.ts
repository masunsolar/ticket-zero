import type { ItemId } from '../types';
import { randomDrop } from '../weapons';
import { frames, runFrame, type EnemyDef } from './base';

const KAUA = frames('kaua_r', 8);

/** Drone de entrega: atravessa a tela em onda e solta a arma quando atingido. */
export const drone: EnemyDef = {
  w: 22, h: 16, hp: 1, score: 100, fly: true, touch: false,
  init(e, w) { e.shootable = true; e.x = e.px = w.cam.x - 14; e.dir = 1; e.b = e.y; w.sfx('drone'); },
  update(e) {
    e.vx = 1.15;
    e.vy = 0;
    e.y = e.b + Math.sin(e.age * 0.06) * 16;
  },
  onDeath(e, w) { w.explode(e.x, e.y - 8); w.dropItem((e.param as ItemId) || 'M', e.x, e.y); },
  draw(e, p) {
    p.sprite(p.t % 4 < 2 ? 'drone0' : 'drone1', e.x, e.y - 8);
    p.text(e.param, e.x, e.y - 11, 0xffffff);
  },
};

/** Falas e trapalhadas do Kauã, escolhidas pelo parâmetro na fase. */
const HELP: Record<string, { say: string; after: string; act(w: Parameters<EnemyDef['update']>[1], x: number, y: number): void }> = {
  cabo: {
    say: 'DEIXA QUE EU AJUDO!', after: 'OPA. ERA PRA TIRAR ESSE CABO?',
    act(w, x, y) { for (let i = 0; i < 3; i++) w.spawn('cabo', x + 60 + i * 26, y); },
  },
  esteira: {
    say: 'ACHEI O BOTÃO DA ESTEIRA!', after: 'ELA ANDA PRA TRÁS TAMBÉM, OLHA!',
    act(w) { w.belt = -w.belt * 1.3; },
  },
  vento: {
    say: 'TÁ CALOR, NÉ? VOU LIGAR MAIS.', after: 'FICOU MEIO FORTE...',
    act(w) { w.windPower = 1.35; },
  },
  prazo: {
    say: 'JÁ AVISEI O DIRETOR!', after: 'FALEI QUE VOCÊ ACABA EM 5 MINUTOS.',
    act(w) { w.addTime(-20); w.float('-20S', w.cam.x + 240, w.cam.y + 60); },
  },
  imprimir: {
    say: 'VOU CANCELAR A IMPRESSÃO!', after: 'APERTEI "IMPRIMIR TUDO".',
    act(w) { for (let i = 0; i < 8; i++) w.foeShot('papel', w.cam.x + 60 + i * 50, w.cam.y - 10 - (i % 3) * 30, 0, 1.3); },
  },
};

/** Estagiário Kauã: entra correndo, "ajuda", solta um item e foge. */
export const kaua: EnemyDef = {
  w: 12, h: 26, hp: 1, score: 0, touch: false,
  init(e) { e.dir = -1; },
  update(e, w) {
    const h = HELP[e.param] ?? HELP.cabo, dx = w.near(e.x).x - e.x;
    if (e.state === 0) {
      e.dir = Math.sign(dx) || 1;
      e.vx = Math.abs(dx) > 100 ? e.dir * 1.6 : 0;
      if (e.vx === 0 || e.wall || e.t > 200) { e.vx = 0; e.go(1); w.say('kaua', h.say); }
    } else if (e.state === 1) {
      if (e.t === 70) { h.act(w, e.x, e.y); w.sfx('erro'); w.shake(2); }
      if (e.t === 100) { w.say('kaua', h.after); w.dropItem(randomDrop(w.rng), e.x, e.y - 16); }
      if (e.t > 130) e.go(2);
    } else {
      e.dir = 1;
      e.vx = 2;
      if (e.wall && e.grounded) e.vy = -5.6;
      if (e.t > 400) e.active = false;
    }
  },
  draw(e, p) {
    p.foot(e.vx ? runFrame(KAUA, e, 0.24) : e.state === 1 && e.t > 60 ? 'kaua_ops' : 'kaua_idle', e.x, e.y, e.dir < 0);
    if (e.state === 1 && e.t > 70) p.text('OPS!', e.x, e.y - 44, 0xfff27a);
  },
};

/** Cabo solto: cobra rasteira invocada pelos chefes. */
export const cabo: EnemyDef = {
  w: 20, h: 8, hp: 1, score: 50, debris: 'pixel',
  update(e, w) {
    if (e.age === 1) e.vy = -3;
    if (e.wall) e.dir = -e.dir;
    // Rasteja aos trancos: o ritmo deixa claro quando pular.
    e.vx = e.dir * (e.age % 40 < 28 ? 1.5 : 0.4) * w.run.diff.speed;
    if (e.age > 900) e.active = false;
  },
  draw(e, p) { p.foot(e.age % 16 < 8 ? 'cabo0' : 'cabo1', e.x, e.y, e.dir < 0, e.flash > 0); },
};

/** E-mail do Dr. Prazo: persegue devagar e, se demorar, vai "em cópia" para três. */
export const email: EnemyDef = {
  w: 16, h: 12, hp: 1, score: 50, debris: 'papel', fly: true,
  update(e, w) {
    const p = w.near(e.x), k = (e.param === 'cc' ? 1.5 : 1.1) * w.run.diff.speed;
    const a = Math.atan2(p.y - 10 - e.y, p.x - e.x);
    e.vx += (Math.cos(a) * k - e.vx) * 0.025;
    e.vy += (Math.sin(a) * k - e.vy) * 0.025;
    if (e.param !== 'cc' && e.age === 110) {
      for (let i = -1; i <= 1; i++) {
        const c = w.spawn('email', e.x, e.y, 'cc');
        c.vx = i * 1.8; c.vy = -1.6;
      }
      w.float('CC:', e.x, e.y - 14);
      w.sfx('email');
      e.active = false;
    }
    if (e.age > 300) { e.active = false; w.burst(e.x, e.y, 'papel', 5); }
  },
  draw(e, p) {
    const warn = e.param !== 'cc' && e.age > 75 && e.age % 8 < 4;
    p.sprite('email', e.x, e.y - 6, e.vx < 0, e.flash > 0 || warn, 1, 0, e.param === 'cc' ? 0.75 : 1);
  },
};

/** Computador com o mesmo problema: se ninguém cuidar, o problema aparece em outro. */
export const computador: EnemyDef = {
  w: 24, h: 24, hp: 4, score: 200, debris: 'papel', touch: true,
  init(e) { e.born = 45; },
  update(e, w) {
    e.vx = 0;
    if (e.age % 140 === 100) { w.aimShot(e.id % 3 ? 'popup' : 'rosa', e.x, e.y - 18, 1.8); w.sfx('erro'); }
    if (e.age % 260 !== 0) return;
    const all = w.enemies.items.filter(q => q.active && q.kind === 'computador');
    // Teto de 5 e nunca em cima do jogador: a arena enche, mas não fecha.
    const spots = [60, 130, 200, 270, 340, 410].map(x => w.cam.x + x).filter(x => all.every(q => Math.abs(q.x - x) > 40) && Math.abs(w.near(x).x - x) > 60);
    if (all.length >= 5 || !spots.length) return;
    w.spawn('computador', spots[e.id % spots.length], e.y);
    w.float('DEU NESSE TAMBÉM!', e.x, e.y - 34);
  },
  draw(e, p) {
    const warn = e.age % 140 > 70 && e.age % 140 < 100;
    p.foot(e.age % 40 < 20 || warn ? 'comp1' : 'comp0', e.x + (warn && p.t % 4 < 2 ? 1 : 0), e.y, e.dir < 0, e.flash > 0);
    if (e.age % 260 > 210 && p.t % 8 < 5) p.text('COPIANDO...', e.x, e.y - 32, 0xff5050);
  },
};
