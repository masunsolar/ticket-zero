import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { BUFF_WARN, ENERGY, HANGOVER } from '../src/sim/energy';
import { compile } from '../src/sim/level';
import { T } from '../src/sim/physics';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';

const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });
const world = (n = 0, o = {}): World => { const w = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[1]), o); run(w, 5); return w; };
function run(w: World, n: number, i: Input = noInput()): void { for (let k = 0; k < n; k++) w.step([i]); }
/** Quanto o Téo anda em 60 passos, no chão plano do começo da fase 1. */
const dist = (f: (w: World) => void): number => { const w = world(); f(w); run(w, 20, press({ x: 1 })); const x = w.players[0].x; run(w, 40, press({ x: 1 })); return w.players[0].x - x; };
const shots = (f: (w: World) => void): number => { const w = world(); f(w); run(w, 120, press({ fire: true })); return w.run.stats.shots; };

describe('energéticos', () => {
  it('Monstrão é muito mais forte que o café, e o café que nada', () => {
    const n = dist(() => {}), c = dist(w => w.pickup(w.players[0], 'C')), m = dist(w => w.pickup(w.players[0], 'E'));
    expect(c).toBeGreaterThan(n * 1.1); expect(m).toBeGreaterThan(c * 1.3);
    const sn = shots(() => {}), sc = shots(w => w.pickup(w.players[0], 'C')), sm = shots(w => w.pickup(w.players[0], 'E'));
    expect(sc).toBeGreaterThan(sn); expect(sm).toBeGreaterThan(sc * 1.2);
  });
  it.each([['C', 'cafe'], ['E', 'monstro'], ['A', 'asas']] as const)('%s dura o tempo certo e acaba sozinho', (item, id) => {
    const w = world(); w.pickup(w.players[0], item);
    run(w, ENERGY[id].steps - 1); expect(w.players[0].buff).toBe(id);
    run(w, 1); expect(w.players[0].buff).toBeNull();
  });
  it('não acumulam: o novo substitui o atual', () => {
    const w = world(), p = w.players[0];
    w.pickup(p, 'E'); run(w, 100); w.pickup(p, 'C');
    expect([p.buff, p.buffT, p.hang]).toEqual(['cafe', ENERGY.cafe.steps, 0]);
  });
  it('Monstrão derruba inimigo comum de encostar; avisa e termina em ressaca lenta', () => {
    const w = world(), p = w.players[0]; p.invuln = 0;
    w.pickup(p, 'E');
    w.spawn('urgente', p.x, p.y); w.spawn('offline', p.x + 4, p.y); run(w, 1);
    expect([w.enemies.count(), p.alive]).toEqual([0, true]);
    run(w, ENERGY.monstro.steps - BUFF_WARN - 1);
    expect(w.floats.items.some(f => f.active && f.text.includes('RESSACA'))).toBe(true);
    run(w, BUFF_WARN); expect(p.hang).toBe(HANGOVER.steps);
    run(w, 30, press({ x: 1 })); expect(p.vx).toBeLessThan(1.3);
    run(w, HANGOVER.steps); run(w, 30, press({ x: 1 })); expect(p.vx).toBeCloseTo(1.75);
  });
  it.each(['C', 'E', 'A'] as const)('morrer com %s ativo limpa tudo', item => {
    const w = world(), p = w.players[0]; w.pickup(p, item); run(w, 30, press({ y: -1 }));
    p.kill(w); expect([p.buff, p.buffT, p.hang, p.airborne]).toEqual([null, 0, 0, false]);
    run(w, 120); expect(p.alive && p.grounded).toBe(true);
  });
  it('fase nova começa sem efeito, mesmo com a mesma partida', () => {
    const w = world(); w.pickup(w.players[0], 'A');
    expect(new World(compile(LEVELS[1]), w.run).players[0].buff).toBeNull();
  });
});

describe('asas', () => {
  it('voa nas 8 direções e atira nelas', () => {
    for (const [x, y, aim] of [[1, 0, 'f'], [0, -1, 'u'], [1, -1, 'du'], [-1, -1, 'du'], [0, 1, 'd'], [1, 1, 'dd']] as const) {
      const w = world(), p = w.players[0]; w.pickup(p, 'A'); run(w, 25, press({ y: -1 })); run(w, 10); p.x = 200;
      const a = { x: p.x, y: p.y }; run(w, 10, press({ x, y, fire: true }));
      expect([Math.sign(Math.round(p.x - a.x)), Math.sign(Math.round((p.y - a.y) / 4)), p.aim]).toEqual([x, y, aim]);
    }
  });
  it('não sai da tela nem atravessa parede', () => {
    for (let n = 0; n < LEVELS.length; n++) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const w = world(n, { god: true }), p = w.players[0]; w.pickup(p, 'A');
      for (let k = 0; k < 500; k++) {
        w.step([press({ x, y })]);
        const c = w.cam;
        expect(p.x >= c.x + 7 && p.x <= c.x + 473 && p.y - p.h >= c.y - 1 && p.y <= c.y + 270, `fase ${n + 1} passo ${k}`).toBe(true);
        expect(w.grid.atPx(p.x, p.y - 13) === T.SOLID).toBe(false);
      }
    }
  });
  it('ao acabar plana devagar; em cima de um poço é levado ao chão, sem perder vida', () => {
    let pits = 0;
    LEVELS.forEach((d, n) => {
      const lv = compile(d);
      if (d.dir === 'up') return;
      for (let c = 4; c < lv.boss.x / 16; c += 3) {
        if (Array.from({ length: lv.grid.rows }, (_, r) => lv.grid.at(c, r)).some(t => t !== T.EMPTY)) continue;
        pits++;
        const w = new World(lv, newRun(DIFFICULTIES[1]), {}), p = w.players[0];
        w.pickup(p, 'A'); p.place(c * 16 + 8, 150); w.cam.x = Math.max(0, p.x - 240);
        for (const e of w.enemies.items) e.active = false;
        p.buffT = 1;
        let fast = 0;
        for (let k = 0; k < 400 && (k === 0 || p.airborne); k++) { p.invuln = 5; w.step([noInput()]); if (p.airborne) fast = Math.max(fast, p.vy); }
        expect([p.s.lives, p.alive, p.airborne], `fase ${n + 1} coluna ${c}`).toEqual([3, true, false]);
        expect(fast).toBeLessThan(1);
      }
    });
    expect(pits).toBeGreaterThan(10);
  });
  it('voando, checkpoints continuam valendo e o chefe não é pulado', () => {
    LEVELS.forEach((d, n) => {
      const lv = compile(d), w = new World(lv, newRun(DIFFICULTIES[1]), { god: true }), p = w.players[0];
      w.pickup(p, 'A');
      const up = d.dir === 'up';
      let blocked = 0, far = 0, since = 0;
      for (let k = 0; k < 60 * 400 && w.state === 'play'; k++) {
        p.buffT = 500;
        if (w.arena) for (const e of w.enemies.items) if (e.active && e.arena) w.killEnemy(e);
        // Parede na frente: procura o vão, uma vez embaixo e outra em cima.
        if (p.wall) blocked = 60;
        if (p.x > far) { far = p.x; since = k; } // recanto sem saída: dá ré por baixo
        const ty = blocked-- > 0 ? (k % 480 < 240 ? 230 : 40) : 90 + 90 * Math.sin(k / 40);
        w.step([up ? press({ y: -1, x: Math.sin(k / 50) > 0 ? 1 : -1 }) : press(k - since > 300 && k % 300 < 60 ? { x: -1, y: 1 } : { x: 1, y: p.y > ty + w.cam.y ? -1 : 1 })]);
      }
      expect([w.state, w.checkpoint], `fase ${n + 1} x=${p.x / 16} y=${p.y / 16}`).toEqual(['boss', lv.checkpoints.length - 1]);
    });
  });
});
