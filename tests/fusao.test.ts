import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { compile } from '../src/sim/level';
import { isSolid } from '../src/sim/physics';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';
import { luta } from './lutas';

const N = LEVELS.length - 1;
const run = (w: World, n: number, o: Partial<Input> = {}): void => { for (let k = 0; k < n; k++) { w.step([{ ...noInput(), ...o }]); w.sounds.length = 0; } };
const floor = (w: World): boolean => isSolid(w.grid.atPx(w.boss!.bx + 200, w.boss!.floor + 2));

describe('Chamado Supremo: transições', () => {
  it('Colosso, Tempestade e Ticket Infinito em sequência, e só então a vitória em câmera lenta', () => {
    const w = luta(N), b = w.boss!, p = w.players[0];
    w.god = true;
    expect([b.form, w.sky, floor(w)]).toEqual([1, false, true]);
    b.hp = 0; run(w, 60);
    expect([w.state, b.form, w.sky]).toEqual(['boss', 2, true]); // as asas vêm antes de o chão cair
    expect(p.buff).toBe('asas');
    run(w, 130);
    expect(floor(w)).toBe(false);
    run(w, 700);
    expect(p.buff).toBe('asas'); // na luta aérea as asas não acabam
    w.foeShots.clear(); b.go('espera'); b.hp = 0; run(w, 200);
    expect([w.state, b.form, w.sky, floor(w)]).toEqual(['boss', 3, false, true]);
    run(w, 120);
    expect([p.buff, p.airborne]).toEqual([null, false]);
    b.hp = 0; run(w, 16);
    expect(w.state).toBe('clear');
    expect(w.slowT).toBeGreaterThan(0);
    run(w, 100);
    expect(w.slowT).toBe(0);
  });
  it.each([1, 2, 3])('tentar de novo começa direto na forma %i, sem a transformação', form => {
    const w = new World(compile(LEVELS[N]), newRun(DIFFICULTIES[1]), { checkpoint: bossDoor(N), retry: true, form });
    let k = 0;
    while (!(w.state === 'boss' && w.bossIntro === 0) && k < 200) { run(w, 1); k++; }
    expect(k).toBeLessThan(60);
    expect(w.boss!.form).toBe(form);
    expect(w.boss!.state).toBe('espera');
    expect(w.boss!.progress).toBeCloseTo((form - 1) / 3);
    expect(floor(w)).toBe(form !== 2);
  });
  it('só o monitor aceso leva dano, e os três se revezam', () => {
    const w = luta(N), b = w.boss!, lit = new Set<number>();
    w.god = true;
    for (let k = 0; k < 600; k++) { run(w, 1); const on = b.boxes.map((h, i) => (h.on && h.weak ? i : -1)).filter(i => i >= 0); expect(on.length).toBe(1); lit.add(on[0]); }
    expect(lit.size).toBe(3);
  });
  it.each([1, 2, 3])('morrer na forma %i não deixa nada preso', form => {
    const w = luta(N, form), p = w.players[0];
    run(w, 120);
    p.invuln = 0; p.kill(w);
    run(w, 100);
    expect(p.alive).toBe(true);
    expect(p.buff).toBe(form === 2 ? 'asas' : null);
    expect([p.slide, p.snare, p.glide, w.bugs.kind]).toEqual([0, 0, false, null]);
    expect(w.boss!.form).toBe(form);
    // Nova tentativa: mundo novo, sem golpe nem projétil da anterior.
    const n = new World(compile(LEVELS[N]), w.run, { checkpoint: bossDoor(N), retry: true });
    expect([n.sky, n.slowT, n.foeShots.count(), n.players[0].buff]).toEqual([false, 0, 0, null]);
  });
  it('energético na luta aérea não tira as asas; o café ainda protege', () => {
    const w = luta(N, 2), p = w.players[0];
    w.pickup(p, 'E'); expect(p.buff).toBe('asas');
    w.pickup(p, 'C'); expect([p.buff, p.s.cafe]).toEqual(['asas', true]);
  });
});
