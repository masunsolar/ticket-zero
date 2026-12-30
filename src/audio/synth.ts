/** Síntese pura: funções que enchem vetores de amostras. Sem navegador, sem estado. */
export const RATE = 22050;
export type Wave = 'quad' | 'tri' | 'serra' | 'ruido';

function osc(wave: Wave, phase: number, duty: number): number {
  const p = phase - Math.floor(phase);
  if (wave === 'quad') return p < duty ? 1 : -1;
  if (wave === 'tri') return 4 * Math.abs(p - 0.5) - 1;
  return 2 * p - 1;
}

/** Soma uma nota em `out`, com ataque curto e queda exponencial. */
export function tone(out: Float32Array, at: number, dur: number, f0: number, f1: number, vol: number, wave: Wave, duty = 0.5, decay = 3): void {
  const i0 = Math.floor(at * RATE), n = Math.floor(dur * RATE);
  let ph = 0, hold = 0, noise = 0;
  for (let i = 0; i < n && i0 + i < out.length; i++) {
    const k = i / n, f = f0 * Math.pow(f1 / f0, k);
    ph += f / RATE;
    let v: number;
    if (wave === 'ruido') { if ((hold += f / RATE) >= 1) { hold -= Math.floor(hold); noise = Math.random() * 2 - 1; } v = noise; }
    else v = osc(wave, ph, duty);
    out[i0 + i] += v * vol * Math.min(1, i / 60) * Math.exp(-decay * k) * Math.min(1, (n - i) / 80);
  }
}

/** Efeitos: lista de camadas [onda, freq. inicial, final, duração, volume, atraso]. */
type Layer = [wave: Wave, f0: number, f1: number, dur: number, vol: number, at?: number];
export const SFX: Record<string, Layer[]> = {
  grampo: [['ruido', 9000, 3000, 0.04, 0.3], ['quad', 900, 300, 0.05, 0.16]],
  tecla: [['ruido', 11000, 6000, 0.025, 0.3], ['quad', 1500, 900, 0.03, 0.12]],
  ar: [['ruido', 5000, 1500, 0.16, 0.32]],
  laser: [['serra', 1800, 300, 0.18, 0.2], ['quad', 2400, 500, 0.14, 0.1]],
  format: [['quad', 200, 90, 0.2, 0.25], ['ruido', 1200, 300, 0.12, 0.2]],
  pulo: [['quad', 240, 560, 0.12, 0.13]],
  desliza: [['ruido', 3500, 900, 0.22, 0.24]],
  parry: [['quad', 880, 1760, 0.09, 0.2], ['tri', 1760, 2640, 0.18, 0.3, 0.05]],
  rola: [['ruido', 300, 700, 0.4, 0.16], ['tri', 70, 110, 0.4, 0.2]],
  mola: [['tri', 160, 900, 0.16, 0.35]],
  racha: [['ruido', 1600, 500, 0.25, 0.26], ['quad', 180, 120, 0.12, 0.14]],
  gaveta: [['ruido', 2600, 900, 0.09, 0.32], ['tri', 220, 110, 0.12, 0.4, 0.04]],
  batida: [['tri', 180, 110, 0.07, 0.5], ['tri', 180, 110, 0.07, 0.5, 0.14], ['tri', 180, 110, 0.07, 0.5, 0.28]],
  segredo: [['tri', 660, 660, 0.09, 0.3], ['tri', 880, 880, 0.09, 0.3, 0.09], ['tri', 1108, 1108, 0.09, 0.3, 0.18], ['tri', 1320, 1320, 0.3, 0.3, 0.27]],
  aviso: [['quad', 740, 740, 0.05, 0.13], ['quad', 740, 740, 0.05, 0.13, 0.1]],
  passo: [['ruido', 900, 400, 0.04, 0.16]],
  dano: [['quad', 400, 120, 0.2, 0.3]],
  morte: [['quad', 700, 60, 0.6, 0.28], ['ruido', 3000, 300, 0.4, 0.25]],
  renasce: [['quad', 330, 330, 0.08, 0.15], ['quad', 440, 440, 0.08, 0.15, 0.08], ['quad', 660, 660, 0.14, 0.15, 0.16]],
  acerto: [['ruido', 5000, 2500, 0.04, 0.16], ['quad', 320, 200, 0.05, 0.12]],
  tinido: [['tri', 2600, 2300, 0.1, 0.22], ['quad', 3900, 3900, 0.05, 0.05]],
  desinstala: [['quad', 900, 110, 0.22, 0.16], ['quad', 600, 80, 0.2, 0.1, 0.05]],
  explosao: [['ruido', 2600, 150, 0.4, 0.42], ['tri', 130, 40, 0.3, 0.4]],
  item: [['quad', 660, 660, 0.06, 0.16], ['quad', 880, 880, 0.06, 0.16, 0.06], ['quad', 1320, 1320, 0.14, 0.16, 0.12]],
  vida: [['quad', 523, 523, 0.08, 0.16], ['quad', 659, 659, 0.08, 0.16, 0.08], ['quad', 784, 784, 0.08, 0.16, 0.16], ['quad', 1047, 1047, 0.25, 0.16, 0.24]],
  cafe: [['ruido', 1200, 700, 0.18, 0.18], ['quad', 392, 392, 0.07, 0.14, 0.14], ['quad', 587, 587, 0.12, 0.14, 0.21]],
  monstro: [['ruido', 9000, 3000, 0.12, 0.26], ['serra', 90, 420, 0.5, 0.26, 0.08], ['quad', 220, 880, 0.4, 0.14, 0.12]],
  asas: [['ruido', 9000, 3000, 0.12, 0.22], ['tri', 520, 1040, 0.18, 0.3, 0.08], ['tri', 780, 1560, 0.3, 0.28, 0.24]],
  acaba: [['quad', 520, 200, 0.22, 0.16], ['quad', 260, 110, 0.25, 0.14, 0.16]],
  bug: [['quad', 1400, 200, 0.12, 0.2], ['quad', 200, 1400, 0.12, 0.2, 0.12], ['serra', 90, 60, 0.4, 0.24, 0.24], ['ruido', 4000, 500, 0.3, 0.2, 0.3]],
  carimbo: [['tri', 160, 60, 0.12, 0.6], ['ruido', 1800, 500, 0.07, 0.35]],
  leitor: [['quad', 1960, 1960, 0.09, 0.15]],
  clique: [['ruido', 8000, 4000, 0.02, 0.4], ['quad', 1800, 900, 0.03, 0.2, 0.02]],
  reboot: [['serra', 80, 1600, 0.5, 0.25], ['ruido', 400, 9000, 0.5, 0.2], ['tri', 880, 880, 0.4, 0.3, 0.5], ['tri', 1320, 1320, 0.5, 0.25, 0.62]],
  especial: [['serra', 200, 1500, 0.22, 0.24], ['ruido', 800, 8000, 0.3, 0.26], ['quad', 1320, 1320, 0.18, 0.14, 0.2]],
  cheio: [['quad', 990, 990, 0.06, 0.13], ['quad', 1480, 1480, 0.12, 0.13, 0.06]],
  vazio: [['quad', 180, 140, 0.09, 0.16]],
  telefone: [['tri', 1250, 1250, 0.05, 0.3], ['tri', 1560, 1560, 0.05, 0.3, 0.06], ['tri', 1250, 1250, 0.05, 0.3, 0.12], ['tri', 1560, 1560, 0.05, 0.3, 0.18], ['tri', 1250, 1250, 0.05, 0.3, 0.24], ['tri', 1560, 1560, 0.08, 0.3, 0.3]],
  serra: [['serra', 180, 220, 0.3, 0.07], ['ruido', 5000, 6000, 0.25, 0.06]],
  branca: [['quad', 300, 900, 0.16, 0.14], ['ruido', 2000, 6000, 0.14, 0.14]],
  f5: [['quad', 700, 1400, 0.1, 0.18], ['tri', 1400, 2100, 0.25, 0.3, 0.1], ['ruido', 1500, 9000, 0.35, 0.22]],
  drone: [['quad', 190, 230, 0.35, 0.08]],
  grito: [['serra', 500, 900, 0.1, 0.12], ['serra', 900, 600, 0.16, 0.12, 0.1]],
  gruda: [['quad', 300, 500, 0.08, 0.16], ['quad', 300, 500, 0.08, 0.16, 0.1]],
  foto: [['ruido', 9000, 9000, 0.03, 0.3], ['ruido', 7000, 7000, 0.03, 0.3, 0.07]],
  tinta: [['tri', 600, 180, 0.14, 0.28], ['ruido', 1500, 600, 0.08, 0.12]],
  carrega: [['serra', 120, 900, 0.7, 0.13]],
  matricial: [['quad', 1100, 1000, 0.045, 0.16], ['ruido', 6000, 5000, 0.035, 0.14]],
  acorda: [['quad', 220, 440, 0.15, 0.17], ['quad', 440, 880, 0.2, 0.17, 0.15]],
  papel: [['ruido', 7000, 2500, 0.1, 0.2]],
  email: [['tri', 1200, 1600, 0.08, 0.25], ['tri', 1600, 2100, 0.1, 0.25, 0.08]],
  planilha: [['quad', 520, 520, 0.05, 0.12], ['quad', 520, 520, 0.05, 0.12, 0.07], ['quad', 780, 780, 0.09, 0.12, 0.14]],
  arremesso: [['ruido', 800, 3500, 0.18, 0.24]],
  prensa: [['tri', 110, 35, 0.28, 0.6], ['ruido', 1100, 200, 0.18, 0.35]],
  choque: [['serra', 130, 90, 0.22, 0.15], ['ruido', 10000, 6000, 0.2, 0.13]],
  rugido: [['serra', 110, 50, 0.6, 0.3], ['ruido', 700, 200, 0.55, 0.28]],
  furia: [['serra', 70, 300, 0.5, 0.28], ['quad', 140, 600, 0.5, 0.14]],
  codigo: [['quad', 1000, 1000, 0.05, 0.13], ['quad', 750, 750, 0.09, 0.13, 0.07]],
  erro: [['quad', 200, 200, 0.12, 0.22], ['quad', 150, 150, 0.24, 0.22, 0.14]],
  alerta: [['quad', 440, 440, 0.18, 0.2], ['quad', 330, 330, 0.18, 0.2, 0.22], ['quad', 440, 440, 0.18, 0.2, 0.44], ['quad', 330, 330, 0.3, 0.2, 0.66]],
  chefe: [['ruido', 3500, 80, 1, 0.5], ['tri', 90, 28, 0.9, 0.5], ['quad', 500, 40, 0.7, 0.16]],
  checkpoint: [['tri', 523, 523, 0.1, 0.3], ['tri', 784, 784, 0.2, 0.3, 0.1]],
  senha: [['tri', 988, 988, 0.22, 0.32], ['tri', 784, 784, 0.4, 0.32, 0.24]],
  liberado: [['quad', 523, 523, 0.08, 0.15], ['quad', 659, 659, 0.08, 0.15, 0.08], ['quad', 784, 784, 0.08, 0.15, 0.16], ['quad', 1047, 1047, 0.2, 0.15, 0.24]],
  radio: [['ruido', 6000, 6000, 0.05, 0.12], ['quad', 1400, 1400, 0.04, 0.08, 0.05]],
  tique: [['quad', 1500, 1500, 0.03, 0.18]],
  letra: [['quad', 520, 500, 0.02, 0.06]],
  menu: [['quad', 440, 520, 0.05, 0.13]],
  ok: [['quad', 520, 520, 0.05, 0.15], ['quad', 780, 780, 0.09, 0.15, 0.05]],
  konami: [['quad', 523, 523, 0.07, 0.16], ['quad', 659, 659, 0.07, 0.16, 0.07], ['quad', 784, 784, 0.07, 0.16, 0.14], ['quad', 1047, 1047, 0.07, 0.16, 0.21], ['quad', 1319, 1319, 0.07, 0.16, 0.28], ['quad', 1568, 1568, 0.4, 0.18, 0.35], ['tri', 392, 392, 0.4, 0.3, 0.35]],
};
export function renderSfx(layers: Layer[]): Float32Array {
  const len = Math.max(...layers.map(l => l[3] + (l[5] ?? 0)));
  const out = new Float32Array(Math.ceil(len * RATE) + 1);
  for (const [w, f0, f1, d, v, at = 0] of layers) tone(out, at, d, f0, f1, v, w, 0.5, 2.5);
  // Camadas somadas podem passar de 1 e estalar no alto-falante.
  return out.map(v => Math.max(-1, Math.min(1, v)));
}

/**
 * Música em texto. Um caractere por semicolcheia, 16 por compasso.
 * Melodia/baixo: 1-7 são graus da escala, a-g os mesmos uma oitava acima, '.' sustenta, '_' silencia.
 * No baixo os graus contam a partir do acorde. Bateria: k bumbo, s caixa, h chimbal.
 */
export interface Song { bpm: number; root: number; scale: 'menor' | 'maior' | 'frigio'; chords: string; bass: string; lead: string[]; drums: string; arp?: boolean; duty?: number }
const SCALES = { menor: [0, 2, 3, 5, 7, 8, 10], maior: [0, 2, 4, 5, 7, 9, 11], frigio: [0, 1, 3, 5, 7, 8, 10] };

export function renderSong(s: Song): Float32Array {
  const st = 60 / s.bpm / 4, bars = Math.max(s.lead.length, s.chords.length);
  const out = new Float32Array(Math.floor(bars * 16 * st * RATE));
  const sc = SCALES[s.scale];
  const hz = (deg: number, oct: number): number => 440 * 2 ** ((s.root - 69 + sc[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + oct)) / 12);
  const degree = (c: string): number => (c >= '1' && c <= '7' ? Number(c) - 1 : c >= 'a' && c <= 'g' ? c.charCodeAt(0) - 97 + 7 : -1);
  const line = (txt: string, cb: (deg: number, at: number, dur: number) => void): void => {
    for (let i = 0; i < txt.length; i++) {
      const d = degree(txt[i]);
      if (d < 0) continue;
      let n = 1;
      while (txt[i + n] === '.') n++;
      cb(d, i * st, n * st);
    }
  };
  line(s.lead.join(''), (d, at, dur) => tone(out, at, dur * 0.95, hz(d, 1), hz(d, 1), 0.13, 'quad', s.duty ?? 0.25, 1.4));
  for (let b = 0; b < bars; b++) {
    const chord = Number(s.chords[b % s.chords.length]) - 1, t0 = b * 16 * st;
    line(s.bass, (d, at, dur) => tone(out, t0 + at, dur * 0.9, hz(chord + d, -1), hz(chord + d, -1), 0.26, 'tri', 0.5, 1));
    if (s.arp) for (let i = 0; i < 16; i++) { const f = hz(chord + [0, 2, 4, 7][i % 4], 0); tone(out, t0 + i * st, st * 0.8, f, f, 0.045, 'quad', 0.125, 2); }
    for (let i = 0; i < 16; i++) {
      const c = s.drums[i % s.drums.length], at = t0 + i * st;
      if (c === 'k') tone(out, at, 0.12, 150, 40, 0.42, 'tri', 0.5, 2);
      else if (c === 's') tone(out, at, 0.12, 6000, 2500, 0.17, 'ruido', 0.5, 4);
      else if (c === 'h') tone(out, at, 0.03, 12000, 12000, 0.07, 'ruido', 0.5, 3);
    }
  }
  return out;
}
