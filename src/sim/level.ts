import { TILE, VIEW_H } from './const';
import { RITMO } from '../data/ritmo';
import { Grid, T } from './physics';
import type { Who } from './types';
import type { EnemyKind } from './enemies';
import type { BossId } from './bosses';
import type { TrapSpec } from './traps';

/**
 * Formato das fases. Uma fase é uma lista de seções coladas uma na outra; dentro da seção as
 * coordenadas são locais e em blocos de 16 px. Assim dá para mudar uma seção sem recalcular o resto.
 */
/** '?' parece parede, mas deixa passar: esconde os segredos. '.' abre um vão em um bloco já desenhado. '~' é água. */
export type TileKind = '#' | '=' | '>' | '<' | '^' | '?' | '.' | '~';
export type FoeSpec = [kind: EnemyKind, x: number, y: number, param?: string];

export type PropSpec =
  | { t: 'mover'; x: number; y: number; w: number; dx?: number; dy?: number; period: number; phase?: number; skin: 'cadeira' | 'metal' | 'papel' }
  | { t: 'sheet'; x: number; y: number; w: number; period: number; phase?: number; skin?: 'aba' }
  | { t: 'press'; x: number; y: number; len: number; period: number; phase?: number }
  | { t: 'shock'; x: number; y: number; w: number; period: number; phase?: number }
  | { t: 'fan'; x: number; y: number; w: number; h: number; fx?: number; fy?: number; period?: number }
  | { t: 'head'; x: number; y: number; w: number; len: number; period: number }
  | { t: 'clock'; x: number; y: number }
  /** Calha que transborda em intervalos: a cortina d'água derruba quem pula dentro dela. */
  | { t: 'cascata'; x: number; y: number; w: number; h: number; period: number; phase?: number }
  | TrapSpec;

export interface Section {
  /** Largura (fases laterais) ou altura (fase vertical), em blocos. */
  size: number;
  tiles: [kind: TileKind, x: number, y: number, w: number, h?: number][];
  foes?: FoeSpec[];
  props?: PropSpec[];
  signs?: [x: number, y: number, text: string][];
  decor?: [frame: string, x: number, y: number][];
  /** Falas disparadas quando o jogador chega em `at` (x ou, na vertical, y). */
  radio?: [at: number, who: Who, text: string][];
  checkpoint?: [x: number, y: number];
  /** Trava a câmera nesta seção até todas as ondas serem atendidas. */
  arena?: FoeSpec[][];
  /** A câmera anda sozinha nesta seção, em pixels por passo. Quem fica para trás perde a vida. */
  auto?: number;
  boss?: BossId;
}

export interface LevelData {
  name: string;
  subtitle: string;
  theme: ThemeId;
  /** 'frente': vista por trás do Téo. Cada seção é uma sala de uma tela, vencida ao zerar a fila. */
  dir: 'right' | 'up' | 'frente';
  start: [x: number, y: number];
  timeLimit?: number;
  /** Liga a barra "Fila de chamados" (ver sim/sonda.ts). */
  fila?: boolean;
  sections: Section[];
}
export type ThemeId = 'escritorio' | 'almoxarifado' | 'servidores' | 'diretoria' | 'nucleo' | 'laboratorio' | 'pampa' | 'reparticao' | 'infinito' | 'jardim' | 'tunel' | 'fachada' | 'sonda';

export const ROWS = 17;

interface At { x: number; y: number }
export interface Level {
  data: LevelData;
  grid: Grid;
  start: At;
  foes: (At & { kind: EnemyKind; param: string; zone: number })[];
  props: PropSpec[];
  signs: (At & { text: string })[];
  decor: (At & { frame: string })[];
  radio: { at: number; who: Who; text: string }[];
  checkpoints: At[];
  autos: { x: number; w: number; speed: number }[];
  waters: { x: number; y: number; w: number; h: number }[];
  arenas: { x: number; y: number; w: number; h: number; waves: { kind: EnemyKind; x: number; y: number; param: string }[][] }[];
  boss: { id: BossId; x: number; y: number };
}

const CODE: Record<TileKind, number> = { '#': T.SOLID, '=': T.ONEWAY, '>': T.BELT_R, '<': T.BELT_L, '^': T.SPIKE, '?': T.FAKE, '.': T.EMPTY, '~': T.WATER };

/** Converte os dados de uma fase em grade de colisão e listas em pixels. */
export function compile(data: LevelData): Level {
  const up = data.dir === 'up';
  const total = data.sections.reduce((n, s) => n + s.size, 0);
  const grid = up ? new Grid(VIEW_COLS, total) : new Grid(total, ROWS);
  const lv: Level = {
    data, grid, start: { x: 0, y: 0 }, foes: [], props: [], signs: [], decor: [],
    radio: [], checkpoints: [], autos: [], waters: [], arenas: [], boss: { id: 'valdemar', x: 0, y: 0 },
  };
  // Na vertical a primeira seção fica embaixo e as outras são empilhadas para cima.
  let cursor = up ? total : 0;
  let last = data.start[0]; // coluna do último checkpoint
  data.sections.forEach((s, zone) => {
    if (up) cursor -= s.size;
    const ox = up ? 0 : cursor;
    const oy = up ? cursor : 0;
    const px = (x: number, y: number): At => ({ x: (x + ox) * TILE, y: (y + oy) * TILE });
    for (const [k, x, y, w, h = 1] of s.tiles) {
      if (k === '~') lv.waters.push({ ...px(x, y), w: w * TILE, h: h * TILE });
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) grid.set(ox + x + c, oy + y + r, CODE[k]);
    }
    for (const [kind, x, y, param = ''] of s.foes ?? []) lv.foes.push({ kind, param, zone, ...px(x, y) });
    for (const p of s.props ?? []) lv.props.push({ ...p, x: p.x + ox, y: p.y + oy });
    for (const [x, y, text] of s.signs ?? []) lv.signs.push({ text, ...px(x, y) });
    for (const [frame, x, y] of s.decor ?? []) lv.decor.push({ frame, ...px(x, y) });
    for (const [at, who, text] of s.radio ?? []) lv.radio.push({ who, text, at: (at + (up ? oy : ox)) * TILE });
    // Trecho comprido demais sem checkpoint próprio: usa o primeiro pedaço de chão calmo da seção.
    const auto = data.dir === 'right' && !s.checkpoint && !s.boss ? calmSpot(s, grid, ox, last + RITMO.checkpoint) : null;
    const at = s.checkpoint ?? auto;
    if (at) { lv.checkpoints.push(px(...at)); last = ox + at[0]; }
    if (s.arena) lv.arenas.push({
      x: ox * TILE, y: oy * TILE, w: s.size * TILE, h: s.size * TILE,
      waves: s.arena.map(w => w.map(([kind, x, y, param = '']) => ({ kind, param, ...px(x, y) }))),
    });
    if (s.auto) lv.autos.push({ x: ox * TILE, w: s.size * TILE, speed: s.auto });
    if (s.boss) lv.boss = { id: s.boss, ...px(0, 0) };
    if (zone === 0) lv.start = px(...data.start);
    if (!up) cursor += s.size;
  });
  return lv;
}

/** Primeiro ponto da seção, a partir da coluna `from`, com três blocos de chão firme e sem peça perigosa por perto. */
function calmSpot(s: Section, g: Grid, ox: number, from: number): [number, number] | null {
  // Numa fila travada o checkpoint tem de ficar na entrada, senão renascer pularia a fila.
  for (let c = 2; c < (s.arena ? 3 : s.size - 3); c++) {
    if (ox + c < from) continue;
    const firm = [-1, 0, 1].every(d => g.at(ox + c + d, 14) === T.SOLID && g.at(ox + c + d, 13) === T.EMPTY && g.at(ox + c + d, 12) === T.EMPTY);
    if (firm && (s.props ?? []).every(p => c < p.x - 4 || c > p.x + ('w' in p ? p.w ?? 1 : 1) + 4)) return [c, 14];
  }
  return null;
}

export const VIEW_COLS = 30;
/** Menor e maior rolagem vertical da câmera para uma fase. */
export const camRangeY = (g: Grid): [number, number] => [0, g.rows * TILE - VIEW_H];
