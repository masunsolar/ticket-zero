export type WeaponId = 'G' | 'M' | 'S' | 'L' | 'F';
export type ItemId = WeaponId | 'R' | 'V' | 'C' | 'E' | 'A' | 'F5'; // R limpa a tela, V é o crachá; C, E e A são os energéticos; F5 limpa só os inimigos comuns
export type Who = 'teo' | 'duda' | 'kaua' | 'mae' | 'valdemar' | 'prazo' | 'cliente' | 'urgencia' | 'minutinho' | 'clicador' | 'gestora' | 'gaucho' | 'exigente' | 'supremo' | 'sonda' | 'tsprint';

/** Estado dos comandos em um passo. x e y valem -1, 0 ou 1 (y positivo = baixo). */
export interface Input {
  x: number; y: number;
  jump: boolean; jumpPressed: boolean;
  fire: boolean; firePressed: boolean;
  lock: boolean;
  specialPressed: boolean;
  /** Mira pelo cursor: mx e my são pixels da tela do jogo (480x270). */
  mouse: boolean; mx: number; my: number;
}
export const noInput = (): Input =>
  ({ x: 0, y: 0, jump: false, jumpPressed: false, fire: false, firePressed: false, lock: false, specialPressed: false, mouse: false, mx: 0, my: 0 });

/**
 * O que a simulação sabe sobre desenho. A implementação real usa Phaser (ui/painter.ts);
 * nos testes ninguém chama draw(). A ordem das chamadas é a ordem das camadas.
 */
export interface Painter {
  /** Relógio visual, em passos. */
  t: number;
  /** Centralizado em (x, y). */
  sprite(frame: string, x: number, y: number, flip?: boolean, flash?: boolean, alpha?: number, angle?: number, scale?: number): void;
  /** Apoiado: (x, y) é o meio da base. */
  foot(frame: string, x: number, y: number, flip?: boolean, flash?: boolean, alpha?: number): void;
  /** Retângulo a partir do canto superior esquerdo. */
  rect(x: number, y: number, w: number, h: number, color: number, alpha?: number): void;
  text(s: string, x: number, y: number, color?: number): void;
  /** Balão de fala centralizado acima de (x, y). */
  bubble(s: string, x: number, y: number): void;
}

export interface Difficulty {
  id: 'estagiario' | 'analista' | 'sexta';
  name: string;
  desc: string;
  lives: number;
  /** Toques que cada vida aguenta. */
  hits: number;
  continues: number;
  /** Multiplicador de velocidade de tiros e corridas inimigas. */
  speed: number;
  /** Multiplicador do intervalo entre ataques (menor = mais agressivo). */
  wait: number;
  bossHp: number;
  score: number;
}

/** Partida inteira: atravessa fases e continues. */
export interface Run {
  diff: Difficulty;
  score: number;
  continues: number;
  konami: boolean;
  /** Modo Chefes: só as lutas dos clientes, uma atrás da outra. */
  bosses: boolean;
  /** charge: barra do especial, de 0 a 100. cafe: absorve um toque. */
  players: { lives: number; weapon: WeaponId; charge: number; cafe: boolean }[];
  /** Fases cujo segredo já foi achado. */
  secrets: string[];
  stats: { kills: number; shots: number; hits: number; deaths: number; steps: number; continues: number };
}

export interface RadioLine { who: Who; text: string }
