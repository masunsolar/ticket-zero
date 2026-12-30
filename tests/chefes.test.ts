import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { bossDoor, LEVELS } from '../src/data/levels';
import { ENERGY } from '../src/sim/energy';
import { compile } from '../src/sim/level';
import { noInput, type Input } from '../src/sim/types';
import { PLAYER_SHOTS, WEAPONS } from '../src/sim/weapons';
import { World } from '../src/sim/world';
import { luta } from './lutas';
import { ARMAS } from './medida';

const run = (w: World, n: number, o: Partial<Input> = {}): void => { for (let k = 0; k < n; k++) { w.step([{ ...noInput(), ...o }]); w.sounds.length = 0; } };

describe('dano em chefes', () => {
  /** Chefe parado, com uma caixa fraca larga, e um único disparo à queima-roupa. */
  function disparo(arma: (typeof ARMAS)[number], caixas: number): number {
    const w = luta(0), b = w.boss!;
    w.god = true; b.maxHp = b.hp = 1e5;
    (b as unknown as { update(): void }).update = () => { /* parado */ };
    b.boxes[0].w = 40;
    for (let i = 1; i < caixas; i++) b.boxes.push({ ...b.boxes[0] });
    WEAPONS[arma].fire(w, 0, { x: b.x - 45, y: b.y - 25, dx: 1, dy: 0 });
    run(w, 60);
    return 1e5 - b.hp;
  }
  it.each(ARMAS)('%s: um tiro fere o chefe uma vez só, mesmo atravessando ou explodindo em alvos sobrepostos', arma => {
    const teto = { G: PLAYER_SHOTS.grampo.boss, M: PLAYER_SHOTS.tecla.boss, S: 5 * PLAYER_SHOTS.ar.boss, L: PLAYER_SHOTS.laser.boss, F: PLAYER_SHOTS.format.boss }[arma];
    expect(disparo(arma, 1)).toBeCloseTo(teto);
    expect(disparo(arma, 3)).toBeCloseTo(teto);
    expect(teto).toBeLessThanOrEqual(3.3);
  });
  it('acertando tudo, nenhuma arma ou energético passa muito do grampeador', () => {
    const base = PLAYER_SHOTS.grampo.boss / WEAPONS.G.rate;
    const dano = { G: PLAYER_SHOTS.grampo.boss, M: PLAYER_SHOTS.tecla.boss, S: 5 * PLAYER_SHOTS.ar.boss, L: PLAYER_SHOTS.laser.boss, F: PLAYER_SHOTS.format.boss };
    for (const a of ARMAS) for (const e of [null, ...Object.values(ENERGY)]) {
      const dps = (dano[a] * (e?.boss ?? 1)) / Math.ceil(WEAPONS[a].rate * (e?.rate ?? 1));
      expect(dps / base, `${a} ${e?.hud ?? ''}`).toBeLessThan(1.25);
      expect(dps / base, `${a} ${e?.hud ?? ''}`).toBeGreaterThan(0.85);
    }
  });
  it('o especial não recarrega a si mesmo', () => {
    const w = luta(0), b = w.boss!, p = w.players[0];
    w.god = true; b.maxHp = b.hp = 1e5;
    (b as unknown as { update(): void }).update = () => { /* parado */ };
    p.place(b.x - 25, b.floor); p.s.charge = 100;
    run(w, 1, { specialPressed: true }); run(w, 60);
    expect(1e5 - b.hp).toBeGreaterThan(10);
    expect(1e5 - b.hp).toBeLessThan(25);
    expect(p.s.charge).toBe(0);
  });
});

describe.each(LEVELS.map((l, n) => [n, l.name] as const))('fases do chefe %i (%s)', n => {
  it('o dano que sobra se perde, a tela fica limpa e nada fere ninguém na transformação', () => {
    const w = luta(n), b = w.boss!, p = w.players[0];
    for (let s = 1; s < b.stages; s++) {
      const fim = b.end;
      p.s.lives = 9; p.invuln = 0;
      w.foeShot('papel', p.x, p.y - 12, 0, 0);
      b.hp = fim - b.maxHp; // muito além do fim da fase
      run(w, 1);
      expect([w.state, b.stage, b.hp]).toEqual(['boss', s + 1, fim]);
      expect([b.morph > 0, w.foeShots.count(), b.zones.length]).toEqual([true, 0, 0]);
      const quedas = w.run.stats.deaths, i = b.boxes.findIndex(q => q.on && q.weak);
      for (let k = 0; b.morph > 0 && k < 400; k++) {
        p.invuln = 0;
        if (i >= 0 && b.morph > 1) w.playerShot(0, 'format', b.boxes[i].x, b.boxes[i].y - 5, 0, 0);
        w.reboot(); w.hitstop = 0;
        run(w, 1);
      }
      w.shots.clear();
      expect([b.morph, b.stage, w.run.stats.deaths]).toEqual([0, s + 1, quedas]);
      expect(b.hp).toBeCloseTo(fim);
    }
    b.hp = 0; run(w, 20);
    expect(w.state).toBe('clear');
  });
  it('morrer, ou voltar com continue, no meio da transformação não trava nada', () => {
    const w = luta(n), b = w.boss!, p = w.players[0];
    b.hp = b.end; run(w, 1); w.hitstop = 0; run(w, 30);
    p.invuln = 0; p.kill(w);
    run(w, 500);
    expect([w.state, b.morph, b.stage, w.players[0].out]).toEqual(['boss', 0, 2, false]);
    // O continue cria um mundo novo já na fase em que a queda aconteceu.
    for (let s = 1; s <= b.stages; s++) {
      const v = new World(compile(LEVELS[n]), newRun(DIFFICULTIES[1]), { checkpoint: bossDoor(n), form: s, retry: true, god: true });
      const at = v.level.boss;
      if (!v.boss) { v.cam.x = at.x; v.players[0].place(at.x + (v.vertical ? 240 : 100), at.y + (v.vertical ? 14.9 : 13.9) * 16); }
      run(v, 200);
      expect([v.state, v.boss!.stage, v.boss!.morph, v.boss!.hp]).toEqual(['boss', s, 0, v.boss!.top]);
    }
  });
  it('os ataques variam de ordem e nenhum sai três vezes seguidas', () => {
    const w = luta(n), b = w.boss! as unknown as { bag: string[]; pick(w: World, l: string[]): string };
    b.bag = [];
    const vistos: string[] = [];
    for (let k = 0; k < 300; k++) vistos.push(b.pick(w, ['a', 'b', 'c']));
    expect(vistos.some((v, k) => k > 1 && v === vistos[k - 1] && v === vistos[k - 2])).toBe(false);
    expect(new Set(Array.from({ length: 100 }, (_, k) => vistos.slice(k * 3, k * 3 + 3).join(''))).size).toBe(6);
  });
});
