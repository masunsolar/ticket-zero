import Phaser from 'phaser';
import { ensureTheme } from '../art/atlas';
import { audio } from '../audio/audio';
import { input, type MenuInput } from '../input/input';
import type { ThemeId } from '../sim/level';
import { ScreenPainter } from '../ui/painter';

/** Base das telas de menu: um pintor, fundo com paralaxe e entrada lida uma vez por frame. */
export abstract class UiScene extends Phaser.Scene {
  protected p!: ScreenPainter;
  private far!: Phaser.GameObjects.TileSprite;
  private near!: Phaser.GameObjects.TileSprite;
  private acc = 0;
  /** Velocidade de rolagem do fundo. */
  protected drift = 0.3;

  protected setup(theme: ThemeId): void {
    ensureTheme(this.textures, theme);
    this.far = this.add.tileSprite(0, 0, 480, 270, `far_${theme}`).setOrigin(0);
    this.near = this.add.tileSprite(0, 0, 480, 270, `near_${theme}`).setOrigin(0);
    this.p = new ScreenPainter(this, 160, 160);
    this.acc = 0;
    this.cameras.main.fadeIn(180);
    input.flush();
  }
  protected theme(id: ThemeId): void {
    ensureTheme(this.textures, id);
    this.far.setTexture(`far_${id}`);
    this.near.setTexture(`near_${id}`);
  }
  override update(_t: number, delta: number): void {
    input.poll();
    // Relógio visual a 60 passos por segundo, independente do monitor.
    this.acc += Math.min(delta, 100) * 0.06;
    const n = Math.floor(this.acc);
    this.acc -= n;
    this.p.t += n;
    this.far.tilePositionX += n * this.drift * 0.4;
    this.near.tilePositionX += n * this.drift;
    this.p.begin();
    this.frame(n);
    this.p.end();
  }
  /** `n` = passos decorridos neste frame (0, 1 ou mais). */
  protected abstract frame(n: number): void;
}

export interface MenuItem { label: () => string; ok?: () => void; side?: (dir: number) => void; hint?: string }

/** Lista vertical navegável; usada em todos os menus. */
export class Menu {
  at = 0;
  private x = 0;
  private y = 0;
  private gap = 0;
  private lastX = 0;
  private lastY = 0;
  constructor(public items: MenuItem[]) {}
  step(m: MenuInput): void {
    // O cursor só escolhe quando se mexe, para não brigar com as setas. Usa a posição do último draw().
    const row = Math.floor((m.my - this.y + 7) / (this.gap || 1));
    const over = this.gap > 0 && row >= 0 && row < this.items.length && Math.abs(m.mx - this.x) < 110;
    if (over && (m.click || m.mx !== this.lastX || m.my !== this.lastY) && row !== this.at) { this.at = row; audio.sfx('menu'); }
    this.lastX = m.mx; this.lastY = m.my;
    if (m.click && over) {
      const it = this.items[this.at];
      // Em volume e fase, clicar na metade esquerda diminui e na direita aumenta.
      if (it.side) { it.side(m.mx < this.x ? -1 : 1); audio.sfx('menu'); } else if (it.ok) { audio.sfx('ok'); it.ok(); }
      return;
    }
    if (m.y) { this.at = (this.at + m.y + this.items.length) % this.items.length; audio.sfx('menu'); }
    const it = this.items[this.at];
    if (m.x && it.side) { it.side(m.x); audio.sfx('menu'); }
    if (m.ok) { if (it.ok) { audio.sfx('ok'); it.ok(); } else if (it.side) { it.side(1); audio.sfx('menu'); } }
  }
  draw(p: ScreenPainter, x: number, y: number, gap = 15): void {
    this.x = x; this.y = y; this.gap = gap;
    this.items.forEach((it, i) => {
      const on = i === this.at, s = it.label();
      if (on) {
        p.rect(x - s.length * 3 - 14, y + i * gap - 7, s.length * 6 + 28, 13, 0xe04848);
        p.text('>', x - s.length * 3 - 8 + (p.t % 30 < 15 ? 1 : 0), y + i * gap);
      }
      p.text(s, x, y + i * gap, on ? 0xffffff : 0xd8dce8);
    });
    const h = this.items[this.at].hint;
    if (h) p.text(h, 240, 256, 0xfff27a);
  }
}
export const bar = (v: number): string => '█'.repeat(v) + '-'.repeat(10 - v);
