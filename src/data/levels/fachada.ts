import type { LevelData } from '../../sim/level';

/**
 * Mecânica: subida por fora do prédio, na chuva. Quase todo andar tem dois caminhos e alguém no parapeito.
 * As calhas transbordam em intervalos e derrubam quem pula dentro da cortina. y local 0 é o topo da seção.
 */
export const fachada: LevelData = {
  name: 'A FACHADA', subtitle: 'PELO LADO DE FORA, NA CHUVA', theme: 'fachada', dir: 'up', start: [4, 16],
  sections: [
    {
      size: 18,
      tiles: [['#', 0, 16, 30, 2], ['=', 6, 13, 6], ['=', 18, 13, 6], ['=', 12, 10, 6], ['=', 3, 7, 7], ['=', 20, 7, 7], ['=', 11, 4, 8], ['=', 3, 1, 7], ['=', 20, 1, 7]],
      foes: [['urgente', 26, 16], ['foto', 21, 13], ['jato', 5, 7], ['foto', 24, 7], ['matricial', 15, 4]],
      decor: [['d_arcond', 9, 13], ['d_arcond', 25, 7]],
      signs: [[14, 6.5, 'CADA ANDAR TEM\nDOIS CAMINHOS']],
      radio: [[16, 'duda', 'O DIRETOR TRANCOU A PORTA. SOBRA A FACHADA. SÃO SÓ DOZE ANDARES.']],
    },
    { // calhas que transbordam, uma de cada lado, nunca juntas
      size: 18, checkpoint: [14, 16],
      tiles: [['=', 11, 16, 8], ['=', 2, 13, 7], ['=', 21, 13, 7], ['=', 11, 10, 8], ['=', 2, 7, 7], ['=', 21, 7, 7], ['=', 11, 4, 8], ['=', 3, 1, 6], ['=', 21, 1, 6]],
      props: [{ t: 'cascata', x: 9, y: 2, w: 2, h: 15, period: 260 }, { t: 'cascata', x: 19, y: 2, w: 2, h: 15, period: 260, phase: 130 }],
      foes: [['foto', 4, 13], ['jato', 25, 13], ['naomexi', 16, 10], ['foto', 25, 7], ['jato', 4, 7], ['perguntinha', 17, 4], ['drone', 6, 9, 'S']],
      radio: [[16, 'duda', 'QUANDO A CALHA TRANSBORDA, ESPERA. AQUILO DERRUBA ATÉ TÉCNICO SENIOR.']],
    },
    { // ponte de cabos em curto
      size: 20,
      tiles: [['=', 11, 18, 8], ['=', 20, 15, 8], ['=', 2, 15, 7], ['=', 3, 12, 24], ['=', 2, 9, 6], ['=', 11, 9, 7], ['=', 22, 9, 6], ['=', 6, 6, 6], ['=', 17, 6, 6], ['=', 11, 3, 7], ['=', 4, 1, 6], ['=', 19, 1, 6]],
      props: [{ t: 'shock', x: 8, y: 12, w: 5, period: 210 }, { t: 'shock', x: 17, y: 12, w: 5, period: 210, phase: 105 }, { t: 'torreta', x: 29, y: 13.5, dir: -1, period: 220 }],
      foes: [['urgente', 25, 12], ['urgente', 5, 12], ['foto', 14, 9], ['jato', 24, 9], ['matricial', 4, 9], ['foto', 20, 6], ['drone', 6, 11, 'C']],
      radio: [[17, 'duda', 'PONTE DE CABOS EM CURTO. ISSO FOI O KAUÃ OU FOI A CHUVA?']],
    },
    { // mini-chefe
      size: 17,
      tiles: [['=', 0, 15, 30], ['=', 3, 12, 6], ['=', 21, 12, 6], ['=', 11, 9, 8], ['=', 4, 6, 6], ['=', 20, 6, 6], ['=', 11, 3, 8], ['=', 5, 1, 5]],
      radio: [[16, 'duda', 'POMBO-CORREIO. É O PLANO B QUANDO O E-MAIL CAI. ELE TAMBÉM CAIU.']],
      arena: [[['pombo', 22, 15]]],
    },
    { // janelas que abrem, forro solto e o segredo atrás da parede
      size: 20, checkpoint: [14, 18],
      tiles: [['=', 11, 18, 8], ['=', 20, 15, 7], ['=', 10, 13, 8], ['#', 0, 12, 7, 1], ['#', 0, 8, 7, 2], ['#', 0, 10, 1, 2], ['?', 4, 10, 3, 2], ['=', 20, 10, 7], ['=', 10, 7, 8], ['=', 2, 5, 6], ['=', 19, 4, 8], ['=', 10, 1, 8]],
      props: [{ t: 'segredo', x: 2, y: 10.6, item: 'V' }, { t: 'gaveta', x: 29, y: 13.4, dir: -1, len: 7, period: 190 }, { t: 'gaveta', x: 29, y: 8.4, dir: -1, len: 7, period: 190, phase: 95 }, { t: 'queda', x: 13, y: 8, len: 5, skin: 'forro' }],
      foes: [['foto', 24, 15], ['naomexi', 12, 13], ['laser', 23, 10], ['jato', 4, 5], ['foto', 13, 7], ['drone', 5, 8, 'F']],
      decor: [['d_arcond', 17, 13]],
    },
    { // andaimes do limpador de vidro
      size: 20,
      tiles: [['=', 11, 18, 7], ['=', 1, 16, 6], ['=', 23, 16, 6], ['=', 12, 11, 6], ['=', 1, 8, 6], ['=', 23, 8, 6], ['=', 11, 4, 8], ['=', 3, 1, 7], ['=', 20, 1, 7]],
      props: [{ t: 'mover', x: 8, y: 15, w: 3, dy: -4, period: 260, skin: 'metal' }, { t: 'mover', x: 19, y: 15, w: 3, dy: -4, period: 260, phase: 130, skin: 'metal' }, { t: 'mover', x: 7, y: 7, w: 4, dy: -2, period: 220, skin: 'metal' }, { t: 'mover', x: 19, y: 7, w: 4, dy: -2, period: 220, phase: 110, skin: 'metal' }, { t: 'torreta', x: 0, y: 14.5, dir: 1, period: 230 }],
      foes: [['jato', 3, 16], ['foto', 26, 16], ['matricial', 15, 11], ['foto', 3, 8], ['jato', 26, 8], ['naomexi', 16, 4], ['drone', 6, 12, 'L']],
      radio: [[17, 'duda', 'ANDAIME DO LIMPADOR DE VIDRO. ELE PEDIU DEMISSÃO HOJE CEDO. ENTENDO.']],
    },
    { // último trecho: calha no meio e parapeitos que racham
      size: 20, checkpoint: [14, 18],
      tiles: [['=', 10, 18, 9], ['=', 2, 15, 7], ['=', 21, 15, 7], ['=', 2, 9, 6], ['=', 22, 9, 6], ['=', 10, 7, 10], ['=', 2, 4, 7], ['=', 21, 4, 7], ['=', 10, 1, 10]],
      props: [{ t: 'desmorona', x: 9, y: 12, w: 4 }, { t: 'desmorona', x: 17, y: 12, w: 4 }, { t: 'cascata', x: 14, y: 8, w: 2, h: 10, period: 240 }, { t: 'shock', x: 12, y: 7, w: 5, period: 220 }],
      foes: [['foto', 4, 15], ['jato', 25, 15], ['laser', 4, 9], ['foto', 25, 9], ['urgente', 18, 7], ['matricial', 25, 4], ['drone', 6, 6, 'M']],
    },
    {
      size: 17, checkpoint: [14, 15],
      tiles: [['=', 8, 15, 14], ['=', 3, 12, 6], ['=', 21, 12, 6], ['=', 11, 9, 8], ['=', 4, 6, 6], ['=', 20, 6, 6], ['=', 11, 3, 8], ['=', 5, 1, 5]],
      foes: [['drone', 6, 8, 'S'], ['jato', 24, 12]],
      radio: [[15, 'duda', 'O TETO ESTÁ LOGO ALI. E O AR-CONDICIONADO CENTRAL TAMBÉM. ELE NÃO GOSTA DE VISITA.']],
    },
    { size: 17, boss: 'split', tiles: [['=', 0, 15, 30], ['=', 3, 12, 5], ['=', 22, 12, 5]] },
  ],
};
