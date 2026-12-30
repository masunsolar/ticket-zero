import { RITMO } from '../data/ritmo';
import { TILE, VIEW_W } from './const';
import { overlap, T } from './physics';
import type { Prop, Surface } from './props';
import type { Rng } from './rng';
import { blink, seen } from './traps';
import type { World } from './world';

/** Peças da fase "A Sonda Caiu". Como as outras: função do tick, com aviso antes. */
export type SondaSpec =
  /** "Tempo de conexão esgotado": parede que abre e fecha. Ocupa uma coluna, de y até y + h. */
  | { t: 'timeout'; x: number; y: number; h: number; period: number; phase?: number }
  /** Círculo de carregamento que gira como serra e vai e volta. */
  | { t: 'serra'; x: number; y: number; dx?: number; dy?: number; period: number; phase?: number }
  /** Tela branca que sobe do chão. y = chão. */
  | { t: 'branca'; x: number; y: number; w: number; h: number; period: number; phase?: number }
  /** Plataforma do app: anda, para de responder e volta. */
  | { t: 'app'; x: number; y: number; w: number; dx?: number; dy?: number; period: number; phase?: number }
  /** Telefone que não para de tocar. Só enfeite. */
  | { t: 'fone'; x: number; y: number }
  /** Painel com a ordem dos serviços; também conduz o choque de quem erra. x = centro, y = topo. */
  | { t: 'painel'; x: number; y: number };

export const SERVICOS = ['BANCO', 'WEB', 'FILA'] as const;
export const COR_SERVICO = [0x3a9ae8, 0xf0d020, 0x50c070] as const;
/** Choque de quem erra: três descargas, cada uma com aviso e tempo de sobra para cair de um pulo. */
const AVISO = 52, DESCARGA = 20, PULSO = 96, PULSOS = 3;

/** Estado da fase: a fila de chamados e os serviços. Nasce zerado com o mundo, então continue e troca de fase não herdam nada. */
export class Sonda {
  /** De 0 a 1. Cheia, custa uma vida. */
  fila = 0;
  /** Serviços já religados e a ordem certa. */
  feitos = 0;
  readonly ordem = [0, 1, 2];
  /** Passos de choque que faltam. */
  choque = 0;
  private estourou = false;
  private avisou = false;

  constructor(rng: Rng) {
    for (let i = 2; i > 0; i--) { const j = Math.floor(rng.next() * (i + 1)); [this.ordem[i], this.ordem[j]] = [this.ordem[j], this.ordem[i]]; }
  }
  alivia(n: number): void { this.fila = Math.max(0, this.fila - n); }

  /** Só corre com o Téo livre para andar: sala travada, chefe e queda não contam. */
  corre(w: World): boolean { return w.state === 'play' && !w.arena && w.players[0].alive; }
  step(w: World): void {
    if (!this.corre(w)) return;
    this.fila += 1 / RITMO.fila[w.run.diff.id];
    if (this.fila > 0.6 && !this.avisou) { this.avisou = true; w.say('duda', 'A FILA TÁ ENCHENDO! ATENDE ALGUÉM QUE ELA DESCE.'); }
    if (this.fila > 0.75 && w.tick % 150 === 0) w.sfx('telefone');
    if (this.fila < 1) return;
    this.fila = 0;
    if (w.god) return;
    this.estourou = true;
    const p = w.players[0];
    w.float('FILA ESTOURADA!', p.x, p.y - 44);
    p.invuln = 0;
    p.kill(w);
  }
  /** Renascer zera a fila. Se foi ela que derrubou o Téo, volta ao checkpoint. */
  renasceu(w: World): void {
    this.fila = 0;
    this.avisou = false;
    // Um trabalho pode ter atolado onde o Téo vai voltar.
    for (const e of w.enemies.items) if (e.active && e.kind === 'trabalho' && Math.abs(e.x - w.players[0].x) < 40) w.killEnemy(e);
    if (!this.estourou) return;
    this.estourou = false;
    const p = w.players[0], at = w.checkpoint >= 0 ? w.level.checkpoints[w.checkpoint] : w.level.start, c = w.cam;
    p.place(at.x, at.y);
    c.x = c.px = Math.max(c.min, Math.min(c.max, at.x - 200));
  }

  /** Uma chave foi acionada. true = era a certa. */
  aciona(w: World, id: number): boolean {
    if (id !== this.ordem[this.feitos]) {
      this.feitos = 0;
      this.choque = PULSO * PULSOS;
      w.sfx('erro');
      w.float('ORDEM ERRADA!', w.cam.x + VIEW_W / 2, w.cam.y + 120);
      for (const e of w.enemies.items) if (e.active && e.kind === 'chave') { e.go(0); e.a = 0; }
      return false;
    }
    this.feitos++;
    this.religou(w, SERVICOS[id]);
    return true;
  }
  religou(w: World, nome: string): void {
    this.alivia(0.35);
    w.sfx('liberado');
    w.float(`${nome} NO AR!`, w.cam.x + VIEW_W / 2, w.cam.y + 120);
  }
}

export function makeSonda(s: SondaSpec): Prop {
  const x = s.x * TILE, y = s.y * TILE, cx = x + 8;
  const phase = 'phase' in s ? s.phase ?? 0 : 0;
  switch (s.t) {
    case 'timeout': {
      const box = { x: cx, y: y + s.h * TILE, w: 16, h: s.h * TILE }, open = s.period * 0.42;
      let c = 0, shut = false;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          // Nunca fecha em cima de alguém: espera a pessoa sair.
          const now = c >= open && (shut || !w.players.some(p => p.alive && overlap(p, box)));
          if (now !== shut) {
            shut = now;
            for (let r = 0; r < s.h; r++) w.grid.set(s.x, s.y + r, shut ? T.SOLID : T.EMPTY);
            if (seen(w, cx, y)) w.sfx(shut ? 'erro' : 'clique');
          }
          if (c === Math.ceil(open) - 40 && seen(w, cx, y)) w.sfx('aviso');
        },
        draw(p, w) {
          if (!seen(w, cx, y) && !seen(w, cx, y + box.h)) return;
          p.rect(x - 1, y - 3, 18, 3, 0x9aa0ae);
          if (!shut) { if (c > open - 40 && blink(p)) p.rect(x, y, 16, box.h, 0xe04848, 0.3); return; }
          p.rect(x, y, 16, box.h, 0xd8dce8); p.rect(x + 1, y + 1, 14, 6, 0xe04848); p.rect(x + 2, y + 9, 12, box.h - 11, 0xf4f4f0);
          p.sprite('p_serra', cx, y + box.h / 2, false, false, 1, p.t * 0.1, 0.4);
          // A barra mostra quanto falta para a conexão voltar.
          p.rect(x + 4, y + 12, 8, 3, 0x9aa0ae); p.rect(x + 4, y + 12, 8 * ((c - open) / (s.period - open)), 3, 0x50c070);
          p.text('TEMPO DE CONEXÃO', cx, y - 20, 0xff9090); p.text('ESGOTADO', cx, y - 10, 0xff9090);
        },
      };
    }
    case 'serra': {
      let sx = cx, sy = y;
      return {
        step(w) {
          const k = (1 - Math.cos(((w.tick + phase) / s.period) * Math.PI * 2)) / 2;
          sx = cx + k * (s.dx ?? 0) * TILE; sy = y + k * (s.dy ?? 0) * TILE;
          if (!seen(w, sx, sy)) return;
          if (w.tick % 60 === 0) w.sfx('serra');
          w.hurtRect(sx - 9, sy - 9, 18, 18);
        },
        draw(p, w) {
          if (!seen(w, sx, sy)) return;
          // Trilho à mostra: dá para ver por onde ela vai passar.
          const L = Math.max(Math.abs(s.dx ?? 0), Math.abs(s.dy ?? 0));
          for (let i = 0; i <= L; i++) p.rect(cx + (i * Math.sign(s.dx ?? 0)) * TILE - 1, y + (i * Math.sign(s.dy ?? 0)) * TILE - 1, 3, 3, 0x7a88b0, 0.7);
          p.sprite('p_serra', sx, sy, false, false, 1, p.t * 0.16);
        },
      };
    }
    case 'branca': {
      const W = s.w * TILE, H = s.h * TILE;
      let c = 0, h = 0;
      return {
        step(w) {
          c = (w.tick + phase) % s.period;
          const k = c - 48;
          h = k < 0 ? 0 : k < 14 ? (H * (k + 1)) / 14 : k < 60 ? H : Math.max(0, H * (1 - (k - 60) / 20));
          if (!seen(w, x + W / 2, y)) return;
          if (c === 0) w.sfx('aviso');
          if (k === 0) w.sfx('branca');
          if (h > 4) w.hurtRect(x + 2, y - h + 2, W - 4, h);
        },
        draw(p, w) {
          if (!seen(w, x, y) && !seen(w, x + W, y)) return;
          if (c < 48) { if (blink(p)) { p.rect(x, y - 3, W, 3, 0xff5050); p.rect(x, y - H, W, H, 0xffffff, 0.12); } return; }
          if (h < 1) return;
          p.rect(x, y - h, W, h, 0xffffff); p.rect(x, y - h, W, Math.min(h, 7), 0x5b6070);
          if (h > 9) p.rect(x + W - 7, y - h + 2, 4, 3, 0xe04848);
          if (h > 26) p.sprite('p_serra', x + W / 2, y - h / 2 + 3, false, false, 0.5, p.t * 0.06, 0.5);
        },
      };
    }
    case 'app': {
      const { dx = 0, dy = 0, period } = s, ANDA = 150, CICLO = 225;
      // Relógio próprio que congela: a posição continua sendo função do tick.
      const rel = (t: number): number => { const k = Math.floor((t + phase) / CICLO); return k * ANDA + Math.min(t + phase - k * CICLO, ANDA); };
      const pos = (t: number): number => (1 - Math.cos((rel(t) / period) * Math.PI * 2)) / 2;
      const f: Surface = { x, y, w: s.w * TILE, dx: 0, dy: 0, on: true };
      let c = 0;
      return {
        surface: f,
        step(w) {
          const a = pos(w.tick), b = pos(w.tick - 1);
          c = (w.tick + phase) % CICLO;
          f.x = x + a * dx * TILE; f.y = y + a * dy * TILE;
          f.dx = (a - b) * dx * TILE; f.dy = (a - b) * dy * TILE;
          if (c === ANDA && seen(w, f.x, f.y)) w.sfx('erro');
        },
        draw(p, w) {
          if (!seen(w, f.x, f.y) && !seen(w, f.x + f.w, f.y)) return;
          const off = c >= ANDA;
          for (let i = 0; i < f.w; i += 16) p.sprite(off ? 'p_app1' : 'p_app0', f.x + i + 8, f.y + 8);
          if (!off && c > ANDA - 40 && blink(p)) p.rect(f.x, f.y, f.w, 2, 0xff5050);
          if (off) p.bubble('NÃO ESTÁ RESPONDENDO', f.x + f.w / 2, f.y + 26);
        },
      };
    }
    case 'fone':
      return {
        step() { /* o toque sai da fila de chamados */ },
        draw(p, w) {
          if (!seen(w, cx, y)) return;
          const on = p.t % 90 < 50;
          p.foot('d_fone', cx + (on && p.t % 4 < 2 ? 1 : 0), y);
          if (on) for (const d of [-1, 1]) p.rect(cx + d * 13, y - 14 - (p.t % 8), 2, 5, 0xfff27a);
        },
      };
    case 'painel': {
      const c = (w: World): number => PULSO - (((w.sonda!.choque - 1) % PULSO) + 1); // passo dentro do pulso atual
      return {
        step(w) {
          const o = w.sonda!;
          if (o.choque <= 0 || w.tick === 0) return;
          const k = c(w), fl = 14 * TILE;
          if (k === 0) w.sfx('aviso');
          if (k === AVISO) { w.sfx('choque'); w.shake(2); }
          if (k >= AVISO && k < AVISO + DESCARGA) w.hurtRect(w.cam.x, fl - 7, VIEW_W, 9);
          o.choque--;
        },
        draw(p, w) {
          const o = w.sonda!;
          if (!seen(w, x, y)) return;
          p.rect(x - 62, y, 124, 44, 0x181420); p.rect(x - 60, y + 2, 120, 40, 0x20304a);
          p.text('RELIGUE NESTA ORDEM', x, y + 9, 0xfff27a);
          o.ordem.forEach((id, i) => {
            const on = i < o.feitos, X = x - 40 + i * 40;
            p.rect(X - 18, y + 17, 36, 20, on ? 0x2a7a50 : 0x181420);
            p.rect(X - 18, y + 17, 36, 2, COR_SERVICO[id]);
            p.text(`${i + 1}`, X, y + 23, on ? 0xffffff : i === o.feitos && blink(p, 30) ? 0xfff27a : 0x9aa0ae);
            p.text(SERVICOS[id], X, y + 32, COR_SERVICO[id]);
          });
          if (o.choque <= 0) return;
          const k = c(w), fl = 14 * TILE;
          if (k < AVISO) { if (blink(p)) p.rect(w.cam.x, fl - 3, VIEW_W, 3, 0xff8a30); }
          else if (k < AVISO + DESCARGA) for (let i = 0; i < VIEW_W; i += 16) p.foot(p.t % 6 < 3 ? 'p_raio0' : 'p_raio1', w.cam.x + i + 8, fl);
        },
      };
    }
  }
}
