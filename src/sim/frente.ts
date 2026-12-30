import { TILE, VIEW_W } from './const';

/**
 * Fase "de frente": a sala continua sendo uma tela 2D comum e a profundidade é só leitura.
 * Embaixo (y = FRONT) é perto; em cima (y = BACK) é a parede do fundo. Assim física, tiros e colisão são os
 * mesmos das outras fases: um tiro "para dentro" é um tiro para cima que fecha em direção ao centro.
 */
export const FRONT = 14 * TILE;
export const BACK = 128;
/** Altura em que o tiro do jogador bate na parede do fundo. */
export const WALL_TOP = 54;
/** Largura do fundo em relação à frente. */
export const NARROW = 0.4;
/** Passos da passagem de uma sala para a outra. */
export const DOOR = 80;

/** 0 = parede do fundo, 1 = perto da tela. */
export const near = (y: number): number => Math.max(0, Math.min(1, (y - BACK) / (FRONT - BACK)));
export const scaleAt = (y: number): number => 0.55 + 0.45 * near(y);
/** Leva um x da faixa da frente para a profundidade y (as faixas fecham no meio da sala). */
export const lane = (x: number, y: number): number => {
  const mid = Math.floor(x / VIEW_W) * VIEW_W + VIEW_W / 2;
  return mid + (x - mid) * (NARROW + (1 - NARROW) * near(y));
};
