/** Naik 1 oktaf dari layout dasar C3–F4 → C4–F5 */
export const PIANO_OCTAVE_SHIFT = 12;

/** QWERTY piano C4–F5 (layout standar virtual piano, +1 oktaf) */
export const PIANO_KEY_MIDI: Record<string, number> = {
  a: 60, w: 61, s: 62, e: 63, d: 64,
  f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71,
  k: 72, o: 73, l: 74, p: 75, ';': 76, "'": 77,
};

export const PIANO_WHITE_KEYS = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"] as const;

/** afterWhite = indeks tuts putih di kiri gap (C# setelah C, dll.) */
export const PIANO_BLACK_KEYS: { key: string; afterWhite: number }[] = [
  { key: 'w', afterWhite: 0 },
  { key: 'e', afterWhite: 1 },
  { key: 't', afterWhite: 3 },
  { key: 'y', afterWhite: 4 },
  { key: 'u', afterWhite: 5 },
  { key: 'o', afterWhite: 7 },
  { key: 'p', afterWhite: 8 },
];

/** Fallback lewat event.code (lebih stabil untuk ; dan ') */
export const PIANO_KEY_CODES: Record<string, string> = {
  KeyA: 'a', KeyW: 'w', KeyS: 's', KeyE: 'e', KeyD: 'd',
  KeyF: 'f', KeyT: 't', KeyG: 'g', KeyY: 'y', KeyH: 'h', KeyU: 'u', KeyJ: 'j',
  KeyK: 'k', KeyO: 'o', KeyL: 'l', KeyP: 'p',
  Semicolon: ';', Quote: "'",
};

export function normalizePianoKey(raw: string, code?: string): string | null {
  const k = raw.length === 1 ? raw.toLowerCase() : raw.toLowerCase();
  if (k in PIANO_KEY_MIDI) return k;
  if (code && code in PIANO_KEY_CODES) return PIANO_KEY_CODES[code];
  return null;
}

export function pianoKeyLabel(key: string): string {
  if (key === ';') return ';';
  if (key === "'") return "'";
  return key.toUpperCase();
}
