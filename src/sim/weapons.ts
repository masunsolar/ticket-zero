import type { World } from './world';
import type { WeaponId } from './types';

export interface Shot { x: number; y: number; dx: number; dy: number }
export interface Weapon {
  name: string;
  /** Passos entre disparos com o botão segurado. */
  rate: number;
  sfx: string;
  fire(w: World, owner: number, s: Shot): void;
}

/** Dispara um projétil do jogador girado em `spread` radianos em relação à mira. */
function shoot(w: World, owner: number, s: Shot, kind: PlayerShot, speed: number, spread = 0): void {
  const c = Math.cos(spread), n = Math.sin(spread);
  w.playerShot(owner, kind, s.x, s.y, (s.dx * c - s.dy * n) * speed, (s.dx * n + s.dy * c) * speed);
}

export type PlayerShot = 'grampo' | 'tecla' | 'ar' | 'laser' | 'format';
export const PLAYER_SHOTS: Record<PlayerShot, { w: number; h: number; dmg: number; life: number; frame: string; pierce?: boolean; blast?: number; spin?: number }> = {
  grampo: { w: 8, h: 6, dmg: 1, life: 80, frame: 'b_grampo' },
  tecla: { w: 8, h: 8, dmg: 1, life: 80, frame: 'b_tecla', spin: 0.25 },
  ar: { w: 9, h: 9, dmg: 1, life: 40, frame: 'b_ar' },
  laser: { w: 14, h: 8, dmg: 2, life: 70, frame: 'b_laser', pierce: true },
  format: { w: 12, h: 12, dmg: 3, life: 90, frame: 'b_format', blast: 38, spin: 0.15 },
};

export const WEAPONS: Record<WeaponId, Weapon> = {
  G: { name: 'GRAMPEADOR', rate: 9, sfx: 'grampo', fire: (w, o, s) => shoot(w, o, s, 'grampo', 6.5) },
  M: {
    name: 'TECLADO MECÂNICO', rate: 5, sfx: 'tecla',
    fire: (w, o, s) => shoot(w, o, s, 'tecla', 7.5, w.rng.range(-0.05, 0.05)),
  },
  S: {
    name: 'AR COMPRIMIDO', rate: 15, sfx: 'ar',
    fire: (w, o, s) => { for (let i = -2; i <= 2; i++) shoot(w, o, s, 'ar', 6, i * 0.2); },
  },
  L: { name: 'LASER DE APRESENTAÇÃO', rate: 15, sfx: 'laser', fire: (w, o, s) => shoot(w, o, s, 'laser', 9) },
  F: { name: 'FORMAT C:', rate: 26, sfx: 'format', fire: (w, o, s) => shoot(w, o, s, 'format', 4) },
};
