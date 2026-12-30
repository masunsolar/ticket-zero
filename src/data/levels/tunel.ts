import type { FoeSpec, LevelData, PropSpec, Section } from '../../sim/level';

/**
 * Mecânica: vista de frente (ver sim/frente.ts). Cada seção é uma sala de 30 blocos: fundo na linha 8, colunas 10 a 20.
 * As câmeras protegem o disjuntor; sem câmeras ele abre, e sem ele a porta destranca.
 * Nada fica na mesma coluna do disjuntor: fechado, ele segura o tiro de quem mira atrás dele.
 */
const V = (x: number, y = 5.6): FoeSpec => ['vigia', x, y];
const C = (x: number): FoeSpec => ['corre', x, 8];
const A: FoeSpec = ['avanca', 15, 8];
const D: FoeSpec = ['disjuntor', 15, 8];
const sala = (arena: FoeSpec[][], props: PropSpec[], more: Partial<Section> = {}): Section => ({ size: 30, checkpoint: [15, 14], ...more, tiles: [['#', 0, 14, 30, 3], ...(more.tiles ?? [])], props, arena });

export const tunel: LevelData = {
  name: 'TÚNEL DE CABOS', subtitle: 'SEM SINAL, SEM SAÍDA DE EMERGÊNCIA', theme: 'tunel', dir: 'frente', start: [15, 14],
  sections: [
    sala([[C(11)], [C(19), V(11.5)], [D, V(18.5)]], [], {
      checkpoint: undefined,
      radio: [[0, 'duda', 'ESSE TÚNEL LEVA À SALA DOS SERVIDORES. ATIRA PRO FUNDO: DERRUBA AS CÂMERAS E O QUADRO ABRE.']],
    }),
    sala([[C(11), C(19)], [V(11), V(19), A], [D, V(12.5, 4.6), C(12)]], [{ t: 'viga', x: 0, y: 14, period: 330 }], {
      foes: [['drone', 0.5, 6.5, 'S']],
      radio: [[2, 'duda', 'DESCARGA NO PISO, VINDO DO FUNDO. QUANDO CHEGAR EM VOCÊ, PULA.']],
    }),
    sala([[A, C(11)], [V(11), V(19), A], [A, A, C(18)], [D, V(12), V(18)]], [{ t: 'rolo', x: 0, y: 14, period: 230 }, { t: 'segredo', x: 26, y: 12, item: 'L' }], {
      tiles: [['?', 25, 11, 3, 3]],
      foes: [['drone', 0.5, 6.5, 'C']],
      radio: [[2, 'kaua', 'EU SOLTEI UMAS BOBINAS AÍ PRA TE AJUDAR, TÁ?']],
    }),
    sala([[C(11), C(19)], [['quadro', 15, 7.6]]], [{ t: 'garra', x: 7, y: 14 }, { t: 'garra', x: 22, y: 14 }], {
      radio: [[2, 'duda', 'QUADRO ELÉTRICO SEM ETIQUETA. NINGUÉM SABE O QUE CADA CHAVE DESLIGA. NEM ELE.']],
    }),
    sala([[V(11), V(19), C(15)], [A, A, V(15, 4.6)], [D, V(11), V(19), C(12)]], [{ t: 'viga', x: 0, y: 14, period: 300 }, { t: 'rolo', x: 0, y: 14, period: 300, phase: 150 }], {
      foes: [['drone', 0.5, 6.5, 'F']],
    }),
    sala([[A, C(11), C(19)], [V(11), V(19), V(15, 4.6), A], [A, A, C(12)], [D, V(11), V(19), V(17, 4.6)]], [{ t: 'rolo', x: 0, y: 14, period: 210 }, { t: 'queda', x: 4, y: 1, len: 13, skin: 'forro' }, { t: 'queda', x: 24, y: 1, len: 13, skin: 'forro' }], {
      foes: [['drone', 0.5, 6.5, 'M']],
      radio: [[2, 'duda', 'ÚLTIMA SALA. DEPOIS DELA TEM UM FIREWALL. LITERAL.']],
    }),
    { size: 30, checkpoint: [15, 14], boss: 'firewall', tiles: [['#', 0, 14, 30, 3]] },
  ],
};
