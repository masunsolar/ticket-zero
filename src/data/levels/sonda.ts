import type { LevelData } from '../../sim/level';

/** Mecânica: a fila de chamados enche enquanto a Sonda está fora. Cada trecho é um jeito de o cliente ligar dizendo "caiu". */
export const sonda: LevelData = {
  name: 'A SONDA CAIU', subtitle: 'TODOS OS TELEFONES, AO MESMO TEMPO', theme: 'sonda', dir: 'right', start: [4, 14], fila: true,
  sections: [
    { // navegador: abas que fecham
      size: 46,
      tiles: [['#', 0, 14, 18, 3], ['#', 30, 14, 16, 3], ['=', 36, 11, 5]],
      props: [{ t: 'fone', x: 6, y: 14 }, { t: 'fone', x: 14, y: 14 }, { t: 'sheet', x: 18.5, y: 13, w: 4, period: 230, skin: 'aba' }, { t: 'sheet', x: 25, y: 12, w: 4, period: 230, phase: 180, skin: 'aba' }, { t: 'fone', x: 38, y: 11 }],
      foes: [['urgente', 15, 14], ['urgente', 32, 14], ['drone', 14, 6, 'F5'], ['foto', 38, 11], ['urgente', 42, 14], ['urgente', 44, 14]],
      decor: [['d_monitor', 9, 14], ['d_mesa', 33, 14], ['d_monitor', 43, 14]],
      signs: [[11, 5, 'ABA PISCANDO\nVAI FECHAR']],
      radio: [[5, 'duda', 'A SONDA CAIU. O CLIENTE SÓ USA, MAS O SERVIDOR É NOSSO. ADIVINHA PRA QUEM ELES LIGAM?'], [13, 'duda', 'A FILA DE CHAMADOS SOBE SOZINHA. CADA CLIENTE ATENDIDO FAZ ELA DESCER.']],
    },
    { // conexão esgotada; segredo na aba anônima
      size: 48,
      tiles: [['#', 0, 14, 24, 3], ['#', 9, 0, 6, 10], ['#', 33, 14, 15, 3], ['#', 35, 0, 11, 9], ['.', 38, 7, 4, 2], ['?', 38, 9, 4, 1], ['#', 38, 9, 1, 1], ['=', 40, 12, 3]],
      props: [{ t: 'timeout', x: 12, y: 10, h: 4, period: 210 }, { t: 'sheet', x: 24.5, y: 13, w: 3, period: 210, skin: 'aba' }, { t: 'sheet', x: 29, y: 12, w: 3, period: 210, phase: 170, skin: 'aba' }, { t: 'segredo', x: 40, y: 7.8, item: 'E' }, { t: 'fone', x: 19, y: 14 }, { t: 'garra', x: 37, y: 14 }, { t: 'timeout', x: 44, y: 9, h: 5, period: 210, phase: 100 }],
      foes: [['urgente', 20, 14], ['perguntinha', 22, 14], ['drone', 20, 6, 'S'], ['foto', 34, 14], ['urgente', 46, 14]],
      decor: [['d_monitor', 5, 14], ['d_mesa', 21, 14], ['d_cartaz', 28, 8]],
      radio: [[3, 'cliente', 'TÁ RODANDO, RODANDO... É A MINHA INTERNET OU É VOCÊS?']],
    },
    { // app: não está respondendo
      size: 50, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 9, 3], ['#', 22, 14, 8, 3], ['#', 43, 14, 7, 3]],
      props: [{ t: 'app', x: 9.5, y: 13, w: 3, dx: 8, period: 240 }, { t: 'serra', x: 25, y: 13.4, dx: 3, period: 150 }, { t: 'app', x: 30.5, y: 13, w: 3, dy: -3, period: 200 }, { t: 'app', x: 35, y: 11, w: 3, dx: 4, period: 220, phase: 90 }, { t: 'fone', x: 46, y: 14 }],
      foes: [['urgente', 8, 14], ['drone', 10, 6, 'C'], ['foto', 28, 14], ['naomexi', 46, 14]],
      decor: [['d_monitor', 4, 14], ['d_monitor', 47.5, 14]],
      signs: [[5, 6, 'APP TRAVA NO\nMEIO DO CAMINHO']],
      radio: [[2, 'duda', 'AGORA É QUEM USA PELO APP. ELE NÃO CAIU. ELE "NÃO ESTÁ RESPONDENDO".']],
    },
    { // app: telas brancas e serras
      size: 42,
      tiles: [['#', 0, 14, 42, 3], ['=', 14, 11, 4], ['=', 28, 11, 4]],
      props: [{ t: 'branca', x: 8, y: 14, w: 3, h: 3, period: 200 }, { t: 'serra', x: 13, y: 10, dx: 5, period: 170 }, { t: 'branca', x: 20, y: 14, w: 3, h: 4, period: 200, phase: 60 }, { t: 'branca', x: 24, y: 14, w: 3, h: 4, period: 200, phase: 130 }, { t: 'serra', x: 34, y: 13.4, dy: -4, period: 140 }],
      foes: [['urgente', 12, 14], ['jato', 29, 11], ['urgente', 31, 14], ['perguntinha', 38, 14], ['urgente', 40, 14]],
      decor: [['d_monitor', 5, 14], ['d_mesa', 38, 14]],
      radio: [[3, 'cliente', 'MOÇO, FICOU TUDO BRANCO AQUI. É PRA FICAR BRANCO?']],
    },
    { // mini-chefe
      size: 32, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 32, 3], ['=', 5, 11, 4], ['=', 23, 11, 4]],
      decor: [['d_rack', 2, 14], ['d_rack', 30, 14]],
      radio: [[2, 'duda', 'O BALANCEADOR. ELE DEVIA DIVIDIR A CARGA. HOJE ELE ARREMESSA.']],
      arena: [[['balanceador', 25, 14]]],
    },
    { // sala do servidor
      size: 32, checkpoint: [2, 14],
      tiles: [['#', 0, 14, 32, 3], ['=', 3, 11, 5], ['=', 13, 9, 5], ['=', 24, 11, 5]],
      props: [{ t: 'painel', x: 16, y: 10.4 }],
      decor: [['d_rack', 10, 14], ['d_rack', 21.5, 14]],
      radio: [[2, 'duda', 'TRÊS SERVIÇOS FORA. LIGA NA ORDEM DO PAINEL, SENÃO ELE DÁ CHOQUE E COMEÇA DE NOVO.']],
      arena: [[['chave', 5.5, 11, '0'], ['chave', 15.5, 9, '1'], ['chave', 26.5, 11, '2'], ['urgente', 31, 14], ['foto', 29, 14]]],
    },
    {
      size: 18, checkpoint: [9, 14], tiles: [['#', 0, 14, 18, 3]],
      foes: [['drone', 3, 6, 'M'], ['drone', 6, 7, 'F5']],
      decor: [['d_rack', 4, 14], ['d_monitor', 13, 14]],
      radio: [[4, 'duda', 'OS SERVIÇOS SUBIRAM E A SONDA NÃO. ELA TÁ ATRÁS DESSA PORTA, E ACORDOU DE MAU HUMOR.']],
    },
    { size: 30, boss: 'impressauro', tiles: [['#', 0, 14, 30, 3], ['=', 5, 11, 4], ['=', 14, 11, 4]] },
  ],
};
