import { describe, expect, it } from 'vitest';
import { renderSfx, renderSong, SFX } from '../src/audio/synth';
import { SONGS } from '../src/audio/songs';
import { DIFFICULTIES, newRun } from '../src/data/difficulty';
import { LEVELS } from '../src/data/levels';
import { Konami } from '../src/input/konami';
import { parseSave } from '../src/save';
import { compile } from '../src/sim/level';
import { Grid, moveX, moveY, overlap, T, type Body } from '../src/sim/physics';
import { noInput, type Input, type WeaponId } from '../src/sim/types';
import { World } from '../src/sim/world';

const body = (o: Partial<Body>): Body => ({ x: 0, y: 0, w: 10, h: 26, vx: 0, vy: 0, grounded: false, wall: 0, ...o });
const press = (o: Partial<Input>): Input => ({ ...noInput(), ...o });
/** Fase 1, trecho inicial: chão plano e sem inimigos por perto. */
const world = (diff = 1, o = {}, konami = false): World => new World(compile(LEVELS[0]), newRun(DIFFICULTIES[diff], konami), o);
const run = (w: World, n: number, i: Input = noInput()): void => { for (let k = 0; k < n; k++) w.step([i]); };

describe('colisão', () => {
  it('parede para o corpo na borda do bloco', () => {
    const g = new Grid(10, 10); g.set(3, 4, T.SOLID);
    const b = body({ x: 40, y: 80 });
    moveX(b, 6, g);
    expect(b.x + b.w / 2).toBe(48);
    expect(b.wall).toBe(1);
  });
  it('plataforma segura quem cai, mas deixa subir e descer', () => {
    const g = new Grid(10, 10); g.set(2, 5, T.ONEWAY);
    const cai = body({ x: 40, y: 78 });
    moveY(cai, 5, g);
    expect(cai).toMatchObject({ y: 80, grounded: true });
    const sobe = body({ x: 40, y: 100 });
    moveY(sobe, -5, g);
    expect(sobe.y).toBe(95);
    const desce = body({ x: 40, y: 80 });
    moveY(desce, 5, g, true);
    expect(desce.grounded).toBe(false);
  });
  it('caixas encostadas não contam como toque', () => {
    expect(overlap(body({ x: 0 }), body({ x: 10 }))).toBe(false);
    expect(overlap(body({ x: 0 }), body({ x: 9 }))).toBe(true);
  });
  it('hitbox do jogador é menor que o corpo', () => {
    const w = world(); run(w, 5);
    expect(w.players[0].hurt.w).toBeLessThan(w.players[0].w);
    expect(w.players[0].hurt.h).toBeLessThan(w.players[0].h);
  });
});

describe('controle', () => {
  it('segurar o pulo vai mais alto que um toque', () => {
    const top = (hold: number): number => {
      const w = world(); run(w, 5);
      const y0 = w.players[0].y; let min = y0;
      for (let k = 0; k < 60; k++) { w.step([press({ jump: k < hold, jumpPressed: k === 0 })]); min = Math.min(min, w.players[0].y); }
      return y0 - min;
    };
    expect(top(40)).toBeGreaterThan(top(2) * 1.8);
  });
  it('jump buffer: apertar pouco antes de pousar ainda pula', () => {
    const w = world(); run(w, 5);
    w.players[0].y -= 12; w.players[0].grounded = false; run(w, 4);
    w.step([press({ jump: true, jumpPressed: true })]);
    let up = false;
    for (let k = 0; k < 10; k++) { w.step([press({ jump: true })]); up ||= w.players[0].vy < -2; }
    expect(up).toBe(true);
  });
  it('coyote time: ainda pula logo depois de sair do chão', () => {
    const w = world(); run(w, 5);
    w.players[0].y -= 40; w.players[0].grounded = true; w.step([noInput()]); run(w, 2);
    expect(w.players[0].grounded).toBe(false);
    w.step([press({ jump: true, jumpPressed: true })]);
    expect(w.players[0].vy).toBeLessThan(-3);
  });
});

describe('vidas', () => {
  it('ninguém morre enquanto o nome da fase cobre a tela', () => {
    for (const l of LEVELS) for (const d of DIFFICULTIES) {
      const w = new World(compile(l), newRun(d));
      for (let t = 0; t < 130; t++) w.step([noInput()]);
      expect(w.players[0].dead, `${l.name} ${d.id}`).toBe(0);
    }
  });
  it('um toque mata, tira a vida e a arma; renasce invencível', () => {
    const w = world(); run(w, 160);
    const p = w.players[0]; p.s.weapon = 'S';
    w.hurtPlayer(p);
    expect(p).toMatchObject({ alive: false }); expect(p.s).toMatchObject({ lives: 2, weapon: 'G' });
    run(w, 90);
    expect(p.alive).toBe(true);
    w.hurtPlayer(p);
    expect(p.s.lives).toBe(2);
  });
  it('sem vidas, a partida termina', () => {
    const w = world(); run(w, 160);
    w.players[0].s.lives = 1; w.hurtPlayer(w.players[0]); run(w, 100);
    expect(w.state).toBe('over');
  });
  it('dificuldades: Estagiário aguenta 2 toques e tem 5 vidas; 30 com o código', () => {
    const w = world(0); run(w, 160);
    expect(w.players[0].s.lives).toBe(5);
    w.hurtPlayer(w.players[0]);
    expect(w.players[0].alive).toBe(true);
    for (const d of DIFFICULTIES) expect(newRun(d, true).players[0].lives).toBe(30);
    expect(DIFFICULTIES[2].speed).toBeGreaterThan(DIFFICULTIES[1].speed);
  });
});

describe('armas', () => {
  const shots = (id: WeaponId): World => { const w = world(); run(w, 5); w.pickup(w.players[0], id); w.step([press({ fire: true, firePressed: true })]); return w; };
  it.each([['G', 1], ['M', 1], ['S', 5], ['L', 1], ['F', 1]] as const)('%s dispara %i projétil(eis)', (id, n) => { expect(shots(id).shots.count()).toBe(n); });
  it('teclado mecânico atira mais rápido que o grampeador', () => {
    const count = (id: WeaponId): number => { const w = world(); w.pickup(w.players[0], id); run(w, 60, press({ fire: true })); return w.run.stats.shots; };
    expect(count('M')).toBeGreaterThan(count('G') * 1.4);
  });
  const row = (id: WeaponId): World => {
    const w = world(); run(w, 5);
    w.players[0].s.weapon = id;
    for (const dx of [60, 75]) { const e = w.spawn('perguntinha', w.players[0].x + dx, w.players[0].y); e.hp = 1; }
    w.step([press({ fire: true, firePressed: true })]); run(w, 20);
    return w;
  };
  it('laser atravessa a fila; o grampo para no primeiro', () => {
    expect(row('L').run.stats.kills).toBe(2);
    expect(row('G').run.stats.kills).toBe(1);
  });
  it('Format C: explode e pega o vizinho', () => { expect(row('F').run.stats.kills).toBe(2); });
  it('"Já tentou reiniciar?" limpa inimigos e tiros sem trocar a arma', () => {
    const w = world(); run(w, 5); w.pickup(w.players[0], 'L');
    w.spawn('urgente', 200, 200); w.foeShot('tinta', 200, 100, 0, 0);
    w.pickup(w.players[0], 'R');
    expect([w.enemies.count(), w.foeShots.count(), w.players[0].s.weapon]).toEqual([0, 0, 'L']);
  });
});

describe('café e crachá', () => {
  it('café absorve um toque só, sem perder vida nem arma, e não acumula', () => {
    const w = world(); run(w, 160);
    const p = w.players[0]; p.s.weapon = 'S';
    w.pickup(p, 'C'); w.pickup(p, 'C');
    w.hurtPlayer(p); w.hurtPlayer(p); // o segundo cai na invencibilidade breve
    expect(p.alive).toBe(true);
    expect(p.s).toMatchObject({ lives: 3, weapon: 'S', cafe: false });
    run(w, 100); w.hurtPlayer(p);
    expect(p.alive).toBe(false);
  });
  it('no Estagiário o café soma com o toque extra', () => {
    const w = world(0); run(w, 160);
    const p = w.players[0]; w.pickup(p, 'C');
    for (let k = 0; k < 2; k++) { w.hurtPlayer(p); run(w, 100); }
    expect(p.alive).toBe(true);
    w.hurtPlayer(p);
    expect(p.alive).toBe(false);
  });
  it('café não salva de queda, e a queda o derrama', () => {
    const w = world(); run(w, 160);
    const p = w.players[0]; w.pickup(p, 'C'); p.kill(w);
    expect(p.s).toMatchObject({ lives: 2, cafe: false });
  });
  it('crachá dá uma vida e mantém a arma', () => {
    const w = world(); w.players[0].s.weapon = 'L'; w.pickup(w.players[0], 'V');
    expect(w.players[0].s).toMatchObject({ lives: 4, weapon: 'L' });
  });
  it('toda fase tem café; o crachá só aparece em quatro', () => {
    const has = (id: string): number => LEVELS.filter(l => compile(l).foes.some(f => f.kind === 'drone' && f.param === id)).length;
    expect([has('C'), has('V')]).toEqual([16, 4]);
  });
});

describe('itens', () => {
  it('nunca param dentro do teto ou da parede, onde quer que o drone caia', () => {
    const presos: string[] = [];
    for (const l of LEVELS) {
      const w = new World(compile(l), newRun(DIFFICULTIES[1]), { god: true }), g = w.grid;
      w.players[0].place(-999, -999); // ninguém pega o item no caminho
      const alturas = [...new Set(w.level.foes.filter(f => f.kind === 'drone').map(f => f.y))];
      for (const y of alturas) for (let c = 1; c < g.cols - 1; c++) {
        const x = c * 16 + 8;
        w.items.clear();
        w.cam.x = Math.max(0, Math.min(w.cam.max, x - 240)); w.cam.y = Math.max(0, y - 100);
        w.dropItem('S', x, y);
        for (let k = 0; k < 200; k++) (w as unknown as { stepItems(): void }).stepItems();
        const it = w.items.items.find(i => i.active)!;
        if (g.atPx(it.x, it.y - 1) === T.SOLID) presos.push(`${l.name} coluna ${c} y=${y}`);
      }
    }
    expect(presos.slice(0, 8), `${presos.length} presos`).toEqual([]);
  });
});

describe('mouse e especial', () => {
  it('o tiro vai em linha reta até o cursor, em qualquer ângulo', () => {
    for (const [mx, my] of [[300, 60], [20, 150], [70, 30]]) {
      const w = world(); run(w, 5);
      w.step([press({ mouse: true, mx, my, fire: true, firePressed: true })]);
      const b = w.shots.items.find(s => s.active)!;
      let near = Infinity;
      for (let k = 0; k < 60 && b.active; k++) { near = Math.min(near, Math.hypot(b.x - w.cam.x - mx, b.y - w.cam.y - my)); w.step([noInput()]); }
      expect(near, `cursor ${mx},${my}`).toBeLessThan(5);
    }
  });
  it.each(['G', 'M', 'S', 'L', 'F'] as const)('especial de %s gasta a barra inteira e não repete sem carga', id => {
    const w = world(); run(w, 5); w.players[0].s.weapon = id;
    let peak = 0;
    for (let k = 0; k < 50; k++) { w.step([press({ specialPressed: k === 0 })]); peak = Math.max(peak, w.shots.count()); }
    expect(peak).toBeGreaterThanOrEqual(5);
    expect(w.players[0].s.charge).toBe(0);
    w.shots.clear(); w.step([press({ specialPressed: true })]);
    expect(w.shots.count()).toBe(0);
  });
  it('derrotar inimigos enche a barra', () => {
    const w = world(); run(w, 5); w.players[0].s.charge = 0;
    for (let k = 0; k < 6; k++) w.killEnemy(w.spawn('urgente', 200, 200));
    expect(w.players[0].s.charge).toBe(100);
  });
});

describe('Konami', () => {
  const feed = (s: string): boolean => { const k = new Konami(); return [...s].map(c => k.feed(c)).pop()!; };
  it('aceita a sequência, inclusive com ↑ a mais', () => { expect(feed('UUDDLRLRBA')).toBe(true); expect(feed('UUUDDLRLRBA')).toBe(true); });
  it('aceita dois tiros no final', () => { expect(feed('UUDDLRLRFF')).toBe(true); expect(feed('UUDDLRLRBB')).toBe(true); expect(feed('UUDDLRLRF')).toBe(false); });
  it('recusa a errada', () => { expect(feed('UUDDLRLRAB')).toBe(false); expect(feed('UDUDLRLRBA')).toBe(false); });
});

describe('fases', () => {
  it('são 16, cada uma com checkpoint e um chefe diferente', () => {
    const all = LEVELS.map(compile);
    expect(new Set(all.map(l => l.boss.id)).size).toBe(15);
    for (const l of all) expect(l.checkpoints.length).toBeGreaterThan(0);
  });
  it('partida nova nasce em chão firme em todo checkpoint', () => {
    LEVELS.forEach((d, n) => {
      for (let c = -1; c < compile(d).checkpoints.length; c++) {
        const w = new World(compile(d), newRun(DIFFICULTIES[1]), { checkpoint: c });
        run(w, 50);
        expect(w.players[0].alive && w.players[0].grounded, `fase ${n + 1} checkpoint ${c}`).toBe(true);
      }
    });
  });
  it('mundo novo não herda a grade alterada pelo chefe', () => { expect(compile(LEVELS[4]).grid.cells).not.toBe(compile(LEVELS[4]).grid.cells); });
});

describe('dados salvos', () => {
  it('sobrevive a lixo e limita valores', () => {
    expect(parseSave('{{').music).toBe(6);
    expect(parseSave('null').music).toBe(6);
    expect(parseSave('{"music":99,"sfx":"x","reached":-3,"shake":false}')).toMatchObject({ music: 10, sfx: 8, reached: 0, shake: false });
  });
});

describe('áudio', () => {
  const ok = (b: Float32Array): void => { let m = 0; for (const v of b) { if (!Number.isFinite(v)) throw new Error('NaN'); m = Math.max(m, Math.abs(v)); } expect(m).toBeGreaterThan(0.02); expect(m).toBeLessThanOrEqual(1); };
  it('todo efeito e toda música gera som sem estourar', () => {
    for (const l of Object.values(SFX)) ok(renderSfx(l));
    for (const s of Object.values(SONGS)) ok(renderSong(s));
  });
});
