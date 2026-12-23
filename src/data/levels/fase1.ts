import type { LevelData } from '../../sim/level';

/** Chão padrão: linha 14. Pulo máximo: cerca de 3 blocos de altura e 4 de distância. */
export const fase1: LevelData = {
  name: 'A FILA DE CHAMADOS', subtitle: 'OPEN SPACE, 17H59', theme: 'escritorio', dir: 'right', start: [4, 14],
  sections: [
    { // mover e pular
      size: 30,
      tiles: [['#', 0, 14, 30, 3], ['#', 17, 13, 3], ['#', 20, 12, 3, 2], ['=', 25, 11, 4]],
      decor: [['d_mesa', 7, 14], ['d_janela', 5, 9], ['d_janela', 13, 9], ['d_planta', 11, 14], ['d_cartaz', 16, 11], ['d_bebedouro', 24.5, 14]],
      signs: [[6, 5, '{mover} ANDA'], [15, 5, '{pulo} PULA\nSEGURE PARA IR MAIS ALTO']],
      radio: [[5, 'duda', 'TÉO, 847 CHAMADOS ABRIRAM AO MESMO TEMPO. PARABÉNS PELO PLANTÃO.'], [14, 'duda', 'AS IMPRESSORAS PIRARAM. E OS CLIENTES... BOM, ESSES JÁ ERAM ASSIM.']],
    },
    { // atirar
      size: 30,
      tiles: [['#', 0, 14, 12, 3], ['#', 15, 14, 15, 3], ['=', 20, 11, 5]],
      foes: [['urgente', 20, 14], ['urgente', 28, 14], ['jato', 22.5, 11]],
      decor: [['d_mesa2', 6, 14], ['d_janela', 7, 9], ['d_quadro', 18, 8], ['d_mesa', 27, 14]],
      signs: [[3, 5, '{tiro} GRAMPEIA'], [18, 4, 'MIRE COM {alvo}']],
      radio: [[2, 'duda', 'GRAMPEADOR É FERRAMENTA HOMOLOGADA. SENTA O DEDO.']],
    },
    { // drone, plataformas e descer
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 5], ['=', 11, 8, 6], ['=', 18, 11, 5], ['#', 27, 13, 2]],
      foes: [['drone', 6, 6, 'M'], ['urgente', 16, 14], ['foto', 14, 8], ['urgente', 24, 14, 'atras'], ['naomexi', 25, 14]],
      decor: [['d_mesa', 3, 14], ['d_janela', 4, 8], ['d_janela', 22, 8], ['d_mesa2', 14, 14], ['d_planta', 20, 14], ['d_bebedouro', 31, 14]],
      signs: [[8, 4, 'DRONES TRAZEM ARMAS'], [19, 5, '↓ + {pulo} DESCE\nDA PLATAFORMA']],
      radio: [[2, 'duda', 'DRONE DO ALMOXARIFADO CHEGANDO. DERRUBA QUE A ENTREGA É NOSSA.'], [21, 'duda', 'AQUELE ALI JURA QUE NÃO MEXEU EM NADA. NÃO VIRA AS COSTAS.']],
    },
    { // deitar
      size: 28,
      tiles: [['#', 0, 14, 28, 3], ['=', 8, 11, 4]],
      foes: [['matricial', 20, 14], ['perguntinha', 26, 14]],
      decor: [['d_cartaz', 5, 11], ['d_mesa', 10, 14], ['d_janela', 14, 9], ['d_estante', 25, 14]],
      signs: [[4, 5, '↓ DEITA\n{mira} MIRA PARADO'], [18, 5, '{especial}\nSOLTA O ESPECIAL DA ARMA']],
      radio: [[5, 'duda', 'MATRICIAL. BARULHENTA, MAS PREVISÍVEL: AGULHA ALTA, DEITA. BAIXA, PULA.']],
    },
    { // fila 1
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 5], ['=', 21, 11, 5]],
      decor: [['d_senha', 15.5, 7], ['d_mesa', 7, 14], ['d_mesa2', 24, 14], ['d_janela', 9, 9], ['d_janela', 22, 9]],
      radio: [[7, 'duda', 'PAINEL DE SENHAS TRAVADO. SÓ ANDA QUANDO A FILA ZERAR.']],
      arena: [
        [['urgente', 31, 14], ['urgente', 2, 14, 'atras']],
        [['foto', 30, 14], ['urgente', 2, 14, 'atras'], ['jato', 23.5, 11]],
        [['naomexi', 28, 14], ['urgente', 31, 14], ['urgente', 2, 14, 'atras']],
      ],
    },
    { // checkpoint, buracos
      size: 34, checkpoint: [3, 14],
      tiles: [['#', 0, 14, 9, 3], ['#', 12, 14, 4, 3], ['#', 19, 14, 15, 3], ['=', 9, 10, 4], ['=', 15, 9, 5], ['#', 27, 12, 3, 2]],
      foes: [['foto', 17, 9], ['urgente', 24, 14], ['laser', 28.5, 12], ['drone', 13, 5, 'S'], ['urgente', 32, 14]],
      decor: [['d_planta', 6, 14], ['d_janela', 6, 8], ['d_janela', 24, 7], ['d_mesa', 23, 14]],
      radio: [[13, 'duda', 'LASER AVISA ANTES DE ATIRAR. CORTESIA QUE CLIENTE NENHUM TEM.']],
    },
    { // Kauã
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 10, 11, 4], ['=', 16, 8, 4], ['=', 22, 11, 4]],
      foes: [['drone', 6, 6, 'C'], ['kaua', 17, 14, 'cabo'], ['perguntinha', 26, 14], ['perguntinha', 30, 14], ['naomexi', 24, 11], ['offline', 29, 14]],
      decor: [['d_mesa2', 5, 14], ['d_cartaz', 8, 10], ['d_bebedouro', 13, 14], ['d_janela', 18, 7], ['d_estante', 26, 14]],
      radio: [[4, 'duda', 'O KAUÃ DISSE QUE VAI AJUDAR. SINTO MUITO.'], [22, 'duda', 'IMPRESSORA OFFLINE NÃO SENTE TIRO. ESPERA ELA ACORDAR.']],
    },
    { // fila 2
      size: 32,
      tiles: [['#', 0, 14, 32, 3], ['=', 4, 11, 5], ['=', 13, 9, 6], ['=', 23, 11, 5]],
      decor: [['d_senha', 15.5, 6], ['d_mesa', 5, 14], ['d_mesa2', 27, 14], ['d_janela', 6, 8], ['d_janela', 25, 8]],
      arena: [
        [['matricial', 28, 14], ['urgente', 2, 14, 'atras']],
        [['foto', 25, 11], ['foto', 6, 11], ['urgente', 31, 14]],
        [['naomexi', 27, 14], ['naomexi', 4, 14], ['jato', 16, 9], ['urgente', 31, 14]],
      ],
    },
    { // respiro antes do chefe
      size: 16, checkpoint: [8, 14],
      tiles: [['#', 0, 14, 16, 3]],
      foes: [['drone', 5, 6, 'F']],
      decor: [['d_planta', 4, 14], ['d_quadro', 8, 8], ['d_planta', 12, 14]],
      radio: [[6, 'duda', 'CUIDADO. SEU VALDEMAR. CLIENTE DESDE 98. MESMO NOTEBOOK.']],
    },
    { size: 30, boss: 'valdemar', tiles: [['#', 0, 14, 30, 3], ['=', 5, 11, 4], ['=', 21, 11, 4]], decor: [['d_janela', 7, 8], ['d_janela', 15, 8], ['d_janela', 23, 8]] },
  ],
};
