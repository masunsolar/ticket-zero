import { Pix, type Sprites } from './pix';

/** Impressora genérica de escritório; cada modelo muda corpo, visor e boca. */
function printer(w: number, h: number, body: string, hi: string, lo: string, draw: (p: Pix) => void): Pix {
  const p = new Pix(w + 8, h + 4);
  p.box(4, 5, w, h - 3, body, hi, lo).rect(6, h + 2, 4, 1, 'k').rect(w - 2, h + 2, 4, 1, 'k');
  draw(p);
  return p.outline();
}
const eyes = (p: Pix, x: number, y: number, c = 'r'): void => { p.rect(x, y, 4, 4, 'k').rect(x + 6, y, 4, 4, 'k').rect(x + 2, y + 1, 2, 2, c).rect(x + 8, y + 1, 2, 2, c).line(x - 1, y - 2, x + 3, y, 'k').line(x + 10, y - 2, x + 7, y, 'k'); };

export function addObjects(o: Sprites): void {
  // ---- inimigos impressoras
  o.set('jato', printer(24, 18, 'l', 'w', 'g', p => { p.rect(8, 2, 14, 4, 'w').rect(7, 9, 18, 2, 'G'); eyes(p, 13, 11); p.rect(8, 17, 18, 2, 'k').rect(8, 6, 3, 2, 'c').rect(12, 6, 3, 2, 'p').rect(16, 6, 3, 2, 'y'); }));
  o.set('laser', printer(26, 23, 'G', 'g', 'm', p => { p.rect(7, 2, 18, 4, 'g').rect(8, 7, 20, 2, 'k'); eyes(p, 15, 11); p.rect(26, 9, 5, 5, 'k').rect(28, 10, 3, 3, 'r').rect(7, 19, 20, 4, 'm').rect(8, 20, 18, 1, 'k').rect(7, 11, 5, 4, 'N').rect(8, 12, 2, 1, 'n'); }));
  o.set('matricial', printer(28, 17, 't', 'w', 'T', p => { p.rect(6, 1, 24, 5, 'w'); for (let i = 7; i < 30; i += 3) p.set(i, 2, 'g'); p.rect(6, 7, 24, 3, 'k').rect(16, 7, 5, 3, 'g'); eyes(p, 17, 11); p.rect(28, 10, 4, 7, 'k').rect(29, 11, 3, 1, 'g').rect(29, 13, 3, 1, 'g').rect(29, 15, 3, 1, 'g'); }));
  o.set('offline0', printer(26, 23, 'm', 'G', 'M', p => { p.rect(8, 7, 20, 2, 'k').rect(14, 13, 5, 1, 'k').rect(21, 13, 5, 1, 'k').rect(7, 19, 20, 3, 'M').rect(7, 11, 4, 3, 'M'); }));
  o.set('offline1', printer(26, 23, 'v', 'g', 'V', p => { p.rect(8, 2, 16, 4, 'w').rect(8, 7, 20, 2, 'k'); eyes(p, 14, 11, 'y'); p.rect(8, 18, 20, 5, 'k'); for (let i = 9; i < 27; i += 4) p.rect(i, 18, 2, 2, 'w'); p.rect(7, 11, 4, 3, 'n'); }));
  for (const f of [0, 1]) {
    const d = new Pix(34, 20);
    d.rect(f ? 2 : 6, 2, f ? 12 : 4, 1, 'l').rect(f ? 20 : 24, 2, f ? 12 : 4, 1, 'l').rect(7, 3, 2, 4, 'G').rect(25, 3, 2, 4, 'G').box(6, 6, 22, 11, 'r', 'o', 'R').rect(11, 7, 12, 9, 'R').rect(12, 17, 10, 1, 'g');
    o.set(`drone${f}`, d.outline());
    const c = new Pix(26, 12);
    for (let i = 0; i < 18; i++) c.rect(2 + i, 7 + Math.round(Math.sin(i * 0.8 + f * Math.PI) * 2), 1, 3, i % 4 < 2 ? 'c' : 'C');
    c.rect(18, 4 + f, 6, 6, 'l').rect(22, 5 + f, 2, 1, 'y').rect(22, 7 + f, 2, 1, 'y').set(20, 5 + f, 'r');
    o.set(`cabo${f}`, c.outline());
  }
  o.set('email', new Pix(20, 15).box(2, 2, 16, 11, 'w', 'w', 'g').line(2, 2, 9, 8, 'g').line(17, 2, 10, 8, 'g').rect(4, 6, 3, 2, 'r').rect(13, 6, 3, 2, 'r').rect(7, 10, 6, 1, 'r').outline());
  o.set('caixote', new Pix(22, 21).box(1, 1, 20, 19, 't', 'w', 'T').rect(1, 9, 20, 2, 'T').rect(8, 1, 6, 19, 'y').rect(9, 4, 4, 3, 'w').outline());

  // ---- projéteis
  o.set('b_grampo', new Pix(12, 7).rect(1, 1, 10, 2, 'y').rect(3, 1, 8, 1, 'w').rect(1, 3, 2, 3, 'y').rect(9, 3, 2, 3, 'w').outline());
  o.set('b_tecla', new Pix(10, 10).box(1, 1, 8, 8, 'w', 'w', 'g').rect(3, 3, 4, 3, 'l').rect(4, 3, 1, 3, 'k').outline());
  o.set('b_ar', new Pix(12, 12).ellipse(6, 6, 4, 4, 'c').ellipse(6, 6, 3, 3, 'l').rect(5, 4, 2, 2, 'w').outline('C'));
  o.set('b_laser', new Pix(24, 6).rect(1, 1, 22, 4, 'r').rect(2, 2, 20, 2, 'w'));
  o.set('b_format', new Pix(16, 16).box(2, 2, 12, 12, 'j', 'b', 'J').rect(5, 2, 6, 4, 'l').rect(8, 3, 2, 2, 'k').rect(4, 8, 8, 5, 'w').rect(5, 9, 6, 1, 'r').rect(5, 11, 4, 1, 'g').outline());
  o.set('e_tinta', new Pix(11, 11).ellipse(5, 5, 4, 4, 'p').rect(3, 3, 2, 2, 'w').set(8, 8, 'P').outline('V'));
  o.set('e_flash', new Pix(15, 15).line(7, 0, 7, 14, 'y').line(0, 7, 14, 7, 'y').line(3, 3, 11, 11, 'y').line(11, 3, 3, 11, 'y').ellipse(7, 7, 3, 3, 'w'));
  o.set('e_rosa', new Pix(18, 18).ellipse(9, 9, 7, 7, 0xff70c0).ellipse(9, 9, 5, 5, 0xffc0e8).rect(5, 6, 8, 2, 'P').rect(5, 6, 2, 4, 'P').rect(11, 6, 2, 4, 'P').rect(7, 10, 4, 3, 'P').set(6, 4, 'w').outline(0x8a1a5a));
  o.set('e_pino', new Pix(11, 5).rect(1, 1, 9, 3, 'o').rect(1, 1, 9, 1, 'y'));
  o.set('e_papel', new Pix(13, 11).rect(1, 1, 11, 9, 'w').rect(3, 3, 7, 1, 'g').rect(3, 5, 7, 1, 'g').rect(3, 7, 4, 1, 'r').outline('m'));
  o.set('e_notebook', new Pix(20, 15).box(3, 1, 14, 9, 'G', 'g', 'm').rect(5, 3, 10, 5, 'b').rect(6, 4, 4, 1, 'w').rect(1, 10, 18, 3, 'g').rect(4, 11, 12, 1, 'k').outline());
  o.set('e_caixa', new Pix(18, 18).box(1, 1, 16, 16, 't', 'w', 'T').rect(7, 1, 4, 16, 'y').rect(3, 11, 3, 3, 'k').outline());
  o.set('e_celula', new Pix(16, 16).rect(0, 0, 16, 16, 'N').rect(1, 1, 14, 14, 'w').rect(1, 1, 14, 3, 'n').rect(3, 7, 9, 1, 'G').rect(3, 10, 6, 1, 'r').rect(3, 12, 8, 1, 'G'));
  o.set('e_data', new Pix(16, 17).rect(1, 2, 14, 14, 'w').rect(1, 2, 14, 4, 'r').rect(4, 0, 2, 3, 'G').rect(10, 0, 2, 3, 'G').rect(4, 8, 3, 1, 'k').rect(6, 8, 1, 6, 'k').rect(9, 8, 3, 1, 'k').rect(11, 8, 1, 6, 'k').rect(9, 11, 3, 1, 'k').outline());
  o.set('e_toner', new Pix(10, 14).ellipse(5, 8, 3, 4, 'M').line(5, 1, 5, 5, 'M', 2).rect(3, 7, 2, 2, 'g').outline('p'));
  o.set('e_choque', new Pix(15, 15).ellipse(7, 7, 4, 4, 'c').ellipse(7, 7, 2, 2, 'w').line(1, 2, 4, 5, 'y').line(13, 1, 10, 5, 'y').line(1, 13, 5, 10, 'y').line(13, 12, 10, 9, 'y'));
  o.set('e_onda', new Pix(18, 16).ellipse(9, 14, 8, 11, 'o').ellipse(9, 15, 6, 8, 'y').ellipse(9, 16, 3, 5, 'w'));

  // ---- itens: cápsula com letra (a letra vem embutida na arte)
  const L: Record<string, [string, string[]]> = {
    M: ['b', ['w...w', 'ww.ww', 'w.w.w', 'w...w', 'w...w']], S: ['C', ['.wwww', 'w....', '.www.', '....w', 'wwww.']],
    L: ['R', ['w....', 'w....', 'w....', 'w....', 'wwwww']], F: ['Y', ['wwwww', 'w....', 'www..', 'w....', 'w....']], R: ['V', ['wwww.', 'w...w', 'wwww.', 'w..w.', 'w...w']],
  };
  for (const [k, [c, m]] of Object.entries(L)) o.set(`i_${k}`, new Pix(20, 14).ellipse(10, 6, 8, 5, c).rect(4, 3, 3, 1, 'l').mat(8, 4, m).rect(5, 12, 10, 1, 'g').outline());

  // ---- peças de cenário com comportamento
  o.set('p_cadeira', new Pix(36, 36).box(2, 1, 32, 6, 'B', 'b', 'J').rect(16, 7, 4, 16, 'G').rect(17, 7, 1, 16, 'g').rect(6, 23, 24, 3, 'm').rect(6, 26, 4, 5, 'k').rect(26, 26, 4, 5, 'k').rect(16, 26, 4, 5, 'k').rect(7, 28, 2, 2, 'g').rect(27, 28, 2, 2, 'g').outline());
  o.set('p_metal', new Pix(16, 16).box(0, 0, 16, 7, 'g', 'w', 'G').rect(2, 3, 2, 1, 'k').rect(12, 3, 2, 1, 'k').rect(6, 7, 4, 2, 'm'));
  o.set('p_papel', new Pix(16, 16).rect(0, 0, 16, 6, 'w').rect(0, 5, 16, 1, 'g').rect(0, 6, 16, 1, 'm').rect(2, 2, 10, 1, 'l'));
  o.set('p_pistao', new Pix(16, 16).rect(5, 0, 6, 16, 'g').rect(5, 0, 1, 16, 'w').rect(10, 0, 1, 16, 'G'));
  const pr = new Pix(34, 18).box(1, 1, 32, 15, 'G', 'g', 'm');
  for (let i = 0; i < 32; i++) for (let j = 11; j < 16; j++) pr.set(1 + i, j, (i + j) % 8 < 4 ? 'y' : 'k');
  o.set('p_prensa', pr.outline());
  for (const f of [0, 1]) {
    const z = new Pix(16, 12);
    let y = 8;
    for (let i = 0; i < 16; i++) { const n = 5 + Math.round(4 * Math.sin(i * 1.9 + f * 2.4)); z.line(i, y, i, n, i % 3 ? 'y' : 'w'); y = n; }
    o.set(`p_raio${f}`, z);
    o.set(`p_fan${f}`, new Pix(32, 14).box(0, 6, 32, 8, 'G', 'g', 'm').rect(14, 3, 4, 4, 'k').rect(f ? 2 : 9, 2, f ? 28 : 14, 2, 'l').rect(3, 9, 26, 1, 'k').rect(3, 11, 26, 1, 'k'));
  }
  o.set('p_cabecote', new Pix(32, 18).box(2, 2, 28, 12, 'G', 'g', 'm').rect(4, 4, 5, 6, 'c').rect(10, 4, 5, 6, 'p').rect(16, 4, 5, 6, 'y').rect(22, 4, 5, 6, 'M').rect(11, 14, 10, 3, 'k').outline());
  // ---- armadilhas
  o.set('p_tomada', new Pix(14, 14).box(1, 1, 12, 12, 'l', 'w', 'g').rect(4, 5, 2, 3, 'k').rect(8, 5, 2, 3, 'k').rect(6, 9, 2, 2, 'k').outline());
  o.set('p_tampa', new Pix(24, 8).box(1, 1, 22, 6, 'm', 'G', 'k').rect(6, 3, 12, 2, 'k').rect(9, 3, 2, 2, 'c').rect(14, 3, 2, 2, 'c'));
  o.set('p_bobina', new Pix(22, 20).rect(2, 3, 18, 14, 'w').rect(2, 3, 18, 3, 'l').rect(2, 13, 18, 4, 'g').ellipse(17, 10, 4, 7, 'l').ellipse(17, 10, 2, 3, 'T').line(4, 8, 13, 8, 'l').line(4, 11, 13, 11, 'l').outline());
  o.set('p_racha', new Pix(16, 10).box(0, 0, 16, 9, 't', 'w', 'T').line(3, 0, 6, 4, 'D').line(6, 4, 4, 8, 'D').line(11, 0, 9, 5, 'D').line(9, 5, 13, 8, 'D'));
  o.set('p_torreta', new Pix(24, 20).box(1, 2, 18, 16, 'G', 'g', 'm').rect(3, 4, 12, 3, 'w').rect(4, 9, 3, 3, 'r').rect(9, 9, 3, 3, 'r').line(3, 8, 7, 9, 'k').line(13, 8, 9, 9, 'k').rect(16, 10, 7, 5, 'k').rect(17, 11, 6, 3, 'o').rect(4, 14, 10, 2, 'k').outline());
  o.set('p_gaveta', new Pix(8, 18).box(1, 1, 6, 16, 'g', 'w', 'G').rect(3, 6, 3, 6, 'k').rect(3, 6, 2, 5, 'y').outline());
  o.set('p_garra', new Pix(26, 22).box(8, 1, 10, 8, 'G', 'g', 'm').rect(11, 3, 4, 3, 'r').line(9, 9, 3, 13, 'l', 3).line(3, 13, 7, 19, 'l', 3).line(16, 9, 22, 13, 'l', 3).line(22, 13, 18, 19, 'l', 3).outline());
  for (const f of [0, 1]) {
    const q = new Pix(30, 42).box(1, 1, 28, 41, 'T', 't', 'D');
    if (f) q.rect(4, 4, 22, 38, 'k').rect(22, 4, 4, 38, 't').rect(6, 10, 14, 1, 'M'); else q.box(4, 4, 22, 37, 'H', 't', 'h').rect(8, 9, 14, 6, 'w').rect(9, 11, 12, 1, 'r').rect(9, 13, 8, 1, 'g').rect(21, 24, 3, 4, 'y');
    o.set(`p_porta${f}`, q.outline());
  }
  o.set('p_forro', new Pix(34, 12).box(1, 1, 32, 9, 'l', 'w', 'g').rect(5, 4, 2, 2, 'g').rect(12, 6, 2, 1, 'g').rect(20, 4, 2, 2, 'g').rect(27, 6, 2, 1, 'g').outline());
  o.set('p_laudos', new Pix(34, 18).box(3, 1, 28, 5, 'w', 'w', 'l').box(1, 6, 30, 5, 'w', 'w', 'g').box(4, 11, 28, 5, 'w', 'w', 'g').rect(6, 3, 14, 1, 'g').rect(4, 8, 18, 1, 'r').rect(8, 13, 16, 1, 'g').outline());
  o.set('p_toner', new Pix(34, 16).box(2, 2, 30, 11, 'M', 'G', 'k').rect(5, 5, 8, 5, 'c').rect(14, 5, 8, 5, 'p').rect(23, 5, 6, 5, 'y').rect(12, 13, 10, 2, 'g').outline());
  o.set('p_disquete', new Pix(18, 18).box(2, 2, 14, 14, 'y', 'w', 'Y').rect(5, 2, 7, 5, 'w').rect(9, 3, 2, 3, 'Y').rect(4, 9, 10, 7, 'w').rect(6, 11, 6, 1, 'o').rect(6, 13, 4, 1, 'o').outline());
  o.set('p_relogio', new Pix(18, 18).ellipse(9, 9, 7, 7, 'r').ellipse(9, 9, 5, 5, 'w').line(9, 9, 9, 5, 'k').line(9, 9, 12, 10, 'k').outline());
  for (const f of [0, 1]) o.set(`p_check${f}`, new Pix(26, 44).rect(4, 4, 3, 38, 'g').rect(4, 4, 1, 38, 'w').rect(2, 41, 8, 2, 'G').box(7, 5, 17, 13, f ? 'n' : 'G', f ? 'w' : 'g', f ? 'N' : 'm').mat(12, 8, f ? ['......w', '.....ww', 'w...ww.', 'ww.ww..', '.www...', '..w....'] : ['.www...', 'w...w..', '....w..', '..ww...', '.......', '..w....']).outline());
  o.set('ui_seta', new Pix(12, 12).mat(1, 1, ['....y.....', '....yy....', '....yyy...', 'yyyyyyyy..', 'yyyyyyyyy.', 'yyyyyyyy..', '....yyy...', '....yy....', '....y.....']).outline());
  o.set('i_C', new Pix(20, 16).ellipse(9, 14, 8, 1, 'l').rect(4, 5, 10, 8, 'w').rect(4, 5, 10, 2, 'h').rect(4, 7, 2, 6, 'l').rect(14, 7, 3, 1, 'l').rect(16, 8, 1, 2, 'l').rect(14, 10, 3, 1, 'l').set(7, 1, 'l').set(6, 2, 'l').set(7, 3, 'l').set(11, 1, 'l').set(10, 2, 'l').set(11, 3, 'l').outline());
  o.set('i_V', new Pix(16, 20).line(4, 1, 7, 5, 'b').line(11, 1, 8, 5, 'b').rect(6, 5, 4, 2, 'g').box(2, 7, 12, 12, 'w', 'w', 'l').rect(2, 7, 12, 2, 'r').rect(4, 10, 4, 4, 's').rect(4, 10, 4, 1, 'h').rect(3, 14, 6, 2, 'b').rect(10, 11, 3, 1, 'G').rect(10, 13, 3, 1, 'G').rect(4, 17, 8, 1, 'G').outline());
  // Latas: silhueta igual, desenho próprio. Raio verde = Monstrão; asinhas = Touro Alado.
  const can = (c: string, hi: string, lo: string, m: string[]): Pix => new Pix(14, 20).rect(3, 1, 8, 1, 'l').rect(2, 2, 10, 2, 'g').box(1, 4, 12, 13, c, hi, lo).rect(2, 17, 10, 1, 'g').rect(3, 18, 8, 1, 'G').mat(3, 6, m).outline();
  o.set('i_E', can('k', 'm', 'k', ['....nn..', '...nn...', '..nnnnn.', '....nn..', '...nn...', '..nn....', '..n.....']));
  o.set('i_A', can('l', 'w', 'g', ['b..rr..b', 'bb.rr.bb', '.bbrrbb.', '..brrb..', '...yy...', '..y..y..']));
  for (const f of [0, 1]) {
    // Asa de trás inteira e a ponta da outra, do lado de lá do corpo. Penas = linhas em leque.
    const a = new Pix(60, 44), up = f ? 1 : -1;
    for (let i = 0; i < 6; i++) a.line(28, 20, 5 + i * 4, 20 + up * (17 - i * (f ? 1 : 2)), i % 2 ? 'l' : 'w', 4);
    for (let i = 0; i < 3; i++) a.line(32, 20, 50 - i * 5, 20 + up * (13 - i), i % 2 ? 'w' : 'l', 3);
    o.set(`asa${f}`, a.outline('B'));
  }
  o.set('ui_cafe', new Pix(10, 10).rect(1, 3, 6, 6, 'w').rect(2, 3, 4, 1, 'h').rect(7, 4, 2, 3, 'l').set(3, 1, 'l').set(5, 1, 'l').outline());
  o.set('ui_vida', new Pix(12, 12).mat(1, 1, ['..hhhhhh..', '.hHHHhhhh.', 'hHhhhhhhhh', 'hhGGhhsshs', 'hGggGsswks', 'hGggGsswks', '.hGGssssss', '..GssssssS', '..gGGggSS.', '...sssS...']).outline());
  o.set('px', new Pix(4, 4).rect(0, 0, 4, 4, 0xffffff));

  // ---- decoração
  const D = (k: string, w: number, h: number, f: (p: Pix) => void): void => { const p = new Pix(w, h); f(p); o.set(`d_${k}`, p.outline(0x241f33)); };
  D('mesa', 58, 34, p => { p.rect(1, 14, 56, 4, 'T').rect(1, 14, 56, 1, 't').rect(4, 18, 3, 15, 'D').rect(51, 18, 3, 15, 'D').rect(36, 18, 15, 11, 'D').rect(42, 22, 4, 1, 't').box(10, 1, 16, 11, 'm', 'G', 'M').rect(12, 3, 12, 7, 'C').rect(13, 4, 6, 1, 'c').rect(16, 12, 4, 2, 'm').rect(30, 11, 5, 3, 'l').rect(38, 9, 4, 5, 'R'); });
  D('mesa2', 58, 34, p => { p.rect(1, 14, 56, 4, 'T').rect(1, 14, 56, 1, 't').rect(4, 18, 3, 15, 'D').rect(51, 18, 3, 15, 'D').box(30, 1, 16, 11, 'm', 'G', 'M').rect(32, 3, 12, 7, 'B').rect(34, 5, 8, 1, 'w').rect(36, 7, 4, 1, 'w').rect(36, 12, 4, 2, 'm').rect(8, 9, 12, 5, 'l').rect(8, 11, 12, 1, 'g'); });
  D('planta', 22, 36, p => { p.rect(6, 25, 10, 10, 'R').rect(5, 24, 12, 3, 'r'); for (const [x, y] of [[2, 8], [7, 3], [14, 3], [19, 9], [4, 16], [18, 16]]) p.line(11, 25, x, y, 'N', 2).ellipse(x, y, 2, 3, 'n'); });
  D('bebedouro', 18, 40, p => { p.rect(5, 2, 8, 11, 'c').rect(6, 3, 2, 9, 'l').box(3, 13, 12, 26, 'l', 'w', 'g').rect(6, 18, 6, 4, 'G').rect(5, 24, 8, 1, 'g'); });
  D('caixas', 38, 32, p => { p.box(1, 15, 17, 16, 't', 'w', 'T').box(19, 15, 17, 16, 't', 'w', 'T').box(9, 1, 18, 14, 't', 'w', 'T').rect(16, 1, 4, 14, 'y').rect(8, 15, 3, 16, 'y').rect(26, 15, 3, 16, 'y'); });
  D('estante', 46, 62, p => { p.rect(1, 1, 3, 60, 'G').rect(42, 1, 3, 60, 'G'); for (const y of [15, 35, 57]) { p.rect(1, y, 44, 3, 'g'); for (let i = 0; i < 4; i++) p.rect(6 + i * 9, y - 9 - ((i * 7 + y) % 4), 7, 9 + ((i * 7 + y) % 4), ['w', 'l', 't', 'w'][(i + y) % 4]); } });
  D('rack', 34, 64, p => { p.box(1, 1, 32, 62, 'M', 'm', 'k'); for (let y = 5; y < 58; y += 7) { p.rect(4, y, 26, 5, 'k').rect(6, y + 2, 12, 1, 'm'); p.set(22, y + 1, 'n').set(25, y + 3, y % 3 ? 'n' : 'o').set(27, y + 1, 'c'); } });
  D('poltrona', 32, 34, p => { p.box(7, 1, 18, 20, 'R', 'r', 'k').rect(3, 16, 26, 7, 'R').rect(3, 16, 26, 1, 'r').rect(14, 23, 4, 6, 'g').rect(6, 29, 20, 3, 'G'); });
  D('quadro', 44, 30, p => { p.box(1, 1, 42, 28, 'T', 't', 'D').rect(4, 4, 36, 22, 'l').line(7, 9, 15, 13, 'r', 2).line(15, 13, 24, 15, 'r', 2).line(24, 15, 36, 23, 'r', 2); });
  D('cartaz', 26, 34, p => { p.rect(1, 1, 24, 32, 'y').rect(1, 1, 24, 7, 'r').rect(4, 3, 18, 2, 'w').ellipse(13, 17, 6, 6, 'w').rect(12, 13, 2, 5, 'k').rect(12, 20, 2, 2, 'k').rect(4, 26, 18, 1, 'k').rect(4, 29, 14, 1, 'k'); });
  D('senha', 52, 28, p => { p.box(1, 1, 50, 26, 'M', 'G', 'k').rect(4, 4, 44, 6, 'R').rect(4, 12, 44, 12, 'k'); });
  D('janela', 50, 46, p => { p.rect(1, 1, 48, 44, 'g').rect(4, 4, 42, 38, 0xf0a050).rect(4, 22, 42, 20, 0xc05a60).ellipse(32, 24, 6, 6, 'y').rect(4, 32, 42, 10, 'J'); for (let i = 5; i < 44; i += 7) p.rect(i, 26 + ((i * 5) % 7), 5, 16, 'J').set(i + 2, 34, 'y'); p.rect(24, 1, 2, 44, 'g'); });
  D('rolo', 40, 22, p => { p.ellipse(20, 11, 18, 9, 'G').ellipse(20, 11, 14, 6, 'g').ellipse(20, 11, 4, 3, 'k'); });
  D('cartucho', 24, 40, p => { p.box(1, 1, 22, 38, 'M', 'G', 'k').rect(4, 12, 16, 22, 'p').rect(4, 12, 3, 22, 'w').rect(5, 4, 14, 4, 'l'); });
  D('cartucho2', 24, 40, p => { p.box(1, 1, 22, 38, 'M', 'G', 'k').rect(4, 20, 16, 14, 'c').rect(4, 20, 3, 14, 'w').rect(5, 4, 14, 4, 'l'); });
}
