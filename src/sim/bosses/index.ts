import type { World } from '../world';
import type { Boss } from './base';
import { Hidra } from './hidra';
import { Impressauro } from './impressauro';
import { Mae } from './mae';
import { Prazo } from './prazo';
import { Valdemar } from './valdemar';

export type { Boss } from './base';
const BOSSES = { valdemar: Valdemar, impressauro: Impressauro, hidra: Hidra, prazo: Prazo, mae: Mae };
export type BossId = keyof typeof BOSSES;
export const makeBoss = (id: BossId, w: World, bx: number, by: number): Boss => new BOSSES[id](w, bx, by);
