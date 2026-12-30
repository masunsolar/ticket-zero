import { Pix, type Sprites } from './pix';

/** Peças da fase "A Sonda Caiu". Janelas e telas inventadas: nada copiado de um sistema real. */
export function addSonda(o: Sprites): void {
  const S = (k: string, w: number, h: number, f: (p: Pix) => void): void => { const p = new Pix(w, h); f(p); o.set(k, p.outline()); };
  // ---- cenário e armadilhas
  o.set('p_aba', new Pix(16, 16).rect(0, 0, 16, 8, 'l').rect(0, 0, 16, 1, 'w').rect(0, 7, 16, 2, 'G').rect(2, 2, 3, 3, 'b').rect(7, 3, 5, 1, 'g').set(13, 2, 'r').set(15, 2, 'r').set(14, 3, 'r').set(13, 4, 'r').set(15, 4, 'r'));
  for (const f of [0, 1]) o.set(`p_app${f}`, new Pix(16, 16).rect(0, 0, 16, 9, f ? 'g' : 'b').rect(0, 0, 16, 1, 'w').rect(0, 8, 16, 2, f ? 'G' : 'B').rect(3, 3, 4, 3, f ? 'l' : 'c').rect(9, 3, 4, 3, f ? 'l' : 'y'));
  S('p_serra', 30, 30, p => {
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.ellipse(15 + Math.cos(a) * 10, 15 + Math.sin(a) * 10, 1.5 + i * 0.22, 1.5 + i * 0.22, i > 6 ? 'w' : i > 3 ? 'c' : 'C'); }
    p.ellipse(15, 15, 6, 6, 'm').ellipse(15, 15, 3, 3, 'r');
  });
  S('d_fone', 28, 24, p => p.box(5, 11, 18, 11, 'r', 'o', 'R').rect(9, 13, 10, 7, 'R').rect(3, 4, 22, 5, 'r').rect(3, 4, 22, 1, 'o').rect(3, 8, 5, 3, 'r').rect(20, 8, 5, 3, 'r').mat(11, 14, ['w.w.w', '.....', 'w.w.w', '.....', 'w.w.w']));
  S('d_monitor', 44, 40, p => p.box(2, 2, 40, 27, 'm', 'G', 'M').rect(5, 5, 34, 21, 'B').rect(5, 5, 34, 4, 'g').rect(35, 6, 2, 2, 'r').ellipse(22, 17, 6, 6, 'w').ellipse(22, 17, 5, 5, 'B').rect(21, 13, 2, 5, 'w').rect(21, 20, 2, 2, 'w').rect(19, 29, 6, 6, 'G').rect(12, 35, 20, 3, 'G'));
  for (const f of [0, 1]) S(`k_chave${f}`, 28, 32, p => p.box(3, 3, 22, 26, 'G', 'g', 'm').rect(8, 8, 12, 16, 'k').box(11, f ? 8 : 15, 6, 9, f ? 'n' : 'r', 'w', f ? 'N' : 'R').ellipse(6, 6, 1, 1, f ? 'n' : 'r'));
  S('i_F5', 22, 20, p => p.box(2, 2, 18, 16, 'l', 'w', 'g').rect(4, 4, 14, 10, 'w').mat(6, 5, ['bbb.bbb', 'b...b..', 'bb..bb.', 'b.....b', 'b...bb.']));
  // ---- TSPrint
  S('trabalho', 36, 36, p => { p.box(2, 2, 32, 32, 'l', 'w', 'g'); for (let i = 0; i < 6; i++) p.line(3, 6 + i * 5, 32, 4 + ((i * 7) % 5) + i * 5, i % 2 ? 'g' : 'w'); p.box(8, 11, 20, 12, 'r', 'o', 'R').mat(11, 14, ['www.w.w', 'w...w.w', 'ww...w.', 'w...w.w', 'www.w.w']).line(22, 26, 30, 31, 'G', 2); });
  S('travado', 60, 54, p => {
    p.box(8, 14, 48, 38, 'g', 'l', 'G').box(12, 4, 40, 12, 'G', 'g', 'm').rect(12, 24, 40, 12, 'k').rect(13, 44, 30, 4, 'm').ellipse(50, 19, 2, 2, 'r');
    p.box(1, 24, 20, 13, 'w', 'w', 'l').line(2, 27, 19, 33, 'g').line(4, 35, 18, 26, 'g').line(8, 24, 12, 37, 'l');
    p.rect(26, 27, 6, 6, 'y').rect(39, 27, 6, 6, 'y').rect(27, 29, 3, 3, 'k').rect(40, 29, 3, 3, 'k').line(25, 24, 32, 27, 'k', 2).line(46, 24, 39, 27, 'k', 2).rect(14, 17, 22, 3, 'm');
  });
  // ---- mini-chefe
  S('mini_balanceador', 56, 48, p => {
    p.line(28, 8, 28, 40, 'G', 5).line(6, 6, 50, 14, 'g', 3).box(1, 10, 16, 14, 'b', 'c', 'B').box(39, 18, 16, 16, 'v', 'l', 'V').rect(4, 13, 4, 3, 'n').rect(4, 18, 9, 1, 'k').rect(42, 22, 4, 3, 'r').rect(42, 28, 9, 1, 'k');
    p.box(18, 22, 20, 18, 'm', 'G', 'M').rect(20, 26, 6, 5, 'w').rect(30, 26, 6, 5, 'w').rect(23, 28, 3, 3, 'r').rect(30, 28, 3, 3, 'r').line(19, 23, 26, 26, 'k', 2).line(37, 23, 30, 26, 'k', 2).rect(23, 34, 10, 2, 'k').rect(12, 41, 32, 5, 'G');
  });
}
