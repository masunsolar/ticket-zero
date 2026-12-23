import type { LevelData } from '../../sim/level';

/** Mecânica: esteiras que empurram e prensas que avisam antes de descer. */
export const fase2: LevelData = {
  name: 'ALMOXARIFADO DO PAPEL', subtitle: 'SUBSOLO 1, SETOR A4', theme: 'almoxarifado', dir: 'right', start: [4, 14],
  sections: [
    {
      size: 30,
      tiles: [['#', 0, 14, 10, 3], ['>', 10, 14, 12, 3], ['#', 22, 14, 8, 3], ['=', 14, 11, 4]],
      foes: [['urgente', 24, 14], ['jato', 27, 14]],
      decor: [['d_caixas', 5, 14], ['d_estante', 8, 14], ['d_caixas', 28, 14]],
      signs: [[14, 5, 'ESTEIRAS EMPURRAM VOCÊ']],
      radio: [[5, 'duda', 'ALMOXARIFADO. A TRILHA DE PAPEL SOBE ATÉ A IMPRESSORA-MÃE.']],
    },
    { // primeira prensa, sozinha, para aprender o ritmo
      size: 30,
      tiles: [['#', 0, 14, 30, 3], ['#', 8, 0, 4, 5], ['#', 17, 0, 6, 5]],
      props: [{ t: 'press', x: 9, y: 5, len: 8, period: 170 }, { t: 'press', x: 18, y: 5, len: 8, period: 170, phase: 60 }, { t: 'press', x: 20, y: 5, len: 8, period: 170, phase: 60 }],
      foes: [['urgente', 27, 14], ['matricial', 26, 14]],
      decor: [['d_caixas', 4, 14], ['d_cartaz', 14, 11], ['d_estante', 28, 14]],
      signs: [[4, 5, 'LUZ PISCOU, PRENSA DESCE']],
    },
    { // esteira contra + prensa
      size: 32,
      tiles: [['#', 0, 14, 5, 3], ['<', 5, 14, 14, 3], ['#', 19, 14, 3, 3], ['#', 25, 14, 7, 3], ['#', 9, 0, 8, 5], ['=', 21, 11, 4]],
      props: [{ t: 'press', x: 9, y: 5, len: 8, period: 200 }, { t: 'press', x: 14, y: 5, len: 8, period: 200, phase: 100 }],
      foes: [['foto', 23, 11], ['drone', 6, 8, 'L'], ['urgente', 29, 14]],
      decor: [['d_caixas', 28, 14]],
    },
    { // caixas em movimento sobre o poço
      size: 34, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 7, 3], ['#', 17, 14, 4, 3], ['#', 30, 14, 4, 3], ['=', 11, 10, 3]],
      props: [{ t: 'mover', x: 7.5, y: 14, w: 3, dx: 6, period: 260, skin: 'metal' }, { t: 'mover', x: 22, y: 14, w: 3, dy: -3, period: 200, skin: 'metal' }, { t: 'mover', x: 26, y: 12, w: 3, dy: 2.5, period: 220, skin: 'metal' }],
      foes: [['drone', 7, 7, 'V'], ['jato', 12.5, 10], ['naomexi', 19, 14], ['drone', 20, 5, 'S'], ['foto', 32, 14]],
      decor: [['d_estante', 4, 14]],
    },
    { // Kauã inverte as esteiras
      size: 34,
      tiles: [['#', 0, 14, 6, 3], ['>', 6, 14, 10, 3], ['#', 16, 14, 4, 3], ['>', 20, 14, 10, 3], ['#', 30, 14, 4, 3], ['=', 9, 11, 4], ['=', 23, 11, 4]],
      foes: [['kaua', 14, 14, 'esteira'], ['matricial', 18, 14], ['urgente', 26, 14], ['urgente', 29, 14], ['perguntinha', 32, 14], ['drone', 24, 7, 'C']],
      decor: [['d_caixas', 3, 14], ['d_caixas', 32, 14]],
      radio: [[2, 'duda', 'O KAUÃ DESCEU AÍ. NÃO DEIXA ELE ENCOSTAR EM BOTÃO NENHUM.']],
    },
    { // fila na esteira
      size: 32,
      tiles: [['#', 0, 14, 4, 3], ['>', 4, 14, 11, 3], ['<', 15, 14, 11, 3], ['#', 26, 14, 6, 3], ['=', 6, 11, 5], ['=', 20, 11, 5]],
      decor: [['d_senha', 15.5, 6], ['d_estante', 2, 14], ['d_estante', 29, 14]],
      arena: [
        [['urgente', 31, 14], ['jato', 22, 11]],
        [['matricial', 28, 14], ['foto', 8, 11], ['urgente', 2, 14, 'atras']],
        [['laser', 28, 14], ['urgente', 2, 14, 'atras'], ['urgente', 31, 14]],
      ],
    },
    { // corredor de prensas sobre esteira a favor
      size: 34, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 5, 3], ['>', 5, 14, 24, 3], ['#', 29, 14, 5, 3], ['#', 8, 0, 18, 5], ['=', 12, 11, 3], ['=', 20, 11, 3]],
      props: [{ t: 'press', x: 9, y: 5, len: 8, period: 180 }, { t: 'press', x: 16, y: 5, len: 8, period: 180, phase: 90 }, { t: 'press', x: 24, y: 5, len: 8, period: 180, phase: 40 }],
      foes: [['drone', 8, 6, 'E'], ['naomexi', 30, 14], ['offline', 31.5, 14]],
      decor: [['d_caixas', 3, 14]],
    },
    {
      size: 18, checkpoint: [9, 14], tiles: [['#', 0, 14, 18, 3]],
      foes: [['drone', 4, 6, 'M']],
      decor: [['d_caixas', 4, 14], ['d_cartaz', 9, 11], ['d_caixas', 14, 14]],
      radio: [[5, 'duda', 'SINAL ENORME À FRENTE. ELE É TODO BLINDADO... MENOS QUANDO ATOLA. TODA IMPRESSORA ATOLA.']],
    },
    { size: 30, boss: 'impressauro', tiles: [['#', 0, 14, 8, 3], ['>', 8, 14, 10, 3], ['#', 18, 14, 12, 3], ['=', 3, 11, 4], ['=', 11, 11, 4]], decor: [['d_estante', 27, 14]] },
  ],
};
