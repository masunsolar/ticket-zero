const CODE = 'UUDDLRLRBA';

/** Reconhece ↑ ↑ ↓ ↓ ← → ← → B A, uma tecla por vez. */
export class Konami {
  at = 0;
  /** Devolve true quando a sequência se completa. */
  feed(k: string): boolean {
    if (k === CODE[this.at]) this.at++;
    // "↑ ↑ ↑" ainda vale como as duas primeiras setas.
    else this.at = k === 'U' ? (this.at === 2 ? 2 : 1) : 0;
    if (this.at < CODE.length) return false;
    this.at = 0;
    return true;
  }
}
