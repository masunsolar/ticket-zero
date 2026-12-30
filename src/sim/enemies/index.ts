import type { EnemyDef } from './base';
import { foto, naomexi, perguntinha, urgente } from './clients';
import { cronometro, paciente } from './lab';
import { jato, laser, matricial, offline } from './printers';
import { minis, type MiniId } from './mini';
import { avanca, corre, disjuntor, vigia } from './fundo';
import { chave, copia, trabalho, travado } from './sonda';
import { cabo, computador, drone, email, kaua } from './special';

export { Enemy, type EnemyDef } from './base';
export type EnemyKind =
  | 'urgente' | 'naomexi' | 'foto' | 'perguntinha'
  | 'jato' | 'laser' | 'matricial' | 'offline'
  | 'drone' | 'kaua' | 'cabo' | 'email' | 'caixote'
  | 'paciente' | 'cronometro' | 'computador'
  | 'corre' | 'avanca' | 'vigia' | 'disjuntor' | 'chave' | 'trabalho' | 'travado' | 'copia' | MiniId;

/** Obstáculo da perseguição final: caixote que a esteira arrasta para a boca da Impressora-Mãe. */
const caixote: EnemyDef = {
  w: 18, h: 18, hp: 3, score: 50, debris: 'papel', fly: true,
  update(e, w) { e.vx = -1.7; if (e.x < w.cam.x + 90) w.killEnemy(e); },
  draw(e, p) { p.foot('caixote', e.x, e.y, false, e.flash > 0); },
};

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  urgente, naomexi, foto, perguntinha, jato, laser, matricial, offline, drone, kaua, cabo, email, caixote, paciente, cronometro, computador, corre, avanca, vigia, disjuntor, chave, trabalho, travado, copia, ...minis,
};
