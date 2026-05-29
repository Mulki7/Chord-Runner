export class MidiManager {
  private activeNotes: Set<number> = new Set();
  private onNoteOn: (note: number, velocity: number, activeNotes: number[]) => void;
  private onNoteOff: (note: number, activeNotes: number[]) => void;

  constructor(
    onNoteOn: (note: number, velocity: number, activeNotes: number[]) => void,
    onNoteOff: (note: number, activeNotes: number[]) => void,
  ) {
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
  }

  async init(): Promise<boolean> {
    if (!navigator.requestMIDIAccess) {
      console.warn('Browser does not support Web MIDI API');
      return false;
    }
    try {
      const access = await navigator.requestMIDIAccess();
      access.inputs.forEach((input) => {
        input.onmidimessage = (msg) => this.handleMessage(msg);
      });
      return true;
    } catch (e) {
      console.warn('MIDI not available:', e);
      return false;
    }
  }

  private handleMessage(msg: MIDIMessageEvent) {
    const data = msg.data;
    if (!data || data.length < 3) return;

    const status = data[0];
    const note = data[1];
    const velocity = data[2];

    if (status === 144 && velocity > 0) {
      this.activeNotes.add(note);
      this.onNoteOn(note, velocity, Array.from(this.activeNotes));
    } else if (status === 128 || (status === 144 && velocity === 0)) {
      this.activeNotes.delete(note);
      this.onNoteOff(note, Array.from(this.activeNotes));
    }
  }

  getActiveNotes(): number[] {
    return Array.from(this.activeNotes);
  }
}
