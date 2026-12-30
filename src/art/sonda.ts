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
  S('copia', 28, 24, p => p.box(2, 8, 24, 14, 'l', 'w', 'g').box(6, 2, 16, 8, 'w', 'w', 'l').rect(6, 12, 4, 4, 'k').rect(16, 12, 4, 4, 'k').rect(7, 13, 2, 2, 'r').rect(17, 13, 2, 2, 'r').rect(7, 19, 14, 1, 'k'));
  S('e_pacote', 16, 16, p => p.box(2, 2, 12, 12, 'c', 'w', 'C').rect(7, 2, 2, 12, 'w').rect(2, 7, 12, 2, 'w'));
  // ---- chefe, forma 1
  S('sonda_corpo', 100, 138, p => {
    p.box(6, 4, 88, 132, 'm', 'G', 'M').box(12, 10, 76, 40, 'G', 'g', 'm').rect(12, 62, 76, 16, 'k');
    for (let i = 0; i < 4; i++) { p.box(12, 84 + i * 12, 76, 9, 'G', 'g', 'M'); for (let k = 0; k < 9; k++) p.rect(17 + k * 6, 87 + i * 12, 3, 3, 'k'); p.rect(78, 87 + i * 12, 3, 3, i % 2 ? 'n' : 'y'); }
    p.line(16, 18, 40, 24, 'k', 3).line(84, 18, 60, 24, 'k', 3).rect(30, 54, 40, 4, 'k'); for (let i = 0; i < 6; i++) p.rect(32 + i * 6, 54, 3, 2, 'w');
    p.line(94, 30, 98, 60, 'b', 2).line(94, 80, 98, 120, 'r', 2);
  });
  S('sonda_olho', 26, 26, p => p.ellipse(13, 13, 11, 11, 'w').line(4, 8, 8, 11, 'r').line(22, 18, 18, 15, 'r'));
  for (const f of [0, 1, 2]) S(`sonda_led${f}`, 26, 28, p => p.box(2, 2, 22, 24, 'G', 'g', 'm').ellipse(13, 14, 7, 7, 'k').ellipse(13, 14, 6, 6, f === 1 ? 'r' : f ? 'n' : 'M').rect(9, 10, 3, 3, f ? 'w' : 'G'));
  S('sonda_cabo', 22, 64, p => { for (let i = 0; i < 8; i++) p.line(11 + (i % 2 ? 3 : -3), 62 - i * 6, 11 + (i % 2 ? -3 : 3), 56 - i * 6, 'b', 5).line(10 + (i % 2 ? 3 : -3), 62 - i * 6, 10 + (i % 2 ? -3 : 3), 56 - i * 6, 'c', 1); p.box(4, 5, 14, 11, 'y', 'w', 'o').rect(6, 2, 3, 4, 'l').rect(13, 2, 3, 4, 'l'); });
  // ---- chefe, forma 2
  for (const f of [0, 1]) S(`tsprint${f}`, 132, 104, p => {
    p.box(36, 26, 86, 66, 'l', 'w', 'g').box(44, 8, 70, 20, 'g', 'l', 'G').rect(50, 4, 56, 8, 'w').rect(44, 66, 70, 4, 'g');
    p.rect(42, 34, 60, 20, 'k').rect(49, 38, 13, 11, f ? 'o' : 'r').rect(80, 38, 13, 11, f ? 'o' : 'r').rect(52, 42, 5, 5, 'k').rect(83, 42, 5, 5, 'k').line(44, 34, 64, 40, 'l', 3).line(100, 34, 78, 40, 'l', 3);
    p.ellipse(112, 40, 3, 3, 'n').ellipse(112, 50, 3, 3, 'r').rect(40, 92, 14, 9, 'G').rect(104, 92, 14, 9, 'G');
    if (f) p.rect(34, 68, 14, 22, 'k').box(8, 74, 34, 14, 'g', 'l', 'G').rect(12, 70, 26, 6, 'w').rect(15, 72, 18, 1, 'g').rect(12, 80, 24, 3, 'r');
    else { p.rect(42, 72, 40, 14, 'k'); for (let i = 0; i < 6; i++) p.rect(44 + i * 6, 72, 4, 4, 'w').rect(47 + i * 6, 82, 4, 4, 'w'); }
  });
  // ---- retratos
  const ret = (k: string, bg: string, f: (p: Pix) => void): void => { const p = new Pix(48, 48).rect(0, 0, 48, 48, bg); f(p); o.set(k, p); };
  ret('ret_sonda', 'B', p => p.box(5, 4, 38, 42, 'm', 'G', 'M').ellipse(16, 18, 7, 7, 'w').ellipse(32, 18, 7, 7, 'w').rect(15, 18, 4, 4, 'k').rect(30, 18, 4, 4, 'k').line(7, 9, 20, 13, 'k', 2).line(41, 9, 28, 13, 'k', 2).rect(12, 31, 24, 4, 'k').rect(9, 39, 5, 3, 'r').rect(17, 39, 5, 3, 'r').rect(25, 39, 5, 3, 'r').rect(33, 39, 5, 3, 'y'));
  ret('ret_tsprint', 'V', p => { p.box(4, 9, 40, 36, 'l', 'w', 'g').rect(10, 3, 28, 8, 'w').rect(8, 15, 32, 11, 'k').rect(12, 17, 8, 7, 'r').rect(28, 17, 8, 7, 'r').rect(9, 31, 30, 9, 'k'); for (let i = 0; i < 5; i++) p.rect(11 + i * 6, 31, 3, 3, 'w').rect(13 + i * 6, 37, 3, 3, 'w'); });
  // ---- mini-chefe
  S('mini_balanceador', 56, 48, p => {
    p.line(28, 8, 28, 40, 'G', 5).line(6, 6, 50, 14, 'g', 3).box(1, 10, 16, 14, 'b', 'c', 'B').box(39, 18, 16, 16, 'v', 'l', 'V').rect(4, 13, 4, 3, 'n').rect(4, 18, 9, 1, 'k').rect(42, 22, 4, 3, 'r').rect(42, 28, 9, 1, 'k');
    p.box(18, 22, 20, 18, 'm', 'G', 'M').rect(20, 26, 6, 5, 'w').rect(30, 26, 6, 5, 'w').rect(23, 28, 3, 3, 'r').rect(30, 28, 3, 3, 'r').line(19, 23, 26, 26, 'k', 2).line(37, 23, 30, 26, 'k', 2).rect(23, 34, 10, 2, 'k').rect(12, 41, 32, 5, 'G');
  });
}
