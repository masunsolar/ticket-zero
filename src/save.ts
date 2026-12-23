import type { Action } from './input/input';

/** O que fica guardado entre partidas. */
export interface Save {
  music: number; sfx: number; shake: boolean;
  hiscore: number;
  /** Maior fase já alcançada (0 a 4), liberada em "Continuar da fase". */
  reached: number;
  finished: boolean;
  keys: [Record<Action, string>, Record<Action, string>] | null;
  pad: Record<Action, number> | null;
}
const KEY = 'ticket-zero';
const DEFAULTS: Save = { music: 6, sfx: 8, shake: true, hiscore: 0, reached: 0, finished: false, keys: null, pad: null };

/** Mescla o que veio do disco com os padrões, descartando campos de tipo errado. */
export function parseSave(raw: string | null): Save {
  const s: Save = { ...DEFAULTS };
  try {
    const o: unknown = JSON.parse(raw ?? '{}');
    if (typeof o !== 'object' || o === null) return s;
    const r = o as Record<string, unknown>;
    const num = (k: 'music' | 'sfx' | 'hiscore' | 'reached', max: number): void => {
      const v = r[k];
      if (typeof v === 'number' && Number.isFinite(v)) s[k] = Math.max(0, Math.min(max, Math.floor(v)));
    };
    num('music', 10); num('sfx', 10); num('hiscore', 1e9); num('reached', 4);
    if (typeof r.shake === 'boolean') s.shake = r.shake;
    if (typeof r.finished === 'boolean') s.finished = r.finished;
    if (Array.isArray(r.keys) && r.keys.length === 2) s.keys = r.keys as Save['keys'];
    if (typeof r.pad === 'object' && r.pad) s.pad = r.pad as Save['pad'];
  } catch { /* dado corrompido: segue com os padrões */ }
  return s;
}

function load(): Save {
  // Em aba anônima ou iframe restrito, só acessar localStorage já pode lançar erro.
  try { return parseSave(localStorage.getItem(KEY)); } catch { return parseSave(null); }
}
export const save: Save = load();
export function persist(): void {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* sem armazenamento: o jogo continua */ }
}
