/** Energéticos: um por vez, com duração contada em passos (60 por segundo). */
export type BuffId = 'cafe' | 'monstro' | 'asas';
export const ENERGY: Record<BuffId, { name: string; hud: string; steps: number; run: number; rate: number; /** Dano em chefes: devolve o que a cadência deu, para o energético não encurtar a luta. */ boss: number; sfx: string; color: number }> = {
  cafe: { name: 'CAFÉ: MAIS RÁPIDO, AGUENTA 1 TOQUE', hud: 'CAFÉ', steps: 480, run: 1.2, rate: 0.8, boss: 0.8, sfx: 'cafe', color: 0xc8a070 },
  monstro: { name: 'MONSTRÃO 220V!', hud: '220V', steps: 600, run: 1.7, rate: 0.5, boss: 0.52, sfx: 'monstro', color: 0x70ff50 },
  asas: { name: 'TOURO ALADO: VOE!', hud: 'ASAS', steps: 600, run: 1.3, rate: 1, boss: 1, sfx: 'asas', color: 0x70c8ff },
};
/** Últimos passos em que o HUD pisca e o som avisa. */
export const BUFF_WARN = 120;
export const HANGOVER = { steps: 120, run: 0.65 };
