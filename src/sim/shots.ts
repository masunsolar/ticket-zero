/** Tabela dos projéteis inimigos. g = gravidade por passo; r = quanto gira por passo. */
export const FOE_SHOTS = {
  tinta: { frame: 'e_tinta', w: 7, h: 7, g: 0.14, r: 0.1, splash: 'tinta' },
  flash: { frame: 'e_flash', w: 9, h: 9, g: 0, r: 0.12, splash: 'faisca' },
  pino: { frame: 'e_pino', w: 7, h: 3, g: 0, r: 0, splash: 'faisca' },
  papel: { frame: 'e_papel', w: 9, h: 8, g: 0, r: 0.08, splash: 'papel' },
  tecla: { frame: 'b_tecla', w: 7, h: 7, g: 0.16, r: 0.3, splash: 'pixel' },
  notebook: { frame: 'e_notebook', w: 14, h: 10, g: 0.13, r: 0.18, splash: 'faisca' },
  caixa: { frame: 'e_caixa', w: 14, h: 14, g: 0.1, r: 0, splash: 'papel' },
  celula: { frame: 'e_celula', w: 13, h: 14, g: 0, r: 0, splash: 'pixel' },
  data: { frame: 'e_data', w: 12, h: 13, g: 0.05, r: 0, splash: 'papel' },
  toner: { frame: 'e_toner', w: 6, h: 9, g: 0.03, r: 0, splash: 'toner' },
  choque: { frame: 'e_choque', w: 9, h: 9, g: 0, r: 0.3, splash: 'faisca' },
  onda: { frame: 'e_onda', w: 12, h: 12, g: 0, r: 0, splash: 'papel' },
} as const;
export type FoeShot = keyof typeof FOE_SHOTS;
