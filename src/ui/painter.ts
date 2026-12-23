import Phaser from 'phaser';
import { ATLAS, FONT } from '../art/atlas';
import { CELL } from '../art/font';
import type { Painter } from '../sim/types';

/**
 * Desenho "imediato" sobre um pool fixo de imagens: a cada frame quem precisa aparecer pega a
 * próxima imagem da fila, e as que sobraram ficam ocultas. Nenhum objeto nasce ou morre durante o jogo.
 */
export class ScreenPainter implements Painter {
  t = 0;
  /** Fração do passo de simulação já decorrida (0 a 1), usada na interpolação. */
  alpha = 1;
  used = 0;
  private lastUsed = 0;
  private texts = 0;
  private lastTexts = 0;
  private ox = 0;
  private oy = 0;
  private readonly imgs: Phaser.GameObjects.Image[];
  private readonly labels: Phaser.GameObjects.BitmapText[];

  constructor(scene: Phaser.Scene, images: number, labels: number, hud = false) {
    const f = hud ? 0 : 1;
    this.imgs = Array.from({ length: images }, () => scene.add.image(0, 0, ATLAS, 'px').setVisible(false).setScrollFactor(f));
    this.labels = Array.from({ length: labels }, () => scene.add.bitmapText(0, 0, FONT).setVisible(false).setScrollFactor(f));
  }

  begin(): void { this.used = this.texts = 0; this.ox = this.oy = 0; }
  end(): void {
    for (let i = this.used; i < this.lastUsed; i++) this.imgs[i].setVisible(false);
    for (let i = this.texts; i < this.lastTexts; i++) this.labels[i].setVisible(false);
    this.lastUsed = this.used;
    this.lastTexts = this.texts;
  }

  /** Define de onde para onde a entidade andou no último passo; os próximos desenhos usam o meio-termo. */
  at(px: number, py: number, x: number, y: number): void {
    const dx = px - x, dy = py - y;
    const jump = Math.abs(dx) > 40 || Math.abs(dy) > 40; // teleporte (renascer): não deslizar pela tela
    this.ox = jump ? 0 : dx * (1 - this.alpha);
    this.oy = jump ? 0 : dy * (1 - this.alpha);
  }

  private put(frame: string, x: number, y: number, oy: number, flip: boolean, flash: boolean, alpha: number): Phaser.GameObjects.Image | null {
    const im = this.imgs[this.used];
    if (!im) return null; // pool cheio: melhor não desenhar do que alocar
    this.used++;
    if (im.frame.name !== frame) im.setFrame(frame);
    im.setOrigin(0.5, oy).setPosition(Math.round(x + this.ox), Math.round(y + this.oy)).setVisible(true).setFlipX(flip).setAlpha(alpha).setScale(1).setRotation(0);
    im.setTint(0xffffff).setTintMode(flash ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    return im;
  }
  sprite(frame: string, x: number, y: number, flip = false, flash = false, alpha = 1, angle = 0, scale = 1): void {
    const im = this.put(frame, x, y, 0.5, flip, flash, alpha);
    if (im && angle) im.setRotation(angle);
    if (im && scale !== 1) im.setScale(scale);
  }
  foot(frame: string, x: number, y: number, flip = false, flash = false, alpha = 1): void { this.put(frame, x, y, 1, flip, flash, alpha); }
  /** Ampliado em número inteiro, apoiado na base (cutscenes). */
  big(frame: string, x: number, y: number, n: number, flip = false): void { this.put(frame, x, y, 1, flip, false, 1)?.setScale(n); }
  rect(x: number, y: number, w: number, h: number, color: number, alpha = 1): void {
    const im = this.put('px', 0, 0, 0, false, false, alpha);
    im?.setOrigin(0, 0).setPosition(Math.round(x + this.ox), Math.round(y + this.oy)).setScale(w / 4, h / 4).setTint(color);
  }

  private label(s: string, x: number, y: number, color: number, scale: number): void {
    const l = this.labels[this.texts];
    if (!l) return;
    this.texts++;
    if (l.text !== s) l.setText(s);
    l.setPosition(Math.round(x + this.ox), Math.round(y + this.oy)).setTint(color).setScale(scale).setVisible(true);
  }
  text(s: string, x: number, y: number, color = 0xf4f4f0): void {
    const x0 = x - (s.length * CELL.w) / 2;
    this.label(s, x0 + 1, y - 4, 0x181420, 1); // sombra: legível sobre qualquer fundo
    this.label(s, x0, y - 5, color, 1);
  }
  left(s: string, x: number, y: number, color = 0xf4f4f0): void {
    this.label(s, x + 1, y + 1, 0x181420, 1);
    this.label(s, x, y, color, 1);
  }
  title(s: string, x: number, y: number, n: number, color: number, shadow = 0x181420): void {
    const x0 = x - (s.length * CELL.w * n) / 2;
    this.label(s, x0 + n, y + n, shadow, n);
    this.label(s, x0, y, color, n);
  }
  bubble(s: string, x: number, y: number): void {
    const w = s.length * CELL.w + 7;
    this.rect(x - w / 2 - 1, y - 8, w + 2, 15, 0x181420);
    this.rect(x - w / 2, y - 7, w, 13, 0xf4f4f0);
    this.rect(x - 2, y + 6, 4, 3, 0xf4f4f0);
    this.label(s, x - (s.length * CELL.w) / 2 + 1, y - 6, 0x181420, 1);
  }
  panel(x: number, y: number, w: number, h: number, color = 0x241f33, alpha = 0.92): void {
    this.rect(x, y, w, h, 0x9aa0ae, alpha);
    this.rect(x + 1, y + 1, w - 2, h - 2, color, 1);
  }
}

/** Quebra de linha por palavras para caixas de texto. */
export function wrap(s: string, cols: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of s.split(' ')) {
    if (line && line.length + 1 + w.length > cols) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  out.push(line);
  return out;
}
