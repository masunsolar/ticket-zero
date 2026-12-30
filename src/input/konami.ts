// F = tiro. A tecla A também é o ← do WASD. No toque, atirar já chega como B.
const CODE = ['U', 'U', 'D', 'D', 'LA', 'R', 'LA', 'R', 'BF', 'ABF'];

/** Reconhece ↑ ↑ ↓ ↓ ← → ← → e, no final, B A ou dois tiros, uma tecla por vez. */
export class Konami {
  at = 0;
  /** Devolve true quando a sequência se completa. */
  feed(k: string): boolean {
    if (CODE[this.at].includes(k)) this.at++;
    // "↑ ↑ ↑" ainda vale como as duas primeiras setas.
    else this.at = k === 'U' ? (this.at === 2 ? 2 : 1) : 0;
    if (this.at < CODE.length) return false;
    this.at = 0;
    return true;
  }
}
