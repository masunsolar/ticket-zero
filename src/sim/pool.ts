/**
 * Conjunto de objetos criados uma única vez e reaproveitados.
 * Evita lixo de memória por frame, que é o que causa engasgos do garbage collector.
 * Se lotar, recicla o próximo da fila em vez de alocar.
 */
export class Pool<T extends { active: boolean }> {
  readonly items: T[];
  private cursor = 0;

  constructor(size: number, make: () => T) {
    this.items = Array.from({ length: size }, make);
  }

  get(): T {
    const n = this.items.length;
    let at = this.cursor;
    for (let i = 0; i < n; i++) {
      const k = (this.cursor + i) % n;
      if (!this.items[k].active) { at = k; break; }
    }
    this.cursor = (at + 1) % n;
    this.items[at].active = true;
    return this.items[at];
  }

  clear(): void {
    for (const it of this.items) it.active = false;
  }

  count(): number {
    let c = 0;
    for (const it of this.items) if (it.active) c++;
    return c;
  }
}
