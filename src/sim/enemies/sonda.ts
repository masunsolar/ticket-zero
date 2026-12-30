import { TILE } from '../const';
import { isSolid, T } from '../physics';
import { COR_SERVICO, SERVICOS } from '../sonda';
import type { World } from '../world';
import type { Enemy, EnemyDef } from './base';

/** Acertos para virar uma chave, o intervalo mínimo entre dois que contam e quanto a conta dura.
 * Assim o laser, lento, consegue; e uma rajada de passagem não vira a chave errada. */
const TOQUES = 3, ENTRE = 9, VALE = 80;

/** Chave de um serviço. Não ataca e não cai: `param` é o número do serviço, e a ordem certa está no painel. */
export const chave: EnemyDef = {
  w: 22, h: 26, hp: 1, score: 0, fly: true, touch: false,
  init(e) { e.shootable = true; },
  update(e, w) {
    if (e.t > VALE) e.a = 0;
    e.shootable = e.state === 0 && w.sonda!.choque <= 0;
  },
  onHit(e, w) {
    if (e.a && e.t < ENTRE) return false;
    e.t = 0;
    e.flash = 4;
    if (++e.a < TOQUES) return false;
    e.a = 0;
    if (e.param === 'ts') { // serviço de impressão: a esteira passa a andar a favor
      w.sonda!.religou(w, 'TSPRINT');
      w.belt = -Math.abs(w.belt);
      e.go(1); e.arena = false;
      return false;
    }
    if (!w.sonda!.aciona(w, +e.param)) return false;
    e.go(1);
    // Religadas as três, elas deixam de segurar a sala e ficam no cenário, acesas.
    if (w.sonda!.feitos === SERVICOS.length) for (const q of w.enemies.items) if (q.kind === 'chave') q.arena = false;
    return false;
  },
  draw(e, p, w) {
    const on = e.state === 1, cor = COR_SERVICO[+e.param] ?? 0xe03a9a;
    p.foot(on ? 'k_chave1' : 'k_chave0', e.x, e.y, false, e.flash > 0);
    p.rect(e.x - 12, e.y - 41, 24, 2, cor);
    p.text(SERVICOS[+e.param] ?? 'TSPRINT', e.x, e.y - 34, on ? 0x70e070 : w.sonda!.choque > 0 ? 0xff5050 : 0xf4f4f0);
    if (e.a) p.rect(e.x - 12, e.y + 2, (24 * e.a) / TOQUES, 2, 0xfff27a);
  },
};

const AVISA = 45;
/** Primeiro chão de verdade embaixo do trabalho. */
function chao(w: World, e: Enemy): number {
  for (let r = Math.max(1, Math.floor(e.y / TILE)); r < w.grid.rows; r++) for (const d of [-15, 15]) if (isSolid(w.grid.atPx(e.x + d, r * TILE + 1))) return r * TILE;
  return w.grid.rows * TILE;
}
const celulas = (e: Enemy): [number, number][] => {
  const c = Math.round((e.x - 16) / TILE), r = Math.round(e.y / TILE) - 2;
  return [[c, r], [c + 1, r], [c, r + 1], [c + 1, r + 1]];
};
/** Trabalho de impressão preso: cai (com aviso no chão), anda na esteira e emperra, virando um bloco de verdade na grade. */
export const trabalho: EnemyDef = {
  // Caixa maior que o bloco: o tiro acerta o papel antes de bater na parede que ele forma.
  w: 48, h: 44, hp: 5, score: 50, debris: 'papel', fly: true, touch: false,
  init(e, w) { e.a = chao(w, e); w.sfx('aviso'); },
  update(e, w) {
    const free = (): boolean => w.players.every(p => (Math.abs(p.x - e.x) > 24 || p.y < e.y - 32 || p.y - p.h > e.y) && (Math.abs(p.safeX - e.x) > 24 || p.alive));
    if (e.state === 0) { if (e.t > AVISA) e.go(1); }
    else if (e.state === 1) {
      e.a = chao(w, e);
      e.b = Math.min(5, e.b + 0.3);
      e.y = Math.min(e.a, e.y + e.b);
      w.hurtRect(e.x - 13, e.y - 20, 26, 20);
      if (e.y < e.a) return;
      w.sfx('prensa');
      // Em cima de outro trabalho ou de uma beirada, amassa: blocos nunca empilham.
      if (e.a < 14 * TILE) { e.active = false; w.burst(e.x, e.y - 16, 'papel', 16, 3); return; }
      e.go(2);
    } else if (e.state === 2) {
      const t = w.grid.atPx(e.x, e.y + 1), v = t === T.BELT_L ? -w.belt : t === T.BELT_R ? w.belt : 0;
      const hit = isSolid(w.grid.atPx(e.x + Math.sign(v) * 17, e.y - 8));
      if (v && !hit && e.t < 100) { e.x += v; return; }
      const cs = celulas(e);
      if (e.t < 12 || !free() || cs.some(([c, r]) => w.grid.at(c, r) !== T.EMPTY)) { if (e.t > 400) e.active = false; return; }
      e.x = cs[1][0] * TILE;
      for (const [c, r] of cs) w.grid.set(c, r, T.SOLID);
      e.go(3);
    }
  },
  onDeath(e, w) { if (e.state === 3) for (const [c, r] of celulas(e)) w.grid.set(c, r, T.EMPTY); },
  draw(e, p) {
    if (e.state === 0) { if (e.t % 8 < 4) p.rect(e.x - 16, e.a - 3, 32, 3, 0xff5050); p.rect(e.x - 1, e.a - 60 + (e.t % 20), 2, 8, 0xff5050, 0.6); return; }
    p.foot('trabalho', e.x, e.y + 1, false, e.flash > 0);
    if (e.state === 3 && e.t < 50) p.bubble('ATOLOU', e.x, e.y - 42);
  },
};
/** Tira todos os trabalhos da sala, devolvendo o espaço à grade. */
const limpa = (w: World): void => { for (const q of w.enemies.items) if (q.active && q.kind === 'trabalho') w.killEnemy(q); };

const CICLO = ['trabalho', 'folhas', 'trabalho', 'toner', 'laudos'] as const;
/** Começo da fila: enquanto ele estiver preso, nada mais imprime. */
export const travado: EnemyDef = {
  w: 48, h: 44, hp: 44, score: 2000, debris: 'papel', fly: true, mini: 'TRABALHO TRAVADO: 1 DE 847',
  init(e, w) { e.hp = Math.round(e.hp * w.run.diff.bossHp); w.sfx('rugido'); },
  update(e, w) {
    const k = e.t - AVISA, m = CICLO[e.b % CICLO.length], p = w.near(e.x);
    e.dir = -1;
    if (e.t === 1) w.sfx('aviso');
    if (k < 0) return;
    if (m === 'trabalho') {
      if (k === 0 && w.enemies.items.filter(q => q.active && q.kind === 'trabalho').length < 3) w.spawn('trabalho', Math.max(w.cam.x + 40, Math.min(e.x - 70, p.x)), 56);
    } else if (m === 'folhas') {
      // Uma baixa (pular), uma alta (deitar), outra baixa.
      if (k % 42 === 0 && k < 126) { w.foeShot(k === 42 ? 'papel' : 'laudo2', e.x - 26, e.y - (k === 42 ? 22 : 7), -2.5, 0); w.sfx('papel'); }
    } else if (m === 'toner') {
      if (k % 12 === 0 && k < 48) { w.lob('toner', e.x - 10, e.y - 46, p.x + (k / 12 - 1.5) * 46, e.y - 8, 70); w.sfx('tinta'); }
    } else if (k === 0) { for (let i = -2; i <= 2; i++) w.aimShot(i ? 'laudo2' : 'rosa', e.x - 26, e.y - 24, 2, i * 0.26); w.sfx('papel'); }
    if (k > (m === 'folhas' ? 150 : 90) * w.run.diff.wait) { e.b++; e.t = 0; }
  },
  onDeath(e, w) { limpa(w); w.explode(e.x, e.y - 20, 50); w.shake(6); w.sfx('chefe'); w.say('duda', 'SAIU! AGORA RELIGA O SERVIÇO DE IMPRESSÃO ANTES QUE ELE MUDE DE IDEIA.'); },
  draw(e, p) {
    const m = CICLO[e.b % CICLO.length], arm = e.t < AVISA;
    p.foot('travado', e.x + (arm && p.t % 4 < 2 ? 1 : 0), e.y + 1, false, e.flash > 0);
    if (!arm) return;
    if (m === 'laudos') p.bubble('IMPRESSORA ERRADA', e.x - 30, e.y - 58); else p.text('!', e.x, e.y - 60, 0xff5050);
    if (m === 'folhas' && p.t % 8 < 4) p.rect(e.x - 200, e.y - 7, 170, 2, 0xff5050, 0.7);
  },
};

/** Cópia da impressora: anda pelo chão e tira cópia de si mesma até acabar o papel. */
export const copia: EnemyDef = {
  w: 22, h: 20, hp: 2, score: 0, debris: 'papel', fly: true,
  init(e, w) { e.dir = w.near(e.x).x < e.x ? -1 : 1; },
  update(e, w) {
    if (e.x < w.cam.x + 14) e.dir = 1; else if (e.x > w.cam.x + 340) e.dir = -1;
    if (isSolid(w.grid.atPx(e.x + e.dir * 14, e.y - 8))) e.dir = -e.dir;
    const k = e.t % 170;
    if (k < 130) e.x += e.dir * 0.9; // parada, piscando: vai copiar
    // shortcut: 4 por vez, para a sala não encher; subir se a luta ficar fácil demais
    if (k === 169 && w.enemies.items.filter(q => q.active && q.kind === 'copia').length < 4 && e.a++ < 1) {
      // Sai para o lado oposto ao do Téo: nunca nasce em cima dele.
      const away = w.near(e.x).x < e.x ? 1 : -1, x = e.x + away * 26;
      if (x > w.cam.x + 20 && x < w.cam.x + 350 && !isSolid(w.grid.atPx(x, e.y - 8))) { w.spawn('copia', x, e.y); w.sfx('papel'); }
    }
    if (e.t > 520) { e.active = false; w.burst(e.x, e.y - 10, 'papel', 10, 2); }
  },
  draw(e, p) {
    const k = e.t % 170;
    p.foot('copia', e.x, e.y + 1 - (k < 130 && e.t % 12 < 6 ? 1 : 0), e.dir > 0, e.flash > 0 || (k >= 130 && e.a < 1 && e.t % 10 < 4));
    if (k >= 130 && e.a < 1) p.text('X2', e.x, e.y - 30, 0xff5050);
  },
};
