import { PIANO_KEY_MIDI } from './pianoLayout';

export { PIANO_KEY_MIDI };

export type ChordLevel = 1 | 2 | 3 | 4;

export type ChordData = {
  notes: number[];
  keys: string[];
  label: string;
  level: ChordLevel;
};

/**
 * Keyboard C4–F5:
 *  Putih: A C4  S D4  D E4  F F4  G G4  H A4  J B4  K C5  L D5  ; E5  ' F5
 *  Hitam: W C#4 E D#4 T F#4 Y G#4 U A#4 O C#5 P D#5
 *
 * Voicing ascending dalam rentang keyboard (nada > 77 dipetakan ke oktaf yang tersedia).
 */
export const CHORDS: Record<string, ChordData> = {
  // ══ Level 1 — Kenalan: C G Am F ═══════════════════════════════════════
  C:  { notes: [60, 64, 67],     keys: ['a', 'd', 'g'],     label: 'C Major',  level: 1 },
  G:  { notes: [67, 71, 74],     keys: ['g', 'j', 'l'],     label: 'G Major',  level: 1 },
  Am: { notes: [69, 72, 76],     keys: ['h', 'k', ';'],     label: 'A Minor',  level: 1 },
  F:  { notes: [65, 69, 72],     keys: ['f', 'h', 'k'],     label: 'F Major',  level: 1 },

  // ══ Level 2 — Ekspansi: 7 triad C Mayor + 12 Major + Bbm ═══════════════
  Dm:   { notes: [62, 65, 69],     keys: ['s', 'f', 'h'],     label: 'D Minor',       level: 2 },
  Em:   { notes: [64, 67, 71],     keys: ['d', 'g', 'j'],     label: 'E Minor',       level: 2 },
  Bdim: { notes: [71, 74, 77],     keys: ['j', 'l', "'"],     label: 'B Diminished',  level: 2 },
  Db:   { notes: [61, 65, 68],     keys: ['w', 'f', 'y'],     label: 'D♭ Major',      level: 2 },
  D:    { notes: [62, 66, 69],     keys: ['s', 't', 'h'],     label: 'D Major',       level: 2 },
  Eb:   { notes: [63, 67, 70],     keys: ['e', 'g', 'u'],     label: 'E♭ Major',      level: 2 },
  E:    { notes: [64, 68, 71],     keys: ['d', 'y', 'j'],     label: 'E Major',       level: 2 },
  Gb:   { notes: [66, 70, 73],     keys: ['t', 'u', 'o'],     label: 'G♭ Major',      level: 2 },
  Ab:   { notes: [68, 72, 75],     keys: ['y', 'k', 'p'],     label: 'A♭ Major',      level: 2 },
  A:    { notes: [69, 73, 76],     keys: ['h', 'o', ';'],     label: 'A Major',       level: 2 },
  Bb:   { notes: [70, 74, 77],     keys: ['u', 'l', "'"],     label: 'B♭ Major',      level: 2 },
  Bbm:  { notes: [70, 73, 77],     keys: ['u', 'o', "'"],     label: 'B♭ Minor',      level: 2 },
  B:    { notes: [71, 75, 66],     keys: ['j', 'p', 't'],     label: 'B Major',       level: 2 },

  // ══ Level 3 — Warna: minor + 7th ═════════════════════════════════════
  Cm:     { notes: [60, 63, 67],     keys: ['a', 'e', 'g'],     label: 'C Minor',          level: 3 },
  'C#m':  { notes: [61, 64, 68],     keys: ['w', 'd', 'y'],     label: 'C♯ Minor',         level: 3 },
  'D#m':  { notes: [63, 66, 70],     keys: ['e', 't', 'u'],     label: 'E♭ Minor',         level: 3 },
  Fm:     { notes: [65, 68, 72],     keys: ['f', 'u', 'k'],     label: 'F Minor',          level: 3 },
  'F#m':  { notes: [66, 69, 73],     keys: ['t', 'h', 'o'],     label: 'F♯ Minor',         level: 3 },
  Gm:     { notes: [67, 70, 74],     keys: ['g', 'u', 'l'],     label: 'G Minor',          level: 3 },
  'G#m':  { notes: [68, 71, 75],     keys: ['y', 'j', 'p'],     label: 'G♯ Minor',         level: 3 },
  Bm:     { notes: [71, 74, 66],     keys: ['j', 'l', 't'],     label: 'B Minor',          level: 3 },
  Cmaj7:  { notes: [60, 64, 67, 71], keys: ['a', 'd', 'g', 'j'], label: 'C Major 7',       level: 3 },
  Dm7:    { notes: [62, 65, 69, 72], keys: ['s', 'f', 'h', 'k'], label: 'D Minor 7',        level: 3 },
  Em7:    { notes: [64, 67, 71, 74], keys: ['d', 'g', 'j', 'l'], label: 'E Minor 7',        level: 3 },
  Fmaj7:  { notes: [65, 69, 72, 76], keys: ['f', 'h', 'k', ';'], label: 'F Major 7',        level: 3 },
  Gmaj7:  { notes: [67, 71, 74, 66], keys: ['g', 'j', 'l', 't'], label: 'G Major 7',        level: 3 },
  Amaj7:  { notes: [69, 73, 76, 68], keys: ['h', 'o', ';', 'y'], label: 'A Major 7',        level: 3 },
  Dmaj7:  { notes: [62, 66, 69, 73], keys: ['s', 't', 'h', 'o'], label: 'D Major 7',        level: 3 },
  G7:     { notes: [67, 71, 74, 77], keys: ['g', 'j', 'l', "'"], label: 'G Dominant 7',     level: 3 },
  Am7:    { notes: [69, 72, 76, 67], keys: ['h', 'k', ';', 'g'], label: 'A Minor 7',        level: 3 },
  Bm7b5:  { notes: [71, 74, 77, 69], keys: ['j', 'l', "'", 'h'], label: 'B Half-Dim 7',    level: 3 },
  C7:     { notes: [60, 64, 67, 70], keys: ['a', 'd', 'g', 'u'], label: 'C Dominant 7',     level: 3 },
  D7:     { notes: [62, 66, 69, 72], keys: ['s', 't', 'h', 'k'], label: 'D Dominant 7',     level: 3 },
  E7:     { notes: [64, 68, 71, 74], keys: ['d', 'y', 'j', 'l'], label: 'E Dominant 7',     level: 3 },
  F7:     { notes: [65, 69, 72, 75], keys: ['f', 'h', 'k', 'p'], label: 'F Dominant 7',     level: 3 },
  A7:     { notes: [69, 73, 76, 67], keys: ['h', 'o', ';', 'g'], label: 'A Dominant 7',     level: 3 },
  B7:     { notes: [71, 75, 66, 69], keys: ['j', 'p', 't', 'h'], label: 'B Dominant 7',     level: 3 },

  // ══ Level 4 — Pro: sus, add9, inversions ═════════════════════════════
  Csus2:  { notes: [60, 62, 67],     keys: ['a', 's', 'g'],     label: 'C Sus2',           level: 4 },
  Csus4:  { notes: [60, 65, 67],     keys: ['a', 'f', 'g'],     label: 'C Sus4',           level: 4 },
  Gsus4:  { notes: [67, 72, 74],     keys: ['g', 'k', 'l'],     label: 'G Sus4',           level: 4 },
  Fsus2:  { notes: [65, 67, 72],     keys: ['f', 'g', 'k'],     label: 'F Sus2',           level: 4 },
  Dsus4:  { notes: [62, 67, 69],     keys: ['s', 'g', 'h'],     label: 'D Sus4',           level: 4 },
  Asus2:  { notes: [69, 71, 76],     keys: ['h', 'j', ';'],     label: 'A Sus2',           level: 4 },
  Asus4:  { notes: [69, 74, 76],     keys: ['h', 'l', ';'],     label: 'A Sus4',           level: 4 },
  Esus4:  { notes: [64, 69, 71],     keys: ['d', 'h', 'j'],     label: 'E Sus4',           level: 4 },
  Cadd9:  { notes: [60, 64, 67, 62], keys: ['a', 'd', 'g', 's'], label: 'C Add9',          level: 4 },
  Gadd9:  { notes: [67, 71, 74, 69], keys: ['g', 'j', 'l', 'h'], label: 'G Add9',          level: 4 },
  Fadd9:  { notes: [65, 69, 72, 67], keys: ['f', 'h', 'k', 'g'], label: 'F Add9',          level: 4 },
  Amadd9: { notes: [69, 72, 76, 71], keys: ['h', 'k', ';', 'j'], label: 'Am Add9',          level: 4 },
  'C/E':  { notes: [64, 67, 72],     keys: ['d', 'g', 'k'],     label: 'C / E (1st inv)',  level: 4 },
  'C/G':  { notes: [67, 72, 76],     keys: ['g', 'k', ';'],     label: 'C / G (2nd inv)',  level: 4 },
  'Am/C': { notes: [60, 64, 69],     keys: ['a', 'd', 'h'],     label: 'Am / C',           level: 4 },
  'F/A':  { notes: [69, 72, 77],     keys: ['h', 'k', "'"],     label: 'F / A (2nd inv)',  level: 4 },
  'D/F#': { notes: [66, 69, 74],     keys: ['t', 'h', 'l'],     label: 'D / F♯ (1st inv)', level: 4 },
};

export const LEVEL_COUNT = 4 as const;

export const LEVELS = {
  1: {
    chords: ['C', 'G', 'Am', 'F'],
    speed: 180,
    label: 'Kenalan',
    tagline: 'C · G · Am · F — 4 akor legendaris',
  },
  2: {
    chords: [
      'C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim',
      'Db', 'D', 'Eb', 'E', 'Gb', 'Ab', 'A', 'Bb', 'Bbm', 'B',
    ],
    speed: 240,
    label: 'Ekspansi',
    tagline: '7 triad C Mayor + 12 Major semua root',
  },
  3: {
    chords: [
      'Cm', 'C#m', 'Dm', 'D#m', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Bm',
      'Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'Gmaj7', 'Amaj7', 'Dmaj7',
      'G7', 'Am7', 'Bm7b5', 'C7', 'D7', 'E7', 'F7', 'A7', 'B7',
    ],
    speed: 300,
    label: 'Warna',
    tagline: 'Minor + 7th — musik terasa lebih dalam',
  },
  4: {
    chords: [
      'Csus2', 'Csus4', 'Gsus4', 'Fsus2', 'Dsus4', 'Asus2', 'Asus4', 'Esus4',
      'Cadd9', 'Gadd9', 'Fadd9', 'Amadd9',
      'C/E', 'C/G', 'Am/C', 'F/A', 'D/F#',
    ],
    speed: 360,
    label: 'Pro',
    tagline: 'Sus · Add9 · Inversions — finishing modern',
  },
} as const;

/** Semua level id (1–4) */
export const ALL_LEVEL_IDS = [1, 2, 3, 4] as const;
