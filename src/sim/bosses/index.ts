import type { World } from '../world';
import type { Boss } from './base';
import { Clicador } from './clicador';
import { Exigente } from './exigente';
import { Gaucho } from './gaucho';
import { Gestora } from './gestora';
import { Supremo } from './supremo';
import { Hidra } from './hidra';
import { Impressauro } from './impressauro';
import { Mae } from './mae';
import { Minutinho } from './minutinho';
import { Prazo } from './prazo';
import { Urgencia } from './urgencia';
import { Valdemar } from './valdemar';

export type { Boss } from './base';
const BOSSES = { valdemar: Valdemar, impressauro: Impressauro, hidra: Hidra, prazo: Prazo, mae: Mae, urgencia: Urgencia, minutinho: Minutinho, clicador: Clicador, gestora: Gestora, gaucho: Gaucho, exigente: Exigente, supremo: Supremo };
export type BossId = keyof typeof BOSSES;
export const makeBoss = (id: BossId, w: World, bx: number, by: number): Boss => new BOSSES[id](w, bx, by);
