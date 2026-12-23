import type { LevelData } from '../../sim/level';

/** Mecânica: cadeiras de rodinha como plataformas e prazo correndo; relógios devolvem tempo. */
export const fase4: LevelData = {
  name: 'A REUNIÃO COM O DIRETOR', subtitle: 'ANDAR EXECUTIVO', theme: 'diretoria', dir: 'right', start: [4, 14], timeLimit: 120,
  sections: [
    {
      size: 30,
      tiles: [['#', 0, 14, 16, 3], ['#', 23, 14, 7, 3], ['=', 26, 11, 4]],
      props: [{ t: 'mover', x: 16, y: 13, w: 2, dx: 5, period: 240, skin: 'cadeira' }],
      foes: [['urgente', 14, 14], ['foto', 28, 11]],
      decor: [['d_poltrona', 7, 14], ['d_quadro', 10, 8], ['d_planta', 12, 14]],
      signs: [[8, 4, 'O PRAZO CORRE\nPEGUE OS RELÓGIOS']],
      radio: [[5, 'duda', 'ANDAR EXECUTIVO. A REUNIÃO JÁ COMEÇOU E VOCÊ É A PAUTA.']],
    },
    {
      size: 34,
      tiles: [['#', 0, 14, 4, 3], ['=', 8, 12, 5], ['=', 17, 10, 5], ['#', 27, 14, 7, 3]],
      props: [{ t: 'mover', x: 4.5, y: 13, w: 2, dy: -1.5, period: 180, skin: 'cadeira' }, { t: 'mover', x: 13, y: 12, w: 2, dx: 2.5, period: 170, skin: 'cadeira' }, { t: 'mover', x: 22, y: 11, w: 2, dx: 3.5, period: 200, skin: 'cadeira' }, { t: 'clock', x: 19.5, y: 7 }],
      foes: [['jato', 20, 10], ['urgente', 30, 14], ['drone', 6, 5, 'S'], ['naomexi', 32, 14]],
      decor: [['d_poltrona', 29, 14]],
    },
    { // longa mesa de reunião
      size: 34, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 34, 3], ['=', 6, 11, 18], ['=', 12, 8, 6]],
      props: [{ t: 'clock', x: 15, y: 6 }],
      foes: [['naomexi', 9, 11], ['laser', 21, 11], ['matricial', 28, 14], ['foto', 15, 8], ['urgente', 31, 14], ['urgente', 20, 14, 'atras']],
      decor: [['d_poltrona', 8, 14], ['d_poltrona', 12, 14], ['d_poltrona', 16, 14], ['d_poltrona', 20, 14], ['d_quadro', 26, 8]],
    },
    { // Kauã
      size: 30,
      tiles: [['#', 0, 14, 12, 3], ['#', 20, 14, 10, 3], ['=', 21, 11, 4]],
      props: [{ t: 'mover', x: 12, y: 13, w: 2, dx: 2, period: 150, skin: 'cadeira' }, { t: 'mover', x: 16, y: 12, w: 2, dx: 2, period: 150, phase: 75, skin: 'cadeira' }, { t: 'clock', x: 23, y: 9 }],
      foes: [['kaua', 10, 14, 'prazo'], ['perguntinha', 24, 14], ['perguntinha', 27, 14], ['offline', 28, 14], ['drone', 18, 6, 'C']],
      decor: [['d_planta', 3, 14], ['d_quadro', 5, 8]],
      radio: [[2, 'duda', 'O KAUÃ ENTROU NA REUNIÃO. ELE NÃO FOI CONVIDADO. NEM VOCÊ.']],
    },
    { // sala de espera travada
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 5], ['=', 13, 8, 6], ['=', 22, 11, 5]],
      props: [{ t: 'clock', x: 16, y: 6 }],
      decor: [['d_senha', 15.5, 5], ['d_poltrona', 7, 14], ['d_poltrona', 24, 14], ['d_quadro', 6, 8]],
      arena: [
        [['urgente', 31, 14], ['urgente', 2, 14, 'atras'], ['foto', 24, 11]],
        [['matricial', 28, 14], ['naomexi', 4, 14], ['jato', 16, 8]],
        [['laser', 28, 14], ['foto', 7, 11], ['urgente', 2, 14, 'atras']],
      ],
    },
    { // travessia de cadeiras
      size: 38, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 5, 3], ['=', 15, 11, 4], ['=', 25, 9, 4], ['#', 33, 14, 5, 3]],
      props: [
        { t: 'mover', x: 5.5, y: 13, w: 2, dx: 3, period: 180, skin: 'cadeira' }, { t: 'mover', x: 11, y: 13, w: 2, dy: -2, period: 160, skin: 'cadeira' },
        { t: 'mover', x: 19.5, y: 11, w: 2, dx: 3, period: 170, skin: 'cadeira' }, { t: 'mover', x: 29, y: 10, w: 2, dx: 2, dy: 2.5, period: 200, skin: 'cadeira' },
        { t: 'clock', x: 17, y: 8 }, { t: 'clock', x: 27, y: 6 },
      ],
      foes: [['foto', 17, 11], ['jato', 27.5, 9], ['drone', 8, 4, 'L'], ['drone', 24, 5, 'V'], ['drone', 14, 6, 'A'], ['urgente', 35, 14]],
    },
    {
      size: 18, checkpoint: [9, 14], tiles: [['#', 0, 14, 18, 3]],
      foes: [['drone', 4, 6, 'M']],
      decor: [['d_poltrona', 4, 14], ['d_quadro', 9, 8], ['d_poltrona', 14, 14]],
      radio: [[5, 'duda', 'DR. PRAZO. PLANILHA TEM SEMPRE UM BURACO: ACHA A CÉLULA VAZIA E PASSA POR ELA.']],
    },
    { size: 30, boss: 'prazo', tiles: [['#', 0, 14, 30, 3], ['=', 8, 11, 4], ['=', 18, 11, 4]], decor: [['d_poltrona', 15, 14], ['d_quadro', 7, 7], ['d_quadro', 23, 7]] },
  ],
};
