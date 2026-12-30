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
    const passa = (): void => { b.hp = b.end; run(w, 1); w.hitstop = 0; };
    expect([b.form, w.sky, floor(w)]).toEqual([1, false, true]);
    passa(); run(w, 140);
    expect([b.stage, b.form, b.morph]).toEqual([2, 1, 0]); // ainda o Colosso, sem as plataformas
    passa(); run(w, 40);
    expect([w.state, b.form, w.sky]).toEqual(['boss', 2, true]); // as asas vêm antes de o chão cair
    expect(p.buff).toBe('asas');
    run(w, 130);
    expect(floor(w)).toBe(false);
    run(w, 700);
    expect(p.buff).toBe('asas'); // na luta aérea as asas não acabam
    passa(); run(w, 200);
    expect([w.state, b.form, w.sky, floor(w)]).toEqual(['boss', 3, false, true]);
    run(w, 120);
    expect([p.buff, p.airborne]).toEqual([null, false]);
    passa(); run(w, 140);
    expect([b.stage, b.form, b.morph]).toEqual([5, 3, 0]);
    b.hp = 0; run(w, 16);
    expect(w.state).toBe('clear');
    expect(w.slowT).toBeGreaterThan(0);
    run(w, 100);
    expect(w.slowT).toBe(0);
  });
  it.each([[1, 1], [2, 1], [3, 2], [4, 3], [5, 3]])('tentar de novo começa direto na fase %i (forma %i), sem a transformação', (fase, form) => {
    const w = new World(compile(LEVELS[N]), newRun(DIFFICULTIES[1]), { checkpoint: bossDoor(N), retry: true, form: fase });
    let k = 0;
    while (!(w.state === 'boss' && w.bossIntro === 0) && k < 200) { run(w, 1); k++; }
    expect(k).toBeLessThan(60);
    expect(w.boss!.form).toBe(form);
    expect(w.boss!.state).toBe('espera');
    expect(w.boss!.progress).toBeCloseTo((fase - 1) / 5);
    expect(floor(w)).toBe(form !== 2);
  });
  it('só o monitor aceso leva dano, e os três se revezam', () => {
    const w = luta(N), b = w.boss!, lit = new Set<number>();
    w.god = true;
    for (let k = 0; k < 600; k++) { run(w, 1); const on = b.boxes.map((h, i) => (h.on && h.weak ? i : -1)).filter(i => i >= 0); expect(on.length).toBe(1); lit.add(on[0]); }
    expect(lit.size).toBe(3);
  });
  it.each([[1, 1], [2, 1], [3, 2], [4, 3], [5, 3]])('morrer na fase %i (forma %i) não deixa nada preso', (fase, form) => {
    const w = luta(N, fase), p = w.players[0];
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
    const w = luta(N, 3), p = w.players[0];
    w.pickup(p, 'E'); expect(p.buff).toBe('asas');
    w.pickup(p, 'C'); expect([p.buff, p.s.cafe]).toEqual(['asas', true]);
  });
});
