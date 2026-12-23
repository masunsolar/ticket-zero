import { save } from '../save';
import { SONGS, type SongId } from './songs';
import { RATE, renderSfx, renderSong, SFX } from './synth';

/**
 * Toca efeitos e músicas já sintetizados em memória. Renderizar uma vez e repetir o buffer
 * custa quase nada por frame e mantém o ritmo exato, mesmo se o jogo engasgar.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private music!: GainNode;
  private fx!: GainNode;
  private readonly buffers = new Map<string, AudioBuffer>();
  private current: { id: SongId; src: AudioBufferSourceNode } | null = null;
  private speed = 1;
  private wanted: SongId | null = null;
  private readonly lastAt = new Map<string, number>();

  constructor() {
    // Navegadores só liberam som depois de um gesto do usuário.
    const wake = (): void => {
      this.start();
      if (this.ctx?.state === 'running') for (const e of ['keydown', 'pointerup'] as const) window.removeEventListener(e, wake);
    };
    for (const e of ['keydown', 'pointerup'] as const) window.addEventListener(e, wake);
  }

  private start(): void {
    if (!this.ctx) {
      try { this.ctx = new AudioContext(); } catch { return; } // sem placa de som: jogo mudo, mas jogável
      const out = this.ctx.createDynamicsCompressor();
      out.connect(this.ctx.destination);
      this.music = this.ctx.createGain(); this.music.connect(out);
      this.fx = this.ctx.createGain(); this.fx.connect(out);
      this.volumes();
    }
    void this.ctx.resume().then(() => { if (this.wanted) this.play(this.wanted); });
  }
  volumes(): void {
    if (!this.ctx) return;
    this.music.gain.value = (save.music / 10) ** 2 * 1.1;
    this.fx.gain.value = (save.sfx / 10) ** 2 * 1.2;
  }
  private buffer(key: string, make: () => Float32Array): AudioBuffer {
    let b = this.buffers.get(key);
    if (!b) {
      const data = make();
      b = this.ctx!.createBuffer(1, data.length, RATE);
      b.getChannelData(0).set(data);
      this.buffers.set(key, b);
    }
    return b;
  }
  /** Sintetiza antes da hora para não pesar no meio da ação. */
  warm(...songs: SongId[]): void {
    if (!this.ctx) return;
    for (const [k, l] of Object.entries(SFX)) this.buffer(k, () => renderSfx(l));
    for (const id of songs) this.buffer(`m_${id}`, () => renderSong(SONGS[id]));
  }
  sfx(name: string): void {
    const c = this.ctx;
    if (!c || c.state !== 'running' || !save.sfx || !SFX[name]) return;
    // Vários iguais no mesmo instante só somam volume; um basta.
    if (c.currentTime - (this.lastAt.get(name) ?? -1) < 0.035) return;
    this.lastAt.set(name, c.currentTime);
    const s = c.createBufferSource();
    s.buffer = this.buffer(name, () => renderSfx(SFX[name]));
    s.connect(this.fx);
    s.start();
  }
  play(id: SongId | null): void {
    this.wanted = id;
    const c = this.ctx;
    if (!c || c.state !== 'running' || this.current?.id === id) return;
    this.current?.src.stop();
    this.current?.src.disconnect();
    this.current = null;
    if (!id) return;
    const src = c.createBufferSource();
    src.buffer = this.buffer(`m_${id}`, () => renderSong(SONGS[id]));
    src.loop = id !== 'fim';
    src.playbackRate.value = this.speed;
    src.connect(this.music);
    src.start();
    this.current = { id, src };
  }
  /** Velocidade da música: acelera com o Monstrão, arrasta quando a tela "trava". */
  tempo(r: number): void {
    if (r === this.speed) return;
    this.speed = r;
    if (this.current) this.current.src.playbackRate.value = r;
  }
  duck(on: boolean): void { if (this.ctx) this.music.gain.value = (save.music / 10) ** 2 * (on ? 0.35 : 1.1); }
}
export const audio = new AudioEngine();
