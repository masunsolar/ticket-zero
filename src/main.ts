import Phaser from 'phaser';
import { buildAtlas, FONT, fontConfig } from './art/atlas';
import { VIEW_H, VIEW_W } from './sim/const';
import { GameScene } from './scenes/game';
import { ControlsScene, OptionsScene, TitleScene } from './scenes/menus';
import { CreditsScene, CutsceneScene } from './scenes/story';
import { setupTouch } from './ui/touch';

class Boot extends Phaser.Scene {
  constructor() { super('boot'); }
  create(): void {
    buildAtlas(this.textures);
    this.cache.bitmapFont.add(FONT, Phaser.GameObjects.RetroFont.Parse(this, fontConfig));
    this.scene.start('titulo');
  }
}

/**
 * Maior ampliação inteira em pixels FÍSICOS: com a tela do Windows em 125%, por exemplo, contar
 * pixels CSS deixaria a arte borrada. Janelas menores que 480x270 encolhem para caber.
 */
function zoom(): number {
  const dpr = window.devicePixelRatio || 1;
  const fit = Math.min((window.innerWidth * dpr) / VIEW_W, (window.innerHeight * dpr) / VIEW_H);
  // No celular a tela é pequena demais para sobrar borda: ali vale preencher.
  const touch = window.matchMedia('(pointer: coarse)').matches;
  return (fit < 1 || touch ? fit : Math.floor(fit)) / dpr;
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#0d0b14',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true }, // o som é todo do nosso sintetizador
  input: { keyboard: false, mouse: false, touch: false, gamepad: false }, // idem para a entrada
  scale: { parent: 'game', mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.CENTER_BOTH, width: VIEW_W, height: VIEW_H, zoom: zoom() },
  scene: [Boot, TitleScene, OptionsScene, ControlsScene, CutsceneScene, GameScene, CreditsScene],
});
setupTouch();
window.addEventListener('resize', () => game.scale.setZoom(zoom()));

if (import.meta.env.DEV) Object.assign(window, { __game: game, __GameScene: GameScene });
if (import.meta.hot) import.meta.hot.dispose(() => game.destroy(true));
