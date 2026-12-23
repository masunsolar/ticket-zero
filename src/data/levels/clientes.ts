import type { LevelData, Section } from '../../sim/level';
import type { ItemId } from '../../sim/types';
import type { BossId } from '../../sim/bosses';

/** Capítulo "Os Clientes": corredor curto de laboratório, antessala com checkpoint e a luta. */
const door = (gun: ItemId, can: ItemId, talk: string): Section => ({
  size: 18, checkpoint: [9, 14], tiles: [['#', 0, 14, 18, 3], ['#', 8, 0, 10, 3]],
  foes: [['drone', 3, 6, gun], ['drone', 6, 7, can]],
  decor: [['d_geladeira', 3, 14], ['d_centrifuga', 6, 14], ['d_senha', 12.5, 7]],
  radio: [[3, 'duda', talk]],
});
/** O teto fechado vira chão quando a gravidade inverte. */
const arena = (boss: BossId, plats: [number, number][]): Section => ({
  size: 30, boss, tiles: [['#', 0, 14, 30, 3], ['#', 0, 0, 30, 3], ...plats.map(([x, y]): Section['tiles'][number] => ['=', x, y, 4])],
});
const subtitle = 'CAPÍTULO: OS CLIENTES', theme = 'laboratorio', dir = 'right', start: [number, number] = [4, 14];

export const urgencia: LevelData = {
  name: 'LIBERA PRA MIM?', subtitle, theme, dir, start,
  sections: [
    {
      size: 44,
      tiles: [['#', 0, 14, 22, 3], ['#', 26, 14, 18, 3], ['=', 12, 11, 5], ['=', 30, 11, 5], ['=', 36, 8, 5]],
      foes: [['urgente', 16, 14], ['foto', 14, 11], ['urgente', 30, 14], ['jato', 32, 11], ['perguntinha', 38, 14], ['drone', 24, 6, 'C']],
      decor: [['d_bancada', 6, 14], ['d_geladeira', 11, 14], ['d_centrifuga', 20, 14], ['d_bancada', 32, 14], ['d_etiquetadora', 38.5, 8], ['d_cartaz', 28, 10]],
      radio: [[5, 'duda', 'LABORATÓRIO CLIENTE. QUATRO CHAMADOS ABERTOS, TODOS COMEÇAM COM "JÁ QUE VOCÊ ESTÁ CONECTADO".']],
    },
    door('S', 'C', 'DONA URGÊNCIA. SE ELA PEDIR PRA LIBERAR LAUDO, ATIRE NAS FOLHAS ANTES DO PRAZO.'),
    arena('urgencia', [[7, 11], [19, 11]]),
  ],
};
export const minutinho: LevelData = {
  name: 'SÓ UM MINUTINHO', subtitle, theme, dir, start,
  sections: [
    {
      size: 46,
      tiles: [['#', 0, 14, 10, 3], ['#', 18, 14, 12, 3], ['#', 37, 14, 9, 3], ['=', 21, 11, 5]],
      props: [{ t: 'mover', x: 10.5, y: 13, w: 2, dx: 5, period: 220, skin: 'cadeira' }, { t: 'mover', x: 30.5, y: 13, w: 2, dx: 4, period: 200, skin: 'cadeira' }, { t: 'shock', x: 24, y: 14, w: 3, period: 200 }],
      foes: [['perguntinha', 9, 14], ['perguntinha', 27, 14], ['foto', 23, 11], ['naomexi', 28, 14], ['laser', 42, 14], ['drone', 14, 6, 'E']],
      decor: [['d_bancada', 5, 14], ['d_etiquetadora', 20, 14], ['d_geladeira', 39, 14]],
      radio: [[5, 'duda', 'O PRÓXIMO SÓ QUER UM MINUTINHO. LEVA ÁGUA, LANCHE E UM TRAVESSEIRO.']],
    },
    door('M', 'C', 'QUANDO O CABO MIRAR EM VOCÊ, SAI DA LINHA. SE PEGAR, PULA TRÊS VEZES.'),
    arena('minutinho', [[5, 11], [21, 11]]),
  ],
};
export const clicador: LevelData = {
  name: 'EU NÃO FIZ NADA', subtitle, theme, dir, start,
  sections: [
    {
      size: 46,
      tiles: [['#', 0, 14, 8, 3], ['>', 8, 14, 8, 3], ['#', 16, 14, 5, 3], ['<', 26, 14, 8, 3], ['#', 34, 14, 12, 3], ['=', 21, 12, 4], ['=', 36, 11, 5]],
      props: [{ t: 'press', x: 11, y: 4, len: 10, period: 170 }, { t: 'press', x: 29, y: 4, len: 10, period: 170, phase: 85 }],
      foes: [['naomexi', 18, 14], ['foto', 20, 14], ['matricial', 35, 14], ['offline', 41, 14], ['urgente', 44, 14], ['drone', 22, 6, 'A']],
      decor: [['d_centrifuga', 5, 14], ['d_analisador', 40, 14]],
      radio: [[5, 'duda', 'ESSE AQUI TEM TRÊS DOUTORADOS E CLICOU EM TUDO. NINGUÉM SABE COMO ELE FEZ.']],
    },
    door('L', 'C', 'ELE PROVOCA ERRO IMPOSSÍVEL. LÊ O AVISO NO MEIO DA TELA ANTES DE CORRER.'),
    arena('clicador', [[8, 11], [18, 11]]),
  ],
};
export const gestora: LevelData = {
  name: 'ERA PRA ONTEM', subtitle, theme, dir, start,
  sections: [
    {
      size: 48,
      tiles: [['#', 0, 14, 9, 3], ['#', 19, 14, 10, 3], ['#', 38, 14, 10, 3], ['=', 23, 11, 5]],
      props: [{ t: 'sheet', x: 10, y: 13, w: 3, period: 210 }, { t: 'sheet', x: 14.5, y: 12, w: 4, period: 210, phase: 180 }, { t: 'mover', x: 29, y: 13, w: 3, dx: 6, period: 240, skin: 'metal' }],
      foes: [['urgente', 8, 14], ['jato', 25, 11], ['laser', 27, 14], ['perguntinha', 24, 14], ['foto', 42, 14], ['urgente', 46, 14], ['drone', 13, 6, 'C'], ['drone', 33, 5, 'V']],
      decor: [['d_bancada', 5, 14], ['d_analisador', 24, 14], ['d_etiquetadora', 40, 14], ['d_geladeira', 45, 14]],
      radio: [[5, 'duda', 'A GESTORA. QUER QUATRO COISAS AO MESMO TEMPO E NENHUMA ESTÁ NO CHAMADO.']],
    },
    door('F', 'E', 'O ANALISADOR AGUENTA TIRO. MIRA NELA, NÃO NELE. DEPOIS DESSA, SÓ FALTA A IMPRESSORA.'),
    arena('gestora', [[4, 11], [14, 11]]),
  ],
};
