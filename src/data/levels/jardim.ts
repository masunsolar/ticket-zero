import type { LevelData } from '../../sim/level';

/**
 * Mecânica: dois andares e água embaixo. Por cima é rápido, mas exige pulo e tem mais tiro; por baixo a água
 * atrasa, e deitar nela mergulha: nada acerta. A água também leva choque: quando pisca, hora de subir.
 * Sobre água com choque as plataformas ficam na linha 12: o fundo é a 15 e o pulo alcança 3 blocos.
 */
export const jardim: LevelData = {
  name: 'JARDIM ALAGADO', subtitle: 'O ASPERSOR ATUALIZOU SOZINHO', theme: 'jardim', dir: 'right', start: [3, 14],
  sections: [
    { // a água e o mergulho
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['~', 8, 14, 9], ['~', 22, 14, 7], ['=', 9, 11, 6], ['=', 17, 8, 6], ['=', 25, 8, 5]],
      foes: [['foto', 19, 8], ['urgente', 20, 14], ['jato', 28, 8]],
      decor: [['d_poste', 5, 14], ['d_arbusto', 18.5, 14], ['d_arbusto', 30, 14]],
      signs: [[12, 5, '↓ NA ÁGUA\nMERGULHA']],
      radio: [[4, 'duda', 'O ALMOXARIFADO FICA DO OUTRO LADO DO JARDIM. QUE AGORA É UM LAGO.'], [15, 'duda', 'POR CIMA É MAIS RÁPIDO. POR BAIXO DÁ PRA MERGULHAR. ESCOLHE.']],
    },
    { // rota de cima com prêmio, rota de baixo com fila
      size: 34,
      tiles: [['#', 0, 14, 34, 3], ['~', 6, 14, 12], ['~', 23, 14, 7], ['=', 1, 11, 5], ['=', 8, 9, 6], ['=', 16, 7, 7], ['=', 25, 9, 6]],
      foes: [['foto', 11, 9], ['naomexi', 20, 7], ['matricial', 28, 9], ['urgente', 14, 14], ['urgente', 21, 14], ['perguntinha', 32, 14], ['drone', 14, 4, 'S']],
      decor: [['d_arbusto', 3, 14], ['d_poste', 20, 14], ['d_arbusto', 31.5, 14]],
    },
    { // água eletrificada
      size: 34,
      tiles: [['#', 0, 14, 34, 3], ['~', 5, 14, 24], ['=', 6, 12, 4], ['=', 12, 12, 4], ['=', 18, 12, 4], ['=', 24, 12, 4], ['=', 9, 9, 4], ['=', 20, 9, 5]],
      props: [{ t: 'raia', x: 5, y: 14, w: 24, period: 300 }],
      foes: [['jato', 11, 9], ['foto', 22, 9], ['urgente', 31, 14], ['drone', 6, 5, 'C']],
      decor: [['d_poste', 2, 14], ['d_arbusto', 31, 14]],
      signs: [[2.5, 6, 'ÁGUA PISCOU:\nSOBE!']],
      radio: [[2, 'duda', 'ALGUÉM DEIXOU UMA EXTENSÃO DENTRO DO LAGO. QUANDO A ÁGUA PISCAR, SAI DELA.']],
    },
    { // muro com vão baixo; o segredo fica dentro dele
      size: 34, checkpoint: [3, 14],
      tiles: [['#', 0, 14, 34, 3], ['#', 11, 0, 7, 13], ['?', 13, 10, 3, 3], ['~', 21, 14, 8], ['=', 21, 11, 4], ['=', 27, 9, 5]],
      props: [{ t: 'segredo', x: 14, y: 11, item: 'E' }, { t: 'garra', x: 7, y: 14 }, { t: 'goteira', x: 20, y: 1, period: 170 }],
      foes: [['foto', 30, 9], ['urgente', 31, 14]],
      decor: [['d_arbusto', 4, 14], ['d_arbusto', 32, 14]],
      radio: [[3, 'duda', 'MURO BAIXO. DESLIZA. E CUIDADO: A RAIZ AÍ NO CHÃO É CABO.']],
    },
    { // mini-chefe
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 4, 11, 5], ['=', 22, 11, 5], ['=', 12, 8, 7]],
      decor: [['d_poste', 2, 14], ['d_arbusto', 14, 14], ['d_poste', 30, 14]],
      radio: [[6, 'duda', 'CORTADOR DE GRAMA COM INTELIGÊNCIA ARTIFICIAL. SÓ FALTOU A INTELIGÊNCIA.']],
      arena: [[['urgente', 31, 14], ['urgente', 2, 14, 'atras']], [['cortador', 27, 14]]],
    },
    { // pontes que cedem sobre a água com choque
      size: 38, checkpoint: [3, 14],
      tiles: [['#', 0, 14, 38, 3], ['~', 7, 14, 24], ['=', 13, 12, 3], ['=', 21, 12, 3], ['=', 10, 9, 5], ['=', 18, 9, 6], ['=', 27, 9, 5]],
      props: [{ t: 'desmorona', x: 8, y: 12, w: 4 }, { t: 'desmorona', x: 17, y: 12, w: 3 }, { t: 'desmorona', x: 25, y: 12, w: 4 }, { t: 'raia', x: 7, y: 14, w: 24, period: 320 }],
      foes: [['matricial', 20, 9], ['jato', 29, 9], ['foto', 12, 9], ['urgente', 34, 14]],
      decor: [['d_arbusto', 5, 14], ['d_poste', 33, 14]],
    },
    { // vitórias-régias (plataformas móveis) e o Kauã
      size: 38,
      tiles: [['#', 0, 14, 38, 3], ['~', 9, 14, 21], ['=', 1, 11, 4], ['=', 7, 8, 5], ['=', 15, 6, 6], ['=', 24, 8, 5]],
      props: [{ t: 'mover', x: 10, y: 12, w: 3, dx: 6, period: 300, skin: 'papel' }, { t: 'mover', x: 26, y: 12, w: 3, dx: -5, period: 300, skin: 'papel' }, { t: 'torreta', x: 33, y: 12.5, dir: -1, period: 230 }],
      foes: [['kaua', 5, 14, 'cabo'], ['naomexi', 18, 6], ['foto', 26, 8], ['perguntinha', 31, 14], ['drone', 20, 3, 'L']],
      decor: [['d_poste', 3, 14], ['d_arbusto', 35, 14]],
    },
    { // reta final: tudo junto, com respiro no fim
      size: 38,
      tiles: [['#', 0, 14, 38, 3], ['~', 5, 14, 10], ['~', 19, 14, 11], ['=', 6, 11, 4], ['=', 12, 9, 5], ['=', 20, 12, 4], ['=', 25, 9, 6]],
      props: [{ t: 'raia', x: 19, y: 14, w: 11, period: 280 }, { t: 'garra', x: 17, y: 14 }, { t: 'goteira', x: 32, y: 1, period: 160 }],
      foes: [['laser', 14, 9], ['foto', 28, 9], ['urgente', 17, 14], ['urgente', 33, 14], ['urgente', 24, 14, 'atras']],
      decor: [['d_arbusto', 3, 14], ['d_poste', 16, 14], ['d_arbusto', 35, 14]],
    },
    {
      size: 18, checkpoint: [4, 14],
      tiles: [['#', 0, 14, 18, 3]],
      foes: [['drone', 2, 6, 'M']],
      decor: [['d_poste', 8, 14], ['d_arbusto', 13, 14]],
      radio: [[3, 'duda', 'É A CENTRAL DE IRRIGAÇÃO. ELA MIRA NA SUA ALTURA: MUDA DE ANDAR OU DEITA.']],
    },
    { // o lago precisa bater com LAKE em bosses/irriga.ts
      size: 30, boss: 'irriga',
      tiles: [['#', 0, 14, 30, 3], ['~', 3, 14, 17], ['=', 4, 12, 5], ['=', 13, 12, 5], ['=', 8, 9, 6]],
    },
  ],
};
