import type { Rng } from './rng';
import type { World } from './world';
import type { ItemId, WeaponId } from './types';

const DROPS: ItemId[] = ['M', 'S', 'L', 'F', 'C'];
/** O que o Kauã e os drones de chefe soltam. Os energéticos fortes são raros; R e V só existem em pontos das fases. */
export const randomDrop = (rng: Rng): ItemId => (rng.next() < 0.15 ? rng.pick(['E', 'A'] as const) : rng.pick(DROPS));

export interface Shot { x: number; y: number; dx: number; dy: number }
export interface Weapon {
  name: string;
  /** Passos entre disparos com o botão segurado. */
  rate: number;
  sfx: string;
  fire(w: World, owner: number, s: Shot): void;
  /** Botão direito: `tick` roda por `steps` passos, com t a partir de 0. */
  special: { name: string; steps: number; /** Fração do dano em chefes: as ondas em volta acertariam todas de perto. */ boss?: number; tick(w: World, owner: number, s: Shot, t: number): void };
}

/** Dispara um projétil do jogador girado em `spread` radianos em relação à mira. */
function shoot(w: World, owner: number, s: Shot, kind: PlayerShot, speed: number, spread = 0): void {
  const c = Math.cos(spread), n = Math.sin(spread);
  w.playerShot(owner, kind, s.x, s.y, (s.dx * c - s.dy * n) * speed, (s.dx * n + s.dy * c) * speed);
}

export type PlayerShot = 'grampo' | 'tecla' | 'ar' | 'laser' | 'format';
export const PLAYER_SHOTS: Record<PlayerShot, { w: number; h: number; dmg: number;
  /** Dano em chefes. Acertando tudo, cada arma tira de 7 a 8 por segundo: a luta dura o mesmo com qualquer uma. */
  boss: number; life: number; frame: string; pierce?: boolean; blast?: number; spin?: number }> = {
  grampo: { w: 8, h: 6, dmg: 1, boss: 1.1, life: 80, frame: 'b_grampo' },
  tecla: { w: 8, h: 8, dmg: 1, boss: 0.6, life: 80, frame: 'b_tecla', spin: 0.25 },
  ar: { w: 9, h: 9, dmg: 1, boss: 0.4, life: 40, frame: 'b_ar' },
  laser: { w: 14, h: 8, dmg: 2, boss: 1.7, life: 70, frame: 'b_laser', pierce: true },
  format: { w: 12, h: 12, dmg: 3, boss: 2.85, life: 90, frame: 'b_format', blast: 38, spin: 0.15 },
};

/** Projéteis em volta do jogador, sem depender da mira. */
function ring(w: World, owner: number, s: Shot, kind: PlayerShot, speed: number, n: number, turn = 0): void {
  for (let i = 0; i < n; i++) shoot(w, owner, s, kind, speed, turn + (i * Math.PI * 2) / n);
}

export const WEAPONS: Record<WeaponId, Weapon> = {
  G: {
    name: 'GRAMPEADOR', rate: 9, sfx: 'grampo', fire: (w, o, s) => shoot(w, o, s, 'grampo', 6.5),
    special: { name: 'GRAMPO PRA TODO LADO', steps: 13, boss: 0.4, tick: (w, o, s, t) => { if (t % 6 === 0) ring(w, o, s, 'grampo', 6.5, 16, t * 0.03); } },
  },
  M: {
    name: 'TECLADO MECÂNICO', rate: 5, sfx: 'tecla',
    fire: (w, o, s) => shoot(w, o, s, 'tecla', 7.5, w.rng.range(-0.05, 0.05)),
    special: { name: 'CTRL+ALT+DEL', steps: 48, tick: (w, o, s, t) => { if (t % 2 === 0) shoot(w, o, s, 'tecla', 8, w.rng.range(-0.22, 0.22)); } },
  },
  S: {
    name: 'AR COMPRIMIDO', rate: 15, sfx: 'ar',
    fire: (w, o, s) => { for (let i = -2; i <= 2; i++) shoot(w, o, s, 'ar', 6, i * 0.2); },
    special: {
      name: 'LIMPEZA GERAL', steps: 9,
      tick: (w, o, s, t) => {
        if (t === 0) w.foeShots.clear(); // o sopro leva embora os tiros inimigos
        if (t % 8 === 0) ring(w, o, s, 'ar', 6, 20, t * 0.02);
      },
    },
  },
  L: {
    name: 'LASER DE APRESENTAÇÃO', rate: 15, sfx: 'laser', fire: (w, o, s) => shoot(w, o, s, 'laser', 9),
    special: {
      name: 'SÓ MAIS 90 SLIDES', steps: 24,
      tick: (w, o, s, t) => {
        if (t % 6) return;
        for (const k of [-12, 0, 12]) shoot(w, o, { ...s, x: s.x - s.dy * k, y: s.y + s.dx * k }, 'laser', 9);
      },
    },
  },
  F: {
    name: 'FORMAT C:', rate: 26, sfx: 'format', fire: (w, o, s) => shoot(w, o, s, 'format', 4),
    special: { name: 'FORMATAÇÃO COMPLETA', steps: 25, tick: (w, o, s, t) => { if (t % 6 === 0) shoot(w, o, s, 'format', 4.5, (t / 6 - 2) * 0.25); } },
  },
};
