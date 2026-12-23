import type { LevelData } from '../../sim/level';

/** Mecânica: folhas que são impressas e recolhidas, e cabeçotes que despejam tinta. */
export const fase5: LevelData = {
  name: 'NÚCLEO DE IMPRESSÃO', subtitle: 'DENTRO DA IMPRESSORA-MÃE', theme: 'nucleo', dir: 'right', start: [4, 14],
  sections: [
    {
      size: 32,
      tiles: [['#', 0, 14, 12, 3], ['#', 24, 14, 8, 3]],
      props: [{ t: 'sheet', x: 13, y: 13, w: 4, period: 220 }, { t: 'sheet', x: 18, y: 12, w: 4, period: 220, phase: 190 }],
      foes: [['matricial', 29, 14], ['urgente', 9, 14]],
      decor: [['d_cartucho', 3, 14], ['d_rolo', 8, 10], ['d_cartucho2', 27, 14]],
      signs: [[10, 5, 'FOLHA PISCANDO\nVAI SER RECOLHIDA']],
      radio: [[5, 'mae', 'ERRO 0X001: TÉCNICO NÃO AUTORIZADO NA BANDEJA.'], [8, 'duda', 'EDUCADA ELA. CORRE, TÉO.']],
    },
    { // cabeçote
      size: 34,
      tiles: [['#', 0, 14, 34, 3], ['#', 4, 0, 26, 4], ['=', 9, 11, 4], ['=', 20, 11, 4]],
      props: [{ t: 'head', x: 6, y: 4.5, w: 22, len: 9.5, period: 130 }],
      foes: [['jato', 22, 11], ['offline', 16, 14], ['urgente', 30, 14], ['drone', 5, 6, 'L']],
      decor: [['d_cartucho', 2, 14], ['d_cartucho2', 32, 14]],
      signs: [[3, 8, 'FUJA DA LINHA\nROSA']],
    },
    { // braços de manutenção e torretas
      size: 38,
      tiles: [['#', 0, 14, 38, 3], ['#', 0, 0, 38, 3], ['#', 20, 3, 3, 10], ['=', 32, 11, 4]],
      props: [{ t: 'braco', x: 10, y: 3, len: 10, period: 260 }, { t: 'torreta', x: 19, y: 12.5, dir: -1, period: 230, phase: 100 }, { t: 'braco', x: 28, y: 3, len: 9, period: 260, phase: 65 }, { t: 'goteira', x: 15, y: 3, period: 170 }, { t: 'queda', x: 34, y: 3, len: 11, skin: 'toner' }],
      foes: [['urgente', 15, 14], ['foto', 34, 11], ['matricial', 36, 14]],
      decor: [['d_cartucho', 4, 14], ['d_rolo', 25, 8]],
      radio: [[2, 'mae', 'ERRO 0X014: CORPO ESTRANHO NO CAMINHO DO PAPEL. INICIANDO LIMPEZA.']],
    },
    { // roletes e folhas
      size: 36, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 5, 3], ['>', 5, 14, 6, 3], ['<', 15, 14, 6, 3], ['#', 21, 14, 2, 3], ['#', 32, 14, 4, 3]],
      props: [{ t: 'sheet', x: 11, y: 12, w: 4, period: 200 }, { t: 'sheet', x: 23.5, y: 13, w: 3, period: 210 }, { t: 'sheet', x: 27.5, y: 11, w: 4, period: 210, phase: 180 }],
      foes: [['drone', 6, 6, 'E'], ['foto', 19, 14], ['naomexi', 34, 14], ['laser', 33.5, 14]],
      decor: [['d_rolo', 3, 9]],
    },
    { // o papel anda e a câmera também; segredo no bloco de tinta
      size: 80, checkpoint: [2, 14], auto: 0.8,
      tiles: [['#', 0, 14, 10, 3], ['>', 14, 14, 10, 3], ['#', 18, 0, 3, 13], ['#', 28, 14, 14, 3], ['#', 31, 11, 6, 3], ['.', 32, 12, 4, 2], ['?', 31, 12, 1, 2], ['<', 46, 14, 10, 3], ['#', 49, 0, 4, 13], ['#', 60, 14, 20, 3], ['#', 66, 0, 3, 13]],
      props: [{ t: 'desmorona', x: 10, y: 14, w: 4 }, { t: 'sheet', x: 24.5, y: 13, w: 3, period: 200 }, { t: 'segredo', x: 34, y: 12.6, item: 'E' }, { t: 'desmorona', x: 42, y: 13, w: 4 }, { t: 'mover', x: 56.5, y: 13, w: 3, dy: -2, period: 170, skin: 'papel' }, { t: 'bobina', x: 63, y: 14, period: 150 }, { t: 'shock', x: 71, y: 14, w: 3, period: 190 }],
      foes: [['urgente', 9, 14], ['urgente', 22, 14], ['jato', 39, 14], ['urgente', 40, 14], ['foto', 54, 14], ['urgente', 64, 14], ['naomexi', 75, 14]],
      decor: [['d_cartucho2', 5, 14], ['d_rolo', 30, 7], ['d_cartucho', 77, 14]],
      radio: [[3, 'duda', 'ELA PUXOU O PAPEL COM VOCÊ EM CIMA. NÃO DEIXA A BORDA TE PEGAR.']],
    },
    { // Kauã imprime tudo
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 7, 11, 5], ['=', 15, 8, 5], ['=', 22, 11, 5]],
      foes: [['kaua', 14, 14, 'imprimir'], ['perguntinha', 24, 14], ['matricial', 28, 14], ['jato', 17.5, 8], ['drone', 6, 6, 'C']],
      decor: [['d_cartucho', 4, 14], ['d_cartucho2', 12, 14], ['d_rolo', 20, 6]],
      radio: [[2, 'duda', 'COMO O KAUÃ ENTROU AÍ DENTRO? NÃO RESPONDE. NÃO QUERO SABER.']],
    },
    { // mini-chefe
      size: 32, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 4], ['=', 14, 8, 4], ['=', 23, 11, 4]],
      decor: [['d_cartucho', 2, 14], ['d_cartucho2', 30, 14]],
      radio: [[2, 'mae', 'ERRO 0X0A0: CHAMANDO A PLOTTER. ELA IMPRIME EM TAMANHO REAL.']],
      arena: [[['plotter', 25, 14]]],
    },
    { // fila final
      size: 32,
      tiles: [['#', 0, 14, 3, 3], ['>', 3, 14, 12, 3], ['<', 15, 14, 12, 3], ['#', 27, 14, 5, 3], ['=', 5, 11, 5], ['=', 13, 8, 5], ['=', 21, 11, 5]],
      decor: [['d_senha', 15.5, 5]],
      arena: [
        [['offline', 28.5, 14], ['urgente', 2, 14, 'atras'], ['urgente', 31, 14]],
        [['laser', 29, 14], ['jato', 7, 11], ['foto', 23, 11]],
        [['matricial', 29, 14], ['matricial', 2, 14], ['naomexi', 23, 11]],
        [['urgente', 31, 14], ['urgente', 2, 14, 'atras'], ['foto', 15, 8], ['jato', 23.5, 11]],
      ],
    },
    { // tudo junto
      size: 38, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 5, 3], ['#', 15, 14, 9, 3], ['#', 13, 0, 13, 4], ['#', 34, 14, 4, 3]],
      props: [{ t: 'sheet', x: 6, y: 13, w: 3, period: 200 }, { t: 'sheet', x: 10.5, y: 12, w: 4, period: 200, phase: 170 }, { t: 'head', x: 16, y: 4.5, w: 7, len: 9.5, period: 140 }, { t: 'mover', x: 25, y: 13, w: 3, dx: 5, period: 220, skin: 'papel' }],
      foes: [['foto', 22, 14], ['drone', 10, 6, 'S'], ['drone', 27, 6, 'V'], ['urgente', 36, 14]],
    },
    {
      size: 18, checkpoint: [9, 14], tiles: [['#', 0, 14, 18, 3]],
      foes: [['drone', 3, 6, 'M'], ['drone', 7, 6, 'R']],
      decor: [['d_cartucho', 4, 14], ['d_rolo', 9, 8], ['d_cartucho2', 14, 14]],
      radio: [[4, 'duda', 'É ELA. LÊ O VISOR: CADA CÓDIGO É UM ATAQUE. E TÉO... TRAZ MEU CAFÉ NA VOLTA.']],
    },
    { size: 30, boss: 'mae', tiles: [['#', 0, 14, 30, 3], ['=', 4, 11, 4], ['=', 13, 11, 4]] },
  ],
};
