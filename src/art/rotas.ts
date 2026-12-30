import { Pix, type Sprites } from './pix';

/** Peças das fases de jardim, túnel e fachada: cenário, armadilhas, inimigos do fundo e os três chefes. */
export function addRotas(o: Sprites): void {
  const S = (k: string, w: number, h: number, f: (p: Pix) => void): void => { const p = new Pix(w, h); f(p); o.set(k, p.outline()); };
  // ---- túnel
  for (const f of [0, 1]) {
    S(`vigia${f}`, 26, 24, p => p.rect(11, 1, 4, 6, 'G').box(3, 6, 18, 11, 'l', 'w', 'g').rect(5, 8, 8, 2, 'G').ellipse(18, 12, 5, 5, 'k').ellipse(18, 12, 3, 3, f ? 'y' : 'r').set(17, 11, 'w').rect(6, 17, 8, 4, 'm').rect(8, 21, 4, 2, 'k'));
    S(`disj${f}`, 40, 42, p => {
      p.box(2, 2, 36, 38, 'G', 'g', 'm').rect(5, 5, 30, 3, 'y');
      for (let i = 0; i < 30; i += 6) p.rect(5 + i, 5, 3, 3, 'k');
      if (!f) { p.box(6, 11, 28, 25, 'm', 'g', 'M').rect(18, 20, 4, 7, 'y').rect(17, 23, 6, 4, 'Y'); return; }
      p.rect(6, 11, 28, 25, 'k');
      for (let i = 0; i < 3; i++) p.box(8 + i * 9, 13, 7, 9, 'l', 'w', 'g').rect(10 + i * 9, 14 + i, 3, 4, 'r');
      p.ellipse(20, 29, 6, 5, 'R').ellipse(20, 29, 4, 3, 'r').set(18, 28, 'w');
    });
    S(`fw_nucleo${f}`, 50, 44, p => {
      p.box(2, 2, 46, 40, 'm', 'G', 'M');
      if (!f) { for (let i = 0; i < 5; i++) p.box(5, 5 + i * 7, 40, 6, 'g', 'l', 'G'); p.box(18, 15, 14, 14, 'y', 'w', 'Y').rect(23, 18, 4, 8, 'k'); return; }
      p.rect(5, 5, 40, 34, 'R').ellipse(25, 22, 15, 14, 'o').ellipse(25, 22, 10, 10, 'y').ellipse(25, 22, 5, 5, 'w').rect(17, 18, 5, 4, 'k').rect(28, 18, 5, 4, 'k').rect(20, 27, 10, 2, 'k');
    });
  }
  for (const f of [0, 1, 2]) S(`fw_porta${f}`, 28, 26, p => {
    p.box(2, 2, 24, 22, f === 2 ? 'M' : 'R', f === 2 ? 'm' : 'r', 'k').rect(6, 7, 16, 11, 'k');
    if (f === 2) p.line(7, 8, 20, 16, 'r', 2).line(20, 8, 7, 16, 'r', 2);
    else { for (let i = 0; i < 4; i++) p.rect(8 + i * 3, 7, 2, 4, 'y'); p.rect(10, 13, 8, 4, f ? 'w' : 'o'); }
  });
  S('fw_parede', 196, 84, p => {
    for (let r = 0; r < 10; r++) for (let c = -1; c < 13; c++) p.box(c * 16 + (r % 2) * 8, 4 + r * 8, 15, 7, (r * 5 + c * 3) % 4 ? 'R' : 'r', 'o', 'k');
    for (let x = 0; x < 196; x += 6) p.rect(x, 2 - ((x * 7) % 5) + 3, 5, 5, x % 12 ? 'o' : 'y');
  });
  S('p_rolo', 34, 28, p => p.rect(5, 3, 24, 22, 'c').rect(5, 3, 24, 3, 'C').rect(5, 21, 24, 4, 'C').rect(5, 10, 24, 1, 'C').rect(5, 15, 24, 1, 'C').rect(1, 1, 5, 26, 't').rect(28, 1, 5, 26, 't').rect(1, 1, 1, 26, 'w').rect(32, 1, 1, 26, 'T'));
  // Téo mergulhado: só o topo da cabeça, os olhos e bolhas.
  S('teo_mergulho', 26, 12, p => p.ellipse(12, 8, 7, 5, 'h').rect(8, 4, 5, 1, 'H').rect(12, 8, 6, 3, 's').rect(15, 8, 2, 2, 'k').rect(6, 7, 3, 4, 'G').rect(20, 3, 2, 2, 'w').rect(23, 7, 1, 1, 'w'));
  // ---- projéteis
  S('e_gota', 11, 14, p => p.ellipse(5, 8, 3, 4, 'b').rect(5, 2, 1, 4, 'b').set(4, 7, 'w').set(4, 8, 'w'));
  S('e_gelo', 14, 14, p => p.rect(3, 3, 8, 8, 0xa8e0f0).rect(3, 3, 8, 2, 'w').rect(3, 3, 2, 8, 'w').rect(9, 9, 2, 2, 0x3a90d0));
  // ---- cenário
  S('d_arbusto', 46, 30, p => { p.ellipse(12, 20, 10, 9, 'N').ellipse(32, 20, 11, 9, 'N').ellipse(22, 13, 12, 10, 'N').ellipse(20, 11, 8, 6, 'n'); for (let i = 0; i < 7; i++) p.rect(6 + i * 5, 10 + ((i * 7) % 12), 2, 2, i % 2 ? 'p' : 'y'); });
  S('d_poste', 24, 72, p => p.rect(10, 14, 4, 56, 'm').rect(10, 14, 1, 56, 'G').rect(6, 67, 12, 4, 'm').ellipse(12, 9, 7, 7, 'y').ellipse(12, 9, 4, 4, 'w').rect(5, 14, 14, 3, 'm'));
  S('d_arcond', 38, 26, p => { p.box(2, 3, 34, 20, 'l', 'w', 'g').ellipse(13, 13, 8, 8, 'G').ellipse(13, 13, 6, 6, 'k').line(8, 13, 18, 13, 'g').line(13, 8, 13, 18, 'g'); for (let i = 0; i < 5; i++) p.rect(24, 7 + i * 3, 9, 1, 'G'); });
  // ---- mini-chefes
  const eyes = (p: Pix, x: number, y: number, c = 'r'): Pix => p.rect(x, y, 7, 6, 'k').rect(x + 11, y, 7, 6, 'k').rect(x + 3, y + 2, 3, 3, c).rect(x + 14, y + 2, 3, 3, c).line(x - 1, y - 3, x + 7, y, 'k', 2).line(x + 18, y - 3, x + 11, y, 'k', 2);
  S('mini_cortador', 56, 38, p => { eyes(p.line(4, 2, 14, 16, 'G', 3).rect(1, 1, 8, 3, 'k').box(8, 10, 38, 18, 'n', 'w', 'N').rect(12, 6, 14, 6, 'm').rect(14, 7, 4, 2, 'r'), 24, 15); for (let i = 0; i < 8; i++) p.line(10 + i * 5, 28, 13 + i * 5, 33, 'l', 2); p.ellipse(14, 30, 6, 6, 'k').ellipse(14, 30, 3, 3, 'g').ellipse(42, 30, 6, 6, 'k').ellipse(42, 30, 3, 3, 'g'); });
  S('mini_quadro', 54, 50, p => { p.box(3, 3, 48, 44, 'G', 'g', 'm').rect(7, 25, 40, 18, 'k'); eyes(p, 18, 13, 'y'); for (let i = 0; i < 6; i++) p.box(9 + i * 6, 28, 5, 8, i % 3 ? 'l' : 'r', 'w', 'G').rect(10 + i * 6, 38, 3, 2, 'y'); p.line(3, 40, 0, 48, 'c', 2).line(50, 40, 53, 48, 'p', 2); });
  S('mini_pombo', 52, 42, p => { p.ellipse(22, 25, 16, 11, 'g').ellipse(14, 23, 13, 7, 'G').line(2, 20, 10, 26, 'm', 4).ellipse(36, 13, 9, 9, 'g').ellipse(34, 21, 7, 4, 'n').ellipse(33, 23, 6, 2, 'v').rect(44, 13, 6, 4, 'o').ellipse(38, 11, 4, 4, 'w').rect(38, 10, 3, 3, 'r').line(33, 5, 42, 8, 'k', 2).rect(18, 34, 2, 6, 'o').rect(26, 34, 2, 6, 'o').rect(15, 39, 7, 1, 'o').rect(24, 39, 7, 1, 'o').box(38, 24, 11, 9, 'w', 'w', 'g').line(38, 24, 43, 29, 'r').line(48, 24, 43, 29, 'r'); });
  // ---- chefes
  S('irr_corpo', 52, 66, p => { p.box(8, 14, 36, 50, 'N', 'n', 'M').rect(12, 20, 28, 14, 'k').rect(14, 22, 24, 10, 'C').rect(16, 24, 5, 5, 'r').rect(30, 24, 5, 5, 'r').rect(19, 30, 14, 1, 'r').ellipse(26, 46, 9, 9, 'r').ellipse(26, 46, 6, 6, 'N').line(18, 46, 34, 46, 'r', 2).line(26, 38, 26, 54, 'r', 2).rect(14, 4, 6, 11, 'g').rect(12, 2, 10, 4, 'l').rect(4, 60, 44, 5, 'm'); });
  for (const f of [0, 1]) S(`irr_cab${f}`, 48, 34, p => p.ellipse(28, 17, 15, 13, 'n').ellipse(30, 20, 12, 9, 'N').rect(4, 9, 14, 16, 'y').rect(4, 9, 14, 3, 'w').rect(1, 11, 4, 12, f ? 'r' : 'k').rect(20, 7, 9, 8, 'w').rect(21, 9, 4, 5, 'r').line(18, 4, 30, 8, 'k', 3).rect(20, 23, 12, 2, 'k'));
  S('split_corpo', 104, 48, p => { p.box(2, 4, 100, 38, 'l', 'w', 'g').rect(6, 34, 60, 5, 'k').ellipse(76, 23, 17, 17, 'G').ellipse(76, 23, 15, 15, 'k').rect(12, 10, 14, 10, 'k').rect(34, 10, 14, 10, 'k').rect(18, 13, 6, 6, 'c').rect(36, 13, 6, 6, 'c').line(10, 6, 26, 10, 'k', 3).line(50, 6, 34, 10, 'k', 3).rect(18, 25, 24, 4, 'k'); for (let i = 0; i < 6; i++) p.rect(19 + i * 4, 25, 2, 2, 'w').line(9 + i * 10, 39, 8 + i * 10, 45, 0xa8e0f0, 2); });
}
