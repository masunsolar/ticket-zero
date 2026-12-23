import type { BossId } from '../../sim/bosses';
import type { LevelData, Section, ThemeId } from '../../sim/level';

/** Antessala curta com armas à escolha: o final é uma luta atrás da outra, sem enrolação. */
const sala = (talk: string, sign: string, a: string, b: string): Section => ({
  size: 32,
  tiles: [['#', 0, 14, 32, 3], ['=', 8, 11, 5], ['=', 19, 11, 5]],
  foes: [['drone', 12, 6, a], ['drone', 20, 5, b], ['drone', 26, 7, 'C']],
  decor: [['d_bebedouro', 4, 14], ['d_cartaz', 15, 10], ['d_planta', 27, 14]],
  signs: [[15, 5, sign]],
  radio: [[3, 'duda', talk]],
});
/** O checkpoint fica dentro da arena: tentar de novo cai direto na luta. */
const arena = (boss: BossId, plats: [number, number, number][]): Section => ({
  size: 30, boss, checkpoint: [6, 14], tiles: [['#', 0, 14, 30, 3], ...plats.map(([x, y, w]) => ['=', x, y, w] as ['=', number, number, number])],
});
const level = (name: string, theme: ThemeId, sections: Section[]): LevelData => ({ name, subtitle: 'CHAMADO SUPREMO', theme, dir: 'right', start: [3, 14], sections });

export const gaucho = level('ATENDE ESSE TELEFONE', 'pampa', [
  sala('TÉO, A IMPRESSORA CAIU, MAS O TELEFONE NÃO PARA. É ELE. O QUE NUNCA ABRE CHAMADO.', 'TIRO ROSA SE REBATE:\n{pulo} NO AR, NA HORA CERTA', 'L', 'M'),
  arena('gaucho', [[4, 11, 5], [21, 11, 5]]),
]);
export const supremo = level('O CHAMADO SUPREMO', 'infinito', [
  sala('NÃO TEM MAIS FILA, TÉO. É SÓ ESSE. O ÚLTIMO. EU TÔ AQUI NO RÁDIO.', 'MIRE NO QUE ESTIVER ACESO', 'M', 'S'),
  arena('supremo', [[2, 11, 4], [10, 11, 4]]),
]);
export const exigente = level('ASSIM NÃO TÁ BOM', 'reparticao', [
  sala('A PRÓXIMA PEDIU UM AJUSTE. NO AJUSTE. DO AJUSTE. RESPIRA E VAI.', 'O QUE É VERDE É SEGURO\nO QUE É VERMELHO AVISA', 'S', 'F'),
  arena('exigente', [[8, 11, 5], [17, 11, 5]]),
]);
