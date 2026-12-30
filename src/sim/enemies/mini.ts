import type { FoeShot } from '../shots';
import type { Painter } from '../types';
import type { World } from '../world';
import type { Enemy, EnemyDef } from './base';

const ARM = 42, BEAM_H = 8;
interface Move {
  /** Um passo do golpe; k conta a partir do fim do aviso. true = acabou. */
  run(e: Enemy, w: World, k: number, m: Mini): boolean;
  /** Aviso desenhado antes (k negativo) e perigo durante. */
  draw?(e: Enemy, p: Painter, w: World, k: number): void;
}
interface Mini { name: string; hp: number; w: number; h: number; frame: string; moves: (keyof typeof MOVES)[]; shot: FoeShot;
  /** Fase de frente: fica na parede do fundo, balançando de um lado para o outro. */
  fundo?: boolean }

const hop = (e: Enemy, w: World): void => { if (!e.grounded) return; w.sfx('prensa'); w.shake(3); for (const d of [-1, 1]) w.foeShot('onda', e.x + d * 20, e.y - 6, d * 2.3, 0, 70); };
/** Golpes que os mini-chefes combinam. Cada um tem uma resposta: pular, deitar, sair do lugar ou rebater. */
const MOVES = {
  salto: {
    run(e, w, k) {
      if (k === 0) { e.a = Math.max(-3, Math.min(3, (w.near(e.x).x - e.x) / 46)); e.vy = -6.6; e.grounded = false; w.sfx('mola'); }
      e.vx = e.grounded && k > 4 ? 0 : e.a;
      if (k > 4 && e.grounded) { hop(e, w); return true; }
      return k > 150;
    },
    draw(e, p, _w, k) { if (k < 0 && k % 8 < 4) p.text('↑', e.x, e.y - e.h - 12, 0xff5050); },
  },
  corrida: {
    run(e, w, k) {
      if (k === 0) { e.a = e.dir; w.sfx('arremesso'); }
      e.vx = e.a * 3.6 * w.run.diff.speed;
      if (k % 6 === 0) w.dust(e.x, e.y);
      return k > 130 || (e.a > 0 ? e.x > w.cam.x + 440 : e.x < w.cam.x + 40);
    },
    draw(e, p, w, k) { if (k < 0 && k % 8 < 4) p.rect(e.dir > 0 ? e.x : w.cam.x, e.y - 3, e.dir > 0 ? w.cam.x + 480 - e.x : e.x - w.cam.x, 2, 0xff5050); },
  },
  leque: {
    run(e, w, k, m) {
      if (k === 0 || k === 34) {
        for (let i = -2; i <= 2; i++) w.aimShot(i === 0 && k ? 'rosa' : m.shot, e.x + e.dir * e.w * 0.5, e.y - e.h * 0.6, 2.2, i * 0.27);
        w.sfx('papel');
      }
      return k > 60;
    },
  },
  arco: {
    run(e, w, k, m) {
      if (k % 14 === 0 && k < 56) { w.lob(m.shot, e.x, e.y - e.h, w.near(e.x).x + (k / 14 - 1.5) * 42, e.y - 8, 66); w.sfx('arremesso'); }
      return k > 90;
    },
  },
  feixe: {
    run(e, w, k) {
      if (k === 0) { w.sfx('laser'); w.shake(2); }
      if (k < 26) w.hurtRect(e.dir > 0 ? e.x : w.cam.x, e.y - 22, e.dir > 0 ? w.cam.x + 480 - e.x : e.x - w.cam.x, BEAM_H);
      return k > 40;
    },
    draw(e, p, w, k) {
      const x = e.dir > 0 ? e.x : w.cam.x, l = e.dir > 0 ? w.cam.x + 480 - e.x : e.x - w.cam.x;
      if (k < 0 && k % 6 < 3) p.rect(x, e.y - 19, l, 2, 0xff5050, 0.8);
      if (k >= 0 && k < 26) { p.rect(x, e.y - 22, l, BEAM_H, 0xff5050); p.rect(x, e.y - 19, l, 2, 0xffffff); }
    },
  },
  radial: {
    run(e, w, k, m) {
      if (k === 0 || k === 40) {
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + k * 0.008; w.foeShot(i % 5 === 2 ? 'rosa' : m.shot, e.x, e.y - e.h * 0.6, Math.cos(a) * 1.7, Math.sin(a) * 1.7); }
        w.sfx('choque');
      }
      return k > 70;
    },
  },
  chama: {
    run(e, w, k) {
      if (k === 0) { w.sfx('senha'); for (const x of [w.cam.x - 12, w.cam.x + 492]) if (w.enemies.count() < 6) w.spawn('urgente', x, e.y).arena = e.arena; }
      return k > 50;
    },
    draw(_e, p, w, k) { if (k < 0 && k % 10 < 6) for (const x of [16, 464]) p.text('!', w.cam.x + x, w.cam.y + 180, 0xff5050); },
  },
  /** Só na fase de frente: dois clientes correm do fundo. */
  cliente: {
    run(e, w, k) { if (k === 0 || k === 50) w.spawn('avanca', e.x, e.y).arena = e.arena; return k > 100; },
  },
} satisfies Record<string, Move>;

/** Um por fase. Ordem dos golpes fixa: dá para decorar. */
export const MINIS = {
  copiadora: { name: 'COPIADORA SEM TONER', hp: 34, w: 40, h: 40, frame: 'mini_copiadora', moves: ['leque', 'salto', 'arco'], shot: 'papel' },
  empilhadeira: { name: 'EMPILHADEIRA SEM FREIO', hp: 38, w: 44, h: 36, frame: 'mini_empilhadeira', moves: ['corrida', 'arco', 'corrida', 'chama'], shot: 'caixa' },
  nobreak: { name: 'NOBREAK FURIOSO', hp: 38, w: 34, h: 40, frame: 'mini_nobreak', moves: ['radial', 'feixe', 'salto'], shot: 'choque' },
  cadeirona: { name: 'CADEIRA DA PRESIDÊNCIA', hp: 42, w: 36, h: 38, frame: 'mini_cadeirona', moves: ['corrida', 'leque', 'corrida', 'salto'], shot: 'data' },
  centrifugona: { name: 'CENTRÍFUGA DESBALANCEADA', hp: 36, w: 40, h: 34, frame: 'mini_centrifugona', moves: ['salto', 'radial', 'salto', 'arco'], shot: 'tubo' },
  roteador: { name: 'ROTEADOR DO CLIENTE', hp: 38, w: 40, h: 32, frame: 'mini_roteador', moves: ['radial', 'chama', 'feixe'], shot: 'choque' },
  antivirus: { name: 'ANTIVÍRUS VENCIDO', hp: 40, w: 36, h: 40, frame: 'mini_antivirus', moves: ['leque', 'corrida', 'radial'], shot: 'popup' },
  etiquetona: { name: 'ETIQUETADORA INDUSTRIAL', hp: 42, w: 44, h: 36, frame: 'mini_etiquetona', moves: ['feixe', 'leque', 'chama', 'salto'], shot: 'etiqueta' },
  plotter: { name: 'PLOTTER A0', hp: 48, w: 46, h: 40, frame: 'mini_plotter', moves: ['feixe', 'arco', 'salto', 'radial', 'corrida'], shot: 'tinta' },
  cortador: { name: 'CORTADOR DE GRAMA AUTÔNOMO', hp: 38, w: 42, h: 30, frame: 'mini_cortador', moves: ['corrida', 'arco', 'salto', 'corrida', 'leque'], shot: 'papel' },
  quadro: { name: 'QUADRO SEM ETIQUETA', hp: 34, w: 44, h: 44, frame: 'mini_quadro', moves: ['leque', 'radial', 'leque', 'cliente'], shot: 'choque', fundo: true },
  balanceador: { name: 'BALANCEADOR SEM EQUILÍBRIO', hp: 42, w: 44, h: 40, frame: 'mini_balanceador', moves: ['arco', 'feixe', 'salto', 'chama', 'radial'], shot: 'popup' },
  pombo: { name: 'POMBO-CORREIO CORPORATIVO', hp: 38, w: 36, h: 32, frame: 'mini_pombo', moves: ['salto', 'arco', 'leque', 'salto', 'radial'], shot: 'laudo2' },
} satisfies Record<string, Mini>;
export type MiniId = keyof typeof MINIS;

function def(m: Mini): EnemyDef {
  return {
    fly: m.fundo, touch: !m.fundo,
    w: m.w, h: m.h, hp: m.hp, score: 3000, debris: 'papel', mini: m.name,
    init(e, w) { e.hp = Math.round(m.hp * w.run.diff.bossHp); w.sfx('rugido'); },
    update(e, w) {
      const mv: Move = MOVES[m.moves[e.b % m.moves.length]];
      if (e.state === 0) {
        e.vx = 0;
        e.dir = Math.sign(w.near(e.x).x - e.x) || 1;
        if (e.t > 46 * w.run.diff.wait) { e.go(1); w.sfx('aviso'); }
      } else if (e.t >= ARM && mv.run(e, w, e.t - ARM, m)) { e.b++; e.go(0); }
      if (m.fundo) e.x = w.cam.x + 240 + Math.sin(e.age * 0.018) * 62;
      e.x = Math.max(w.cam.x + 26, Math.min(w.cam.x + 454, e.x));
    },
    onDeath(e, w) { w.explode(e.x, e.y - 20, 50); w.dropItem(e.id % 2 ? 'S' : 'M', e.x, e.y - 20); w.sfx('chefe'); w.shake(6); },
    draw(e, p, w) {
      const mv: Move = MOVES[m.moves[e.b % m.moves.length]], arm = e.state === 1 && e.t < ARM;
      p.foot(m.frame, e.x + (arm && p.t % 4 < 2 ? 1 : 0), e.y + 1, e.dir < 0, e.flash > 0);
      if (arm) p.text('!', e.x, e.y - e.h - 22, 0xff5050);
      if (e.state === 1) mv.draw?.(e, p, w, e.t - ARM);
    },
  };
}
export const minis = Object.fromEntries(Object.entries(MINIS).map(([k, m]) => [k, def(m)])) as Record<MiniId, EnemyDef>;
