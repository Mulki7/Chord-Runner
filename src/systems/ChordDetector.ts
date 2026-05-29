import { CHORDS } from '../data/chords';

export class ChordDetector {
  /** Apakah input cocok dengan akor tertentu (untuk validasi rintangan di depan) */
  static matchesTarget(
    chordName: string,
    pressedPianoKeys: string[],
    pressedMidiNotes: number[],
  ): boolean {
    const chordData = CHORDS[chordName];
    if (!chordData) return false;

    if (pressedMidiNotes.length > 0) {
      return this.isMatch(pressedMidiNotes, chordData.notes);
    }
    if (pressedPianoKeys.length > 0) {
      return this.isMatch(pressedPianoKeys, chordData.keys);
    }
    return false;
  }

  static detect(pressedPianoKeys: string[], pressedMidiNotes: number[]): string | null {
    for (const [chordName, chordData] of Object.entries(CHORDS)) {
      // Check MIDI notes if available
      if (pressedMidiNotes.length > 0) {
        if (this.isMatch(pressedMidiNotes, chordData.notes)) {
          return chordName;
        }
      }
      
      // Check Keyboard keys
      if (pressedPianoKeys.length > 0) {
        if (this.isMatch(pressedPianoKeys, chordData.keys)) {
          return chordName;
        }
      }
    }
    return null;
  }

  private static isMatch(input: any[], target: any[]): boolean {
    if (input.length !== target.length) return false;
    const inputSet = new Set(input);
    return target.every(t => inputSet.has(t));
  }
}
