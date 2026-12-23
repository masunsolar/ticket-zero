import type { Song } from './synth';

/** Trilha original, escrita em graus de escala (ver synth.ts). */
export const SONGS = {
  titulo: { bpm: 132, root: 57, scale: 'menor', chords: '1674', bass: '1.1_8.1_1.1_5.7_'.replace(/8/g, 'a'), drums: 'k.h.s.hkk.h.s.hh', arp: true,
    lead: ['5...3.4.5...a...', 'b...a.7.6.......', '7...6.5.4...2...', '3.4.5.4.3.2.1...', '5...3.4.5...a...', 'c...b.a.b.......', 'a...7.6.5...7...', 'a.......________'] },
  fase1: { bpm: 150, root: 57, scale: 'menor', chords: '11663377', bass: '1_1a1_1a1_1a5_7a', drums: 'k.hhs.hkk.hhs.hh', arp: true,
    lead: ['1.3.5...4.3.5...', '5.4.3.1.3.......', '6.a.a...7.6.5...', '4.5.6.5.4.......', '3.5.7...6.5.7...', '7.6.5.3.5.......', '7.b.b...a.7.5...', '7...5...7...a...'] },
  fase2: { bpm: 126, root: 52, scale: 'frigio', chords: '11221177', bass: '1..1..1.a..1..5.', drums: 'k..ks..hk.k.s.h.',
    lead: ['1...1.2.3...2...', '1.......________', '2...2.3.4...3...', '2.......5...4...', '3...3.4.5...7...', '5...4...3...1...', '7...6...5...4...', '3...2...1.......'], duty: 0.5 },
  fase3: { bpm: 140, root: 59, scale: 'menor', chords: '14651465', bass: 'a_1_a_1_5_1_7_1_', drums: 'k.h.k.hsk.h.k.hs', arp: true,
    lead: ['a...5...a...b...', 'c.....b.a.......', '6...a...6...5...', '5.......7.a.b...', 'e...d...c...b...', 'c.....d.c...a...', 'a...b...a...6...', '5.......________'], duty: 0.125 },
  fase4: { bpm: 162, root: 55, scale: 'menor', chords: '15146155', bass: '1.5.1.5.a.5.1.5.', drums: 'khshkhshkhshkssh',
    lead: ['1.1.5.5.4.3.4...', '5.7.5.4.2.......', '1.1.5.5.a.7.a...', 'b.a.7.5.4.......', '6.6.a.a.b.a.6...', '5.3.1.3.5...a...', '5.7.b.a.7.5.4.2.', '5...5...7...7...'] },
  fase5: { bpm: 154, root: 53, scale: 'frigio', chords: '11226677', bass: '11a111a111a15151', drums: 'k.khs.khk.khs.ss', arp: true,
    lead: ['1...2.1.5.......', '4.3.2.3.1.......', '2...3.2.6.......', '5.4.3.4.2.......', 'a...b.a.6.......', 'c.b.a.b.a.......', 'b...a...7...6...', '5...4...3...2...'], duty: 0.5 },
  lab: { bpm: 138, root: 58, scale: 'menor', chords: '14671463', bass: '1..a1..a5..a1.7.', drums: 'k.h.s.h.k.hks.hh', arp: true,
    lead: ['5.a.5.3.1...3...', '4...6...5.......', '6.b.6.4.3...4...', '7...5...a.......', '5.a.5.3.1...5...', 'a.b.c.b.a...6...', '5.4.3.2.1...2...', '3.....5.________'], duty: 0.125 },
  cliente: { bpm: 178, root: 55, scale: 'menor', chords: '11661177', bass: '1a.11a.1a1.a15.5', drums: 'k.hsk.hsk.hskkss', arp: true,
    lead: ['5.5.5...4.3.4...', '5.5.5...a.7.5...', '6.6.6...a.b.a...', '6.5.4.3.4.......', 'a.a.a...b.a.b...', 'c.b.a.7.5...3...', '7.7.b...a.7.5...', '2.3.4.5.7.a.b...'], duty: 0.25 },
  chefe: { bpm: 172, root: 52, scale: 'frigio', chords: '11112277', bass: '1.11a.111.11b.a.', drums: 'k.hks.hkk.kks.hs', arp: true,
    lead: ['1.1.1...2.1.7...', '1.1.1...5.4.3...', 'a.a.a...b.a.7...', 'a.7.5.4.3.2.1...', '2.2.2...3.2.6...', '2.3.4.5.6...4...', '7.7.7...a.7.5...', '7.a.b.c.b.a.7.5.'] },
  final: { bpm: 184, root: 50, scale: 'frigio', chords: '12172167', bass: '1a1a1a1a1a1a5b5b', drums: 'k.ksk.ksk.kskkss', arp: true,
    lead: ['a...a.b.c...b...', 'b...6...4.......', 'a...c...e...c...', 'd.c.b.a.b.......', 'b...b.c.d...c...', 'a...5...1.......', 'f...e...d...c...', 'b.c.b.a.7.a.b...'], duty: 0.5 },
  cena: { bpm: 92, root: 57, scale: 'menor', chords: '1465', bass: '1.......5.......', drums: '....h.......h...', arp: true,
    lead: ['5.......3...4...', '6.......4.......', 'a.....7.6...5...', '5...............'], duty: 0.5 },
  creditos: { bpm: 128, root: 60, scale: 'maior', chords: '15641545', bass: '1..1a..15..5a.1.', drums: 'k.h.s.h.k.hks.hh', arp: true,
    lead: ['5...3...5...a...', '7.....6.5.......', '6...a...c...b...', 'a.....6.4.......', '5...3...5...c...', 'b.....a.7...5...', '6...7...a...b...', 'a.......________'] },
  fim: { bpm: 80, root: 57, scale: 'menor', chords: '16', bass: '1.......5.......', drums: 'k...............',
    lead: ['5...4...3...2...', '1...............'], duty: 0.5 },
} satisfies Record<string, Song>;
export type SongId = keyof typeof SONGS;
