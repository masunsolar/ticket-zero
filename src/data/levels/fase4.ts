import type { LevelData } from '../../sim/level';

/** Mecânica: cadeiras de rodinha como plataformas e prazo correndo; relógios devolvem tempo. */
export const fase4: LevelData = {
  name: 'A REUNIÃO COM O DIRETOR', subtitle: 'ANDAR EXECUTIVO', theme: 'diretoria', dir: 'right', start: [4, 14], timeLimit: 260,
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
    { // cadeiras, laudos no teto e piso falso
      size: 38,
      tiles: [['#', 0, 14, 8, 3], ['#', 0, 0, 38, 2], ['=', 12, 12, 4], ['#', 21, 14, 8, 3], ['#', 24, 2, 2, 11], ['#', 33, 14, 5, 3]],
      props: [{ t: 'desmorona', x: 8, y: 14, w: 3 }, { t: 'mover', x: 16.5, y: 13, w: 2, dx: 2, period: 170, skin: 'cadeira' }, { t: 'torreta', x: 23, y: 12.5, dir: -1, period: 230 }, { t: 'queda', x: 4, y: 2, len: 12, skin: 'laudos' }, { t: 'queda', x: 26, y: 2, len: 12, skin: 'laudos' }, { t: 'mover', x: 29, y: 13, w: 2, dx: 2, period: 160, skin: 'cadeira' }, { t: 'clock', x: 14, y: 9 }],
      foes: [['foto', 14, 12], ['urgente', 27, 14], ['perguntinha', 35, 14]],
      decor: [['d_poltrona', 3, 14], ['d_quadro', 34, 8]],
      radio: [[2, 'duda', 'O FORRO DA DIRETORIA É SÓ RELATÓRIO QUE NINGUÉM LEU. E ELE CAI.']],
    },
    { // longa mesa de reunião
      size: 34, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 34, 3], ['=', 6, 11, 18], ['=', 12, 8, 6]],
      props: [{ t: 'clock', x: 15, y: 6 }],
      foes: [['naomexi', 9, 11], ['laser', 21, 11], ['matricial', 28, 14], ['foto', 15, 8], ['urgente', 31, 14], ['urgente', 20, 14, 'atras']],
      decor: [['d_poltrona', 8, 14], ['d_poltrona', 12, 14], ['d_poltrona', 16, 14], ['d_poltrona', 20, 14], ['d_quadro', 26, 8]],
    },
    { // corredor de gavetas; o segredo fica atrás do quadro
      size: 38,
      tiles: [['#', 0, 14, 38, 3], ['#', 8, 0, 3, 13], ['=', 13, 11, 4], ['=', 17, 8, 4], ['#', 22, 0, 6, 13], ['.', 24, 5, 3, 3], ['?', 22, 6, 2, 2], ['#', 33, 0, 2, 13]],
      props: [{ t: 'gaveta', x: 10, y: 12.4, dir: 1, len: 5, period: 180 }, { t: 'gaveta', x: 22, y: 12.4, dir: -1, len: 4, period: 180, phase: 90 }, { t: 'segredo', x: 25, y: 6.5, item: 'V' }, { t: 'shock', x: 29, y: 14, w: 3, period: 200 }, { t: 'porta', x: 36, y: 14, period: 340 }, { t: 'clock', x: 15, y: 9 }],
      foes: [['urgente', 19, 14], ['naomexi', 30, 14], ['foto', 19, 8]],
      decor: [['d_quadro', 21, 7], ['d_poltrona', 4, 14], ['d_quadro', 15, 5]],
    },
    { // a reunião anda sozinha
      size: 74, checkpoint: [2, 14], auto: 0.7,
      tiles: [['#', 0, 14, 12, 3], ['=', 19, 12, 5], ['#', 28, 14, 10, 3], ['#', 32, 0, 3, 13], ['#', 42, 14, 6, 3], ['=', 52, 11, 5], ['#', 60, 14, 14, 3], ['#', 65, 12, 2, 2]],
      props: [{ t: 'mover', x: 12.5, y: 13, w: 2, dx: 4, period: 180, skin: 'cadeira' }, { t: 'desmorona', x: 24, y: 14, w: 4 }, { t: 'desmorona', x: 38, y: 14, w: 4 }, { t: 'mover', x: 48, y: 13, w: 2, dx: 2, period: 150, skin: 'cadeira' }, { t: 'desmorona', x: 57, y: 13, w: 3 }, { t: 'clock', x: 21, y: 9 }, { t: 'clock', x: 54, y: 8 }, { t: 'garra', x: 69, y: 14 }],
      foes: [['urgente', 10, 14], ['foto', 22, 12], ['urgente', 36, 14], ['jato', 46, 14], ['foto', 54, 11], ['urgente', 70, 14]],
      decor: [['d_poltrona', 6, 14], ['d_quadro', 9, 8], ['d_poltrona', 30, 14], ['d_quadro', 45, 8]],
      radio: [[3, 'duda', 'REUNIÃO DE ALINHAMENTO EM MOVIMENTO. O CONVITE DIZIA "RAPIDINHO". ACOMPANHA A CÂMERA.']],
    },
    { // Kauã
      size: 30,
      tiles: [['#', 0, 14, 12, 3], ['#', 20, 14, 10, 3], ['=', 21, 11, 4]],
      props: [{ t: 'mover', x: 12, y: 13, w: 2, dx: 2, period: 150, skin: 'cadeira' }, { t: 'mover', x: 16, y: 12, w: 2, dx: 2, period: 150, phase: 75, skin: 'cadeira' }, { t: 'clock', x: 23, y: 9 }],
      foes: [['kaua', 10, 14, 'prazo'], ['perguntinha', 24, 14], ['perguntinha', 27, 14], ['offline', 28, 14], ['drone', 18, 6, 'C']],
      decor: [['d_planta', 3, 14], ['d_quadro', 5, 8]],
      radio: [[2, 'duda', 'O KAUÃ ENTROU NA REUNIÃO. ELE NÃO FOI CONVIDADO. NEM VOCÊ.']],
    },
    { // mini-chefe
      size: 32, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 5], ['=', 22, 11, 5]],
      props: [{ t: 'clock', x: 4, y: 11 }, { t: 'clock', x: 28, y: 11 }],
      decor: [['d_quadro', 8, 7], ['d_quadro', 24, 7]],
      radio: [[2, 'duda', 'A CADEIRA DA PRESIDÊNCIA. COURO LEGÍTIMO, OPINIÃO PRÓPRIA.']],
      arena: [[['cadeirona', 25, 14]]],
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
