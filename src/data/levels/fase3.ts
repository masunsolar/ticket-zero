import type { LevelData } from '../../sim/level';

/**
 * Mecânica: subida vertical com piso eletrificado e ventiladores que levantam.
 * Seções empilhadas de baixo para cima; y local 0 é o topo de cada seção.
 */
export const fase3: LevelData = {
  name: 'SALA DOS SERVIDORES', subtitle: 'SUBINDO PELO RACK', theme: 'servidores', dir: 'up', start: [4, 16],
  sections: [
    {
      size: 18,
      tiles: [['#', 0, 16, 30, 2], ['=', 8, 13, 6], ['=', 16, 10, 6], ['=', 9, 7, 5], ['#', 0, 4, 6], ['=', 2, 7, 5], ['=', 8, 4, 8], ['=', 17, 1, 7]],
      foes: [['urgente', 26, 16], ['foto', 19, 10], ['jato', 4, 4]],
      decor: [['d_rack', 3, 16], ['d_rack', 24, 16], ['d_rack', 27, 16]],
      signs: [[14, 6, 'SUBA!\nPISO QUE PISCA DÁ CHOQUE']],
      radio: [[16, 'duda', 'O ELEVADOR CAIU. O SERVIDOR TAMBÉM. SOBE PELO RACK.']],
    },
    { // choques
      size: 18, checkpoint: [12, 13],
      tiles: [['=', 20, 16, 6], ['=', 8, 13, 9], ['=', 18, 10, 7], ['=', 8, 7, 8], ['=', 1, 4, 6], ['=', 9, 1, 8]],
      props: [{ t: 'shock', x: 18, y: 10, w: 7, period: 200 }, { t: 'shock', x: 8, y: 7, w: 4, period: 200, phase: 100 }, { t: 'shock', x: 9, y: 1, w: 4, period: 180 }],
      foes: [['foto', 22, 10], ['laser', 3.5, 4], ['drone', 6, 9, 'L']],
      decor: [['d_rack', 15, 13]],
    },
    { // ventiladores: colunas de ar
      size: 20,
      tiles: [['=', 19, 18, 7], ['#', 24, 16, 6], ['=', 14, 7, 9], ['#', 0, 7, 5], ['=', 6, 4, 6], ['=', 13, 1, 7]],
      props: [{ t: 'fan', x: 24, y: 7, w: 4, h: 9, fy: -0.5 }, { t: 'shock', x: 14, y: 7, w: 4, period: 200 }],
      foes: [['drone', 8, 10, 'C'], ['naomexi', 16, 7], ['offline', 2.5, 7], ['perguntinha', 18, 1]],
      radio: [[17, 'duda', 'VENTILADOR INDUSTRIAL. ENTRA NA COLUNA DE AR QUE ELE TE LEVA.']],
      signs: [[19, 13, 'O VENTO EMPURRA\nPARA CIMA →']],
    },
    { // Kauã aumenta o vento
      size: 20, checkpoint: [8, 13],
      tiles: [['=', 20, 18, 6], ['=', 13, 15, 6], ['#', 2, 13, 10], ['=', 13, 10, 5], ['=', 20, 7, 8], ['=', 10, 5, 7], ['=', 2, 2, 7]],
      props: [{ t: 'fan', x: 10, y: 2, w: 10, h: 4, fx: 0.12, period: 240 }, { t: 'shock', x: 20, y: 7, w: 4, period: 190 }],
      foes: [['kaua', 10, 13, 'vento'], ['matricial', 25, 7], ['drone', 4, 6, 'S'], ['jato', 5, 2]],
      decor: [['d_rack', 4, 13], ['d_rack', 7, 13]],
    },
    { // elevadores e choques alternados
      size: 20,
      tiles: [['=', 11, 19, 5], ['=', 18, 16, 6], ['#', 0, 8, 6], ['=', 8, 6, 5], ['=', 15, 3, 7], ['=', 10, 1, 4]],
      props: [{ t: 'mover', x: 25, y: 15, w: 3, dy: -6, period: 260, skin: 'metal' }, { t: 'mover', x: 9, y: 9, w: 3, dx: 11, period: 260, skin: 'metal' }, { t: 'shock', x: 18, y: 16, w: 6, period: 220 }, { t: 'shock', x: 15, y: 3, w: 3, period: 180 }],
      foes: [['drone', 6, 14, 'A'], ['laser', 3, 8], ['foto', 20, 3], ['naomexi', 11, 6]],
    },
    { // última subida
      size: 18, checkpoint: [15, 13],
      tiles: [['=', 8, 17, 6], ['=', 11, 13, 9], ['=', 14, 15, 5], ['=', 21, 10, 6], ['=', 12, 7, 7], ['=', 3, 4, 7], ['=', 12, 1, 8]],
      props: [{ t: 'shock', x: 12, y: 7, w: 7, period: 200 }],
      foes: [['matricial', 6, 4], ['urgente', 24, 10], ['drone', 6, 4, 'F']],
      radio: [[13, 'duda', 'TEM UM BICHO MORANDO NO RACK. CORTA OS CABOS NA ORDEM DO PAINEL. NA ORDEM, TÉO.']],
    },
    { size: 17, boss: 'hidra', tiles: [['=', 0, 15, 30], ['=', 3, 12, 5], ['=', 22, 12, 5]], decor: [['d_rack', 2, 15], ['d_rack', 28, 15]] },
  ],
};
