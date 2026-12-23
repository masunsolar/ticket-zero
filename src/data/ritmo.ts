import type { Difficulty } from '../sim/types';

/**
 * Ritmo das fases. Mexa aqui para deixar o jogo mais folgado ou mais apertado, sem tocar nas fases.
 * As distâncias são em blocos de 16 px; os tempos, em passos (60 por segundo).
 */
export const RITMO = {
  /**
   * Maior trecho sem checkpoint nas fases laterais. Se o próximo checkpoint da fase estiver mais longe que isto,
   * o jogo cria um no começo da seção seguinte. Os de antes de trecho pesado e de chefe existem sempre.
   */
  checkpoint: 66,
  /** Fração dos inimigos da fase que aparece. Acima de 1, os corredores vêm em dupla. */
  inimigos: { estagiario: 0.7, analista: 1, sexta: 1.5 } satisfies Record<Difficulty['id'], number>,
  /** De quanto em quanto tempo um cliente apressado entra correndo pela borda da tela. 0 = nunca. */
  reforco: { estagiario: 0, analista: 480, sexta: 280 } satisfies Record<Difficulty['id'], number>,
};
