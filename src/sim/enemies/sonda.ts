import { COR_SERVICO, SERVICOS } from '../sonda';
import type { EnemyDef } from './base';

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
    if (!w.sonda!.aciona(w, +e.param)) return false;
    e.go(1);
    // Religadas as três, elas deixam de segurar a sala e ficam no cenário, acesas.
    if (w.sonda!.feitos === SERVICOS.length) for (const q of w.enemies.items) if (q.kind === 'chave') q.arena = false;
    return false;
  },
  draw(e, p, w) {
    const id = +e.param, on = e.state === 1;
    p.foot(on ? 'k_chave1' : 'k_chave0', e.x, e.y, false, e.flash > 0);
    p.rect(e.x - 12, e.y - 41, 24, 2, COR_SERVICO[id]);
    p.text(SERVICOS[id], e.x, e.y - 34, on ? 0x70e070 : w.sonda!.choque > 0 ? 0xff5050 : 0xf4f4f0);
    if (e.a) p.rect(e.x - 12, e.y + 2, (24 * e.a) / TOQUES, 2, 0xfff27a);
  },
};
