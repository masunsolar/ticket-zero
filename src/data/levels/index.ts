import type { SongId } from '../../audio/songs';
import { compile, type LevelData } from '../../sim/level';
import { clicador, gestora, minutinho, urgencia } from './clientes';
import { fachada } from './fachada';
import { fase1 } from './fase1';
import { fase2 } from './fase2';
import { fase3 } from './fase3';
import { fase4 } from './fase4';
import { fase5 } from './fase5';
import { jardim } from './jardim';
import { sonda } from './sonda';
import { exigente, gaucho, supremo } from './supremos';
import { tunel } from './tunel';

/** Ordem da campanha. `tag` é o nome curto no menu; as músicas ficam aqui, e não na cena. */
export interface Stage extends LevelData { tag: string; song: SongId; bossSong: SongId;
  /** Lutas finais: tentar de novo não gasta continue. */
  final?: boolean }
const lab = (d: LevelData, n: number): Stage => ({ ...d, tag: `CLIENTE ${n}/4`, song: 'lab', bossSong: 'cliente' });
export const LEVELS: Stage[] = [
  { ...fase1, tag: 'FASE 1', song: 'fase1', bossSong: 'chefe' },
  { ...jardim, tag: 'FASE 2', song: 'jardim', bossSong: 'chefe' },
  { ...fase2, tag: 'FASE 3', song: 'fase2', bossSong: 'chefe' },
  { ...tunel, tag: 'FASE 4', song: 'tunel', bossSong: 'chefe' },
  { ...fase3, tag: 'FASE 5', song: 'fase3', bossSong: 'chefe' },
  { ...fase4, tag: 'FASE 6', song: 'fase4', bossSong: 'chefe' },
  { ...fachada, tag: 'FASE 7', song: 'fachada', bossSong: 'chefe' },
  lab(urgencia, 1), lab(minutinho, 2), lab(clicador, 3), lab(gestora, 4),
  { ...sonda, tag: 'FASE 8', song: 'sonda', bossSong: 'chefe' },
  { ...fase5, tag: 'FASE 9', song: 'fase5', bossSong: 'final' },
  { ...gaucho, tag: 'ULTIMATE 1', song: 'fase5', bossSong: 'gaucho', final: true },
  { ...exigente, tag: 'ULTIMATE 2', song: 'fase5', bossSong: 'exigente', final: true },
  { ...supremo, tag: 'CHAMADO SUPREMO', song: 'fase5', bossSong: 'supremo', final: true },
];
/** Primeira e última fase do capítulo dos clientes, que também formam o modo Chefes. */
export const CLIENTS: readonly [first: number, last: number] = [7, 10];
/** Checkpoint da antessala do chefe. */
export const bossDoor = (n: number): number => compile(LEVELS[n]).checkpoints.length - 1;
