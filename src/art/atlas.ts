import type Phaser from 'phaser';
import type { ThemeId } from '../sim/level';
import { addBosses } from './bosses';
import { addClients } from './clientes';
import { CELL, CHARS, fontPix } from './font';
import { addMinis } from './minis';
import { addObjects } from './objects';
import { addPeople, addPortraits } from './people';
import type { Pix, Sprites } from './pix';
import { addRotas } from './rotas';
import { addFuria } from './furia';
import { addSonda } from './sonda';
import { beltFrame, farLayer, nearLayer, tileset } from './scenery';

export const ATLAS = 'atlas';
export const FONT = 'fonte';

function toCanvas(p: Pix): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = p.w; c.height = p.h;
  c.getContext('2d')!.putImageData(p.toImageData(), 0, 0);
  return c;
}

/**
 * Junta todos os sprites em uma única textura. Com uma textura só, a placa de vídeo desenha
 * a tela inteira em pouquíssimos lotes.
 */
export function buildAtlas(textures: Phaser.Textures.TextureManager): void {
  const all: Sprites = new Map();
  addPeople(all); addObjects(all); addBosses(all); addPortraits(all); addClients(all); addMinis(all); addRotas(all); addSonda(all); addFuria(all);
  all.set('belt0', beltFrame(0)); all.set('belt1', beltFrame(1));
  const list = [...all].sort((a, b) => b[1].h - a[1].h);
  // Empacotamento por prateleiras: do mais alto para o mais baixo.
  const W = 1024, place: [string, Pix, number, number][] = [];
  let x = 0, y = 0, row = 0;
  for (const [k, p] of list) {
    if (x + p.w + 1 > W) { x = 0; y += row + 1; row = 0; }
    place.push([k, p, x, y]);
    x += p.w + 1;
    row = Math.max(row, p.h);
  }
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = y + row;
  const ctx = canvas.getContext('2d')!;
  for (const [, p, px, py] of place) ctx.putImageData(p.toImageData(), px, py);
  const tex = textures.addCanvas(ATLAS, canvas)!;
  for (const [k, p, px, py] of place) tex.add(k, 0, px, py, p.w, p.h);
  textures.addCanvas(FONT, toCanvas(fontPix()));
}

export const fontConfig = {
  image: FONT, width: CELL.w, height: CELL.h, chars: CHARS, charsPerRow: CELL.perRow,
  'spacing.x': 0, 'spacing.y': 0, 'offset.x': 0, 'offset.y': 0, lineSpacing: 0,
};

/** Cenários são gerados sob demanda, uma vez por tema. */
export function ensureTheme(textures: Phaser.Textures.TextureManager, id: ThemeId): void {
  if (textures.exists(`far_${id}`)) return;
  textures.addCanvas(`far_${id}`, toCanvas(farLayer(id)));
  textures.addCanvas(`near_${id}`, toCanvas(nearLayer(id)));
  textures.addCanvas(`tiles_${id}`, toCanvas(tileset(id)));
}
