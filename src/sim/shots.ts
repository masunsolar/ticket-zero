/** Tabela dos projéteis inimigos. g = gravidade por passo; r = quanto gira por passo; back = puxa de volta (bumerangue). */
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
  laudo: { frame: 'e_laudo', w: 10, h: 10, g: 0, r: 0.2, splash: 'papel', back: 0.03 },
  carimbo: { frame: 'e_carimbo', w: 10, h: 10, g: 0, r: 0.1, splash: 'tinta' },
  popup: { frame: 'e_popup', w: 13, h: 9, g: 0, r: 0, splash: 'pixel' },
  tubo: { frame: 'e_tubo', w: 6, h: 11, g: 0.12, r: 0.15, splash: 'tinta' },
  amostra: { frame: 'e_tubo', w: 7, h: 7, g: 0, r: 0.2, splash: 'tinta' },
  etiqueta: { frame: 'e_etiqueta', w: 14, h: 7, g: 0, r: 0, splash: 'papel' },
  guia: { frame: 'e_guia', w: 10, h: 12, g: 0.04, r: 0, splash: 'papel' },
  /** Rosa = dá para rebater com pulo no ar. */
  rosa: { frame: 'e_rosa', w: 10, h: 10, g: 0, r: 0.06, splash: 'rosa', parry: true },
  laudo2: { frame: 'e_laudo', w: 9, h: 9, g: 0, r: 0.12, splash: 'papel' },
  telefone: { frame: 'e_telefone', w: 11, h: 9, g: 0, r: 0.22, splash: 'faisca' },
  /** Toque do telefone: corre reto, baixo ou alto. */
  sinal: { frame: 'e_sinal', w: 10, h: 10, g: 0, r: 0, splash: 'faisca' },
  gota: { frame: 'e_gota', w: 7, h: 9, g: 0.12, r: 0, splash: 'agua' },
  gelo: { frame: 'e_gelo', w: 9, h: 9, g: 0, r: 0.1, splash: 'agua' },
  /** Pacote perdido: some e volta. Apagado, não fere; o contorno mostra por onde ele segue. */
  pacote: { frame: 'e_pacote', w: 10, h: 10, g: 0, r: 0, splash: 'pixel', some: true },
  onda: { frame: 'e_onda', w: 12, h: 12, g: 0, r: 0, splash: 'papel' },
} as const;
/** Tiro que some está apagado neste instante? `quase` = prestes a voltar. */
export const apagado = (life: number): boolean => life % 70 >= 38;
export const quase = (life: number): boolean => life % 70 >= 38 && life % 70 < 50;
export type FoeShot = keyof typeof FOE_SHOTS;
