export const VIEW_W = 480;
export const VIEW_H = 270;
export const TILE = 16;
export const STEP_MS = 1000 / 60;

/** Números do "game feel", em pixels por passo (1/60 s). Mexa aqui para mudar o controle. */
export const FEEL = {
  run: 1.75,
  accel: 0.5,
  airAccel: 0.32,
  gravity: 0.3,
  maxFall: 5.5,
  jump: 6,
  /** Ao soltar o botão no meio da subida, a velocidade é cortada para este valor. */
  jumpCut: 2.2,
  /** Passos em que ainda dá para pular depois de sair da plataforma. */
  coyote: 7,
  /** Passos em que um pulo apertado cedo demais fica guardado. */
  buffer: 8,
  invuln: 150,
  belt: 0.8,
  /** Deslize: velocidade, duração e espera até o próximo. */
  slide: 3.4,
  slideSteps: 26,
  slideWait: 14,
  /** Passos em que o parry vale depois de apertar pulo no ar, e o impulso que ele dá. */
  parry: 12,
  parryJump: 4.8,
};
