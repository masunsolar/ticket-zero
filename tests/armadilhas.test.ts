import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS } from '../src/data/levels';
import { TILE } from '../src/sim/const';
import { MINIS } from '../src/sim/enemies/mini';
import { compile, type LevelData } from '../src/sim/level';
import { T } from '../src/sim/physics';
import type { TrapSpec } from '../src/sim/traps';
import { noInput, type Input } from '../src/sim/types';
import { World } from '../src/sim/world';
import { plan } from './bot';

const TRAPS = ['garra', 'bobina', 'desmorona', 'torreta', 'gaveta', 'braco', 'porta', 'queda', 'goteira', 'shock', 'press', 'raia', 'viga', 'rolo', 'cascata', 'serra', 'branca', 'timeout'];
const FASES = LEVELS.filter(d => d.sections.length > 3); // as arenas finais são só o chefe
const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });
/** Sala vazia com uma armadilha só. O jogador começa ao lado dela. */
function sala(...props: TrapSpec[]): World {
  const d: LevelData = { ...LEVELS[0], start: [3, 14], sections: [{ size: 40, tiles: [['#', 0, 14, 40, 3]], props }, { ...LEVELS[0].sections.at(-1)! }] };
  return new World(compile(d), newRun(DIFFICULTIES[1]), {});
}

describe('receita de cada fase', () => {
  it.each(FASES.map(d => [d.name, d] as const))('%s: 3 armadilhas diferentes, um mini-chefe e um segredo', (_n, d) => {
    const props = d.sections.flatMap(s => s.props ?? []);
    expect(new Set(props.map(p => p.t).filter(t => TRAPS.includes(t))).size).toBeGreaterThanOrEqual(3);
    expect(d.sections.flatMap(s => s.arena?.flat() ?? []).filter(f => f[0] in MINIS)).toHaveLength(1);
    expect(props.filter(p => p.t === 'segredo')).toHaveLength(1);
  });
  it.each(FASES.map(d => [d.name, d] as const))('%s: dá para chegar no segredo, e ele fica atrás de uma parede falsa', (_n, d) => {
    const w = new World(compile(d), newRun(DIFFICULTIES[1]), { god: true }), p = w.players[0];
    // Compilar cada seção com um único segredo: procura a posição pelo prop, já em coordenadas da fase.
    const s = w.level.props.find(q => q.t === 'segredo')!, to = { x: s.x * TILE + 8, y: s.y * TILE + 12 };
    const from = d.dir === 'up' ? { x: 14 * TILE, y: to.y + 60 } : { x: to.x - 8 * TILE, y: to.y };
    p.x = from.x; p.y = from.y; w.cam.x = Math.max(0, p.x - 200); w.cam.y = d.dir === 'up' ? p.y - 150 : 0;
    const at = w.safeSpot(p);
    p.place(at.x, at.y); p.grounded = true;
    const path = plan(w, p, 0, { to });
    expect(path, `de ${at.x / 16},${at.y / 16} até ${s.x},${s.y}`).not.toBeNull();
    const fake = w.grid.cells.filter(t => t === T.FAKE).length;
    expect(fake).toBeGreaterThan(0);
    for (const m of path!) w.step([m]);
    for (let k = 0; k < 20 && !w.run.secrets.length; k++) w.step([noInput()]);
    expect(w.run.secrets).toEqual([d.name]);
  });
});

describe('justiça das armadilhas', () => {
  const casos: [TrapSpec, number][] = [
    [{ t: 'garra', x: 10, y: 14 }, 10.5], [{ t: 'gaveta', x: 14, y: 12.4, dir: -1, len: 5, period: 170 }, 11],
    [{ t: 'queda', x: 10, y: 2, len: 12, skin: 'forro' }, 11], [{ t: 'braco', x: 10, y: 3, len: 10, period: 260 }, 10.5],
    [{ t: 'torreta', x: 16, y: 12.5, dir: -1, period: 220 }, 10], [{ t: 'goteira', x: 10, y: 1, period: 170 }, 10.5], [{ t: 'branca', x: 10, y: 14, w: 3, h: 3, period: 200 }, 11.5],
  ];
  it.each(casos)('$t avisa com som pelo menos 38 passos antes de acertar', (spec, col) => {
    const w = sala(spec), p = w.players[0];
    for (const e of w.enemies.items) e.active = false;
    p.place(col * TILE, 14 * TILE);
    w.tick = 'period' in spec ? spec.period - 2 : 0; // começa logo antes do aviso
    let warn = -1, hit = -1;
    for (let k = 0; k < 700 && hit < 0; k++) {
      p.invuln = 0;
      w.step([noInput()]);
      if (w.sounds.includes('aviso')) warn = k;
      w.sounds.length = 0;
      if (p.dead || p.snare > 0) hit = k;
    }
    expect(warn).toBeGreaterThanOrEqual(0);
    expect(hit - warn).toBeGreaterThanOrEqual(38);
  });
  it('quem deita escapa da gaveta e da torreta; pular solta do cabo mais rápido', () => {
    for (const spec of [casos[1][0], casos[4][0]]) {
      const w = sala(spec), p = w.players[0];
      p.place(11 * TILE, 14 * TILE);
      for (let k = 0; k < 500; k++) { for (const e of w.enemies.items) e.active = false; p.invuln = 0; w.step([press({ y: 1 })]); }
      expect(p.alive, spec.t).toBe(true);
    }
    const solta = (pula: boolean): number => {
      const w = sala(), p = w.players[0];
      w.snare(p);
      let k = 0;
      while (p.snare > 0) w.step([press({ jumpPressed: pula && k++ % 6 === 0 })]), pula || k++;
      return k;
    };
    expect(solta(true)).toBeLessThan(solta(false) / 2);
  });
  it('piso que racha: segura um tempo, cai e volta', () => {
    const w = sala({ t: 'desmorona', x: 10, y: 11, w: 3 }), p = w.players[0];
    p.place(11.5 * TILE, 11 * TILE - 1);
    let firme = 0;
    while (p.y < 11 * TILE + 2 && firme < 200) { w.step([noInput()]); firme++; }
    expect(firme).toBeGreaterThan(38);
    expect(firme).toBeLessThan(70);
    for (let k = 0; k < 220; k++) w.step([noInput()]);
    p.place(11.5 * TILE, 11 * TILE - 1);
    for (let k = 0; k < 10; k++) w.step([noInput()]);
    expect(p.y).toBe(11 * TILE);
  });
  it('a porta não cospe cliente em cima do jogador', () => {
    const w = sala({ t: 'porta', x: 10, y: 14, period: 200 }), p = w.players[0];
    for (let k = 0; k < 500; k++) { p.place(10 * TILE, 14 * TILE); w.step([noInput()]); expect(w.enemies.count()).toBe(0); }
  });
});

// Percorre a fase inteira sem levar NENHUM golpe de armadilha: prova que sempre existe saída.
describe('há caminho sem dano por todas as armadilhas', () => {
  it.each(FASES.filter(d => d.dir !== 'frente').map(d => [d.name, d] as const))('%s', (n, d) => {
    const w = new World(compile(d), newRun(DIFFICULTIES[1]), {}), p = w.players[0];
    let steps = 0, rest = null as Input[] | null;
    const onde = (): string => `${n} x=${(p.x / 16).toFixed(1)} y=${(p.y / 16).toFixed(1)}`;
    const clear = (): void => { for (const e of w.enemies.items) if (e.active) { if (e.arena) w.killEnemy(e); else e.active = false; } w.foeShots.clear(); };
    while (w.state === 'play' && steps < 60 * 400) {
      const q: Input[] | null = p.grounded && !w.arena ? plan(w, p, w.vertical ? 60 : 130, { safe: true }) ?? rest : [noInput()];
      rest = null;
      expect(q, `sem saída: ${onde()}`).not.toBeNull();
      for (const [k, m] of q!.entries()) { clear(); w.step([m]); w.sounds.length = 0; steps++; expect(p.alive && p.snare === 0, `atingido: ${onde()}`).toBe(true); if (w.arena) break;
        // Só meio plano por vez: a outra metade garante que o ponto de parada tem continuação segura.
        if (k > q!.length / 2 && k % 8 === 7 && p.grounded && !p.slide) { rest = q!.slice(k + 1); break; } }
    }
    expect(w.state, onde()).toBe('boss');
  });
});
