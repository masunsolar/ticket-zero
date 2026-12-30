import type { Action } from './input/input';

/** O que fica guardado entre partidas. */
export interface Save {
  music: number; sfx: number; shake: boolean;
  hiscore: number;
  /** Maior fase já alcançada (índice em LEVELS), de onde o CONTINUAR parte. */
  reached: number;
  /** 2 = já conta as quatro fases dos clientes; 3 = já conta as lutas finais depois da Impressora-Mãe;
   * 4 = já conta o jardim, o túnel e a fachada; 5 = já conta "A Sonda Caiu". */
  version: number;
  finished: boolean;
  keys: [Record<Action, string>, Record<Action, string>] | null;
  pad: Record<Action, number> | null;
}
const KEY = 'ticket-zero';
const DEFAULTS: Save = { music: 6, sfx: 8, shake: true, hiscore: 0, reached: 0, version: 5, finished: false, keys: null, pad: null };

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
    num('music', 10); num('sfx', 10); num('hiscore', 1e9); num('reached', 15);
    // Antes dos clientes, o índice 4 era a última fase. Quem já tinha chegado lá continua com ela.
    const v = typeof r.version === 'number' ? r.version : 1;
    if (v < 2 && s.reached === 4) s.reached = 8;
    // Quem já terminou o jogo antes das lutas finais começa direto nelas.
    if (v < 3 && r.finished === true) s.reached = 9;
    // Três fases novas entraram no meio: cada índice antigo aponta para a mesma fase de antes.
    if (v < 4) s.reached = [0, 2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14][Math.min(s.reached, 11)];
    if (v < 5 && s.reached >= 11) s.reached = Math.min(15, s.reached + 1);
    if (typeof r.shake === 'boolean') s.shake = r.shake;
    if (typeof r.finished === 'boolean') s.finished = r.finished;
    if (Array.isArray(r.keys) && r.keys.length === 2) s.keys = r.keys as Save['keys'];
    if (typeof r.pad === 'object' && r.pad) s.pad = r.pad as Save['pad'];
  } catch { /* dado corrompido: segue com os padrões */ }
  return s;
}

function load(): Save {
  // Em iframe restrito, só acessar os cookies já pode lançar erro.
  try {
    const c = document.cookie.split('; ').find(s => s.startsWith(`${KEY}=`));
    // Sem cookie, aproveita o save das versões antigas, que ficava no localStorage.
    return parseSave(c ? decodeURIComponent(c.slice(KEY.length + 1)) : localStorage.getItem(KEY));
  } catch { return parseSave(null); }
}
export const save: Save = load();
export function persist(): void {
  // Um ano, renovado a cada gravação.
  try { document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(save))}; max-age=31536000; SameSite=Lax`; } catch { /* sem armazenamento: o jogo continua */ }
}
