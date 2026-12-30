import { Pix, type Sprites } from './pix';

/** Peças dos ataques novos das fases de chefe. */
export function addFuria(o: Sprites): void {
  o.set('l_maca', new Pix(46, 26).box(3, 9, 38, 6, 'w', 'w', 'l').rect(3, 14, 38, 2, 'g').ellipse(9, 7, 4, 3, 's').box(14, 5, 24, 6, 'c', 'w', 'C').rect(23, 6, 6, 2, 'r').rect(25, 4, 2, 6, 'r')
    .line(8, 16, 14, 21, 'G').line(36, 16, 30, 21, 'G').ellipse(10, 22, 2, 2, 'k').ellipse(34, 22, 2, 2, 'k').rect(41, 6, 2, 8, 'g').outline());
  // "Boi" da boiada: um telefone de disco com chifre.
  o.set('l_boi', new Pix(38, 28).box(8, 10, 24, 13, 'r', 'o', 'R').ellipse(20, 16, 5, 5, 'w').ellipse(20, 16, 2, 2, 'k').line(6, 9, 32, 9, 'R', 4).line(3, 3, 7, 8, 'w', 2).line(1, 1, 3, 4, 'l').line(35, 3, 31, 8, 'w', 2).line(37, 1, 35, 4, 'l')
    .rect(10, 23, 4, 4, 'D').rect(26, 23, 4, 4, 'D').rect(10, 12, 3, 2, 'k').rect(27, 12, 3, 2, 'k').outline());
  const L: Record<string, string[]> = {
    P: ['kkkk.', 'k...k', 'k...k', 'kkkk.', 'k....', 'k....', 'k....'], C: ['.kkkk', 'k....', 'k....', 'k....', 'k....', 'k....', '.kkkk'],
    L: ['k....', 'k....', 'k....', 'k....', 'k....', 'k....', 'kkkkk'], O: ['.kkk.', 'k...k', 'k...k', 'k...k', 'k...k', 'k...k', '.kkk.'],
    A: ['.kkk.', 'k...k', 'k...k', 'kkkkk', 'k...k', 'k...k', 'k...k'], D: ['kkkk.', 'k...k', 'k...k', 'k...k', 'k...k', 'k...k', 'kkkk.'],
  };
  for (const [c, rows] of Object.entries(L)) o.set(`letra_${c}`, new Pix(28, 28).box(1, 1, 26, 26, 'n', 'w', 'N').blit(new Pix(5, 7).mat(0, 0, rows).scale(3), 7, 4).outline());
}
