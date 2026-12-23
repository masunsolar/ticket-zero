/** Gerador com semente: a mesma partida pode ser repetida em teste. */
export class Rng {
  constructor(private s = 1) {}
  next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number { return a + this.next() * (b - a); }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]; }
}
