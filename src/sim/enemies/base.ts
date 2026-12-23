import { FEEL } from '../const';
import { moveX, moveY, T, under, type Body } from '../physics';
import type { Painter } from '../types';
import type { World } from '../world';
import { ENEMIES, type EnemyKind } from './index';

/** Comportamento de um tipo de inimigo. O objeto Enemy é genérico e reaproveitado pelo pool. */
export interface EnemyDef {
  w: number; h: number; hp: number; score: number;
  /** Como se desfaz. Sem debris = não é inimigo (NPC, drone) e não morre com o "reiniciar". */
  debris?: 'pixel' | 'papel';
  fly?: boolean;
  /** Nome do mini-chefe: ganha barra de vida e não cai com um golpe só. */
  mini?: string;
  /** Encostar mata? Padrão: sim. */
  touch?: boolean;
  init?(e: Enemy, w: World): void;
  update(e: Enemy, w: World): void;
  /** false = tiro ricocheteia sem ferir. */
  onHit?(e: Enemy, w: World): boolean;
  onDeath?(e: Enemy, w: World): void;
  draw(e: Enemy, p: Painter, w: World): void;
}

let nextId = 1;

export class Enemy implements Body {
  active = false;
  id = 0;
  kind: EnemyKind = 'urgente';
  def!: EnemyDef;
  param = '';
  x = 0; y = 0; px = 0; py = 0; vx = 0; vy = 0; w = 0; h = 0;
  grounded = false; wall = 0;
  dir = 1;
  hp = 1;
  flash = 0;
  touch = true;
  shootable = true;
  arena = false;
  /** Passos até deixar de ser só um aviso piscando (inimigo que nasce dentro da tela). */
  born = 0;
  /** Passos desde o nascimento, passos no estado atual e estado. */
  age = 0; t = 0; state = 0;
  /** Números livres para cada comportamento. */
  a = 0; b = 0;

  reset(kind: EnemyKind, x: number, y: number, param: string): void {
    const d = ENEMIES[kind];
    this.id = nextId++;
    this.kind = kind; this.def = d; this.param = param;
    this.x = this.px = x; this.y = this.py = y;
    this.vx = this.vy = 0; this.w = d.w; this.h = d.h; this.hp = d.hp;
    this.grounded = false; this.wall = 0; this.dir = 1; this.flash = 0;
    this.touch = d.touch ?? true; this.shootable = d.debris !== undefined; this.arena = false; this.born = 0;
    this.age = this.t = this.state = this.a = this.b = 0;
  }

  go(state: number): void { this.state = state; this.t = 0; }

  step(w: World): void {
    this.age++; this.t++;
    if (this.flash > 0) this.flash--;
    this.def.update(this, w);
    if (!this.active) return;
    if (this.def.fly) { this.x += this.vx; this.y += this.vy; return; }
    if (this.grounded) {
      const t = under(this, w.grid);
      if (t === T.BELT_R) moveX(this, w.belt, w.grid);
      else if (t === T.BELT_L) moveX(this, -w.belt, w.grid);
    }
    this.wall = 0;
    this.grounded = false;
    moveX(this, this.vx, w.grid);
    this.vy = Math.min(this.vy + FEEL.gravity, FEEL.maxFall);
    moveY(this, this.vy, w.grid);
  }
}

/** Corre e pula paredes baixas e buracos, para não empacar no cenário. */
export function runner(e: Enemy, w: World, speed: number): void {
  e.vx = e.dir * speed;
  if (!e.grounded) return;
  const ahead = w.grid.atPx(e.x + e.dir * 14, e.y + 4);
  if (e.wall || (ahead === T.EMPTY && w.near(e.x).y <= e.y + 8)) e.vy = -5.4;
}

/** Quadro de corrida com 8 poses. */
export const runFrame = (names: readonly string[], e: Enemy, rate = 0.16): string =>
  names[Math.floor(e.age * rate) % names.length];
export const frames = (base: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${base}${i}`);
