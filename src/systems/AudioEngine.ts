import * as Tone from 'tone';
import { getSoundPreset, type SoundPreset } from '../utils/soundPreset';

type Voice = {
  attack: (noteName: string, velocity: number) => void;
  release: (noteName: string) => void;
  releaseAll: () => void;
};

let synthVoice: Voice | null = null;
let pianoVoice: Voice | null = null;
let masterGain: Tone.Volume | null = null;
let audioReady = false;
let initPromise: Promise<void> | null = null;
let pianoLoadPromise: Promise<void> | null = null;

let activePreset: SoundPreset = getSoundPreset();

/** Nada yang sedang bunyi */
const heldNotes = new Set<number>();

/** Intent tombol: down/up disimpan dulu, disinkronkan setelah audio siap */
const keyIntent = new Map<number, { down: boolean; velocity: number }>();

const DEFAULT_VELOCITY = 0.7;

const SALAMANDER_URLS: Record<string, string> = {
  A0: 'A0.mp3',
  C1: 'C1.mp3',
  'D#1': 'Ds1.mp3',
  'F#1': 'Fs1.mp3',
  A1: 'A1.mp3',
  C2: 'C2.mp3',
  'D#2': 'Ds2.mp3',
  'F#2': 'Fs2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
  'D#6': 'Ds6.mp3',
  'F#6': 'Fs6.mp3',
  A6: 'A6.mp3',
  C7: 'C7.mp3',
  'D#7': 'Ds7.mp3',
  'F#7': 'Fs7.mp3',
  A7: 'A7.mp3',
  C8: 'C8.mp3',
};

async function initMaster() {
  masterGain = new Tone.Volume(6);
  masterGain.toDestination();
}

async function initSynthVoice(): Promise<Voice> {
  const reverb = new Tone.Reverb({
    decay: 8,
    preDelay: 0.04,
    wet: 0.7,
  });
  await reverb.generate();

  const delay = new Tone.FeedbackDelay({
    delayTime: '8n',
    feedback: 0.4,
    wet: 0.3,
  });

  const chorus = new Tone.Chorus({
    frequency: 0.4,
    delayTime: 3.5,
    depth: 0.6,
    wet: 0.4,
  }).start();

  const filter = new Tone.Filter({
    type: 'lowpass',
    frequency: 3500,
    Q: 0.3,
  });

  const compressor = new Tone.Compressor({
    threshold: -24,
    ratio: 3,
    attack: 0.1,
    release: 0.3,
    knee: 10,
  });

  const poly = new Tone.PolySynth(Tone.Synth, {
    volume: -18,
    oscillator: {
      type: 'fatsine4',
      spread: 30,
      count: 3,
    },
    envelope: {
      attack: 0.6,
      decay: 0.4,
      sustain: 0.85,
      release: 2.5,
    },
  });

  poly.chain(chorus, filter, delay, reverb, compressor, masterGain!);

  return {
    attack: (noteName, velocity) => poly.triggerAttack(noteName, Tone.now(), velocity),
    release: (noteName) => poly.triggerRelease(noteName),
    releaseAll: () => poly.releaseAll(),
  };
}

async function initPianoVoice(): Promise<Voice> {
  const pianoReverb = new Tone.Reverb({
    decay: 2.8,
    preDelay: 0.02,
    wet: 0.28,
  });
  await pianoReverb.generate();

  const compressor = new Tone.Compressor({
    threshold: -20,
    ratio: 2.5,
    attack: 0.005,
    release: 0.2,
    knee: 8,
  });

  const sampler = new Tone.Sampler({
    urls: SALAMANDER_URLS,
    baseUrl: 'https://tonejs.github.io/audio/salamander/',
    release: 1.2,
    volume: -4,
    onerror: (err) => console.warn('Piano sample load error:', err),
  });

  sampler.chain(pianoReverb, compressor, masterGain!);

  await Tone.loaded();

  return {
    attack: (noteName, velocity) => sampler.triggerAttack(noteName, Tone.now(), velocity),
    release: (noteName) => sampler.triggerRelease(noteName),
    releaseAll: () => sampler.releaseAll(),
  };
}

function getVoice(): Voice | null {
  return activePreset === 'piano' ? pianoVoice : synthVoice;
}

async function ensurePianoLoaded() {
  if (pianoVoice) return;
  if (!pianoLoadPromise) {
    pianoLoadPromise = (async () => {
      if (!masterGain) await initMaster();
      pianoVoice = await initPianoVoice();
    })();
  }
  await pianoLoadPromise;
}

function getInitPromise(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await Tone.start();
      await initMaster();
      synthVoice = await initSynthVoice();
      if (activePreset === 'piano') {
        await ensurePianoLoaded();
      }
      audioReady = true;
      reconcileAllNotes();
    })();
  }
  return initPromise;
}

function reconcileNote(midiNote: number) {
  const voice = getVoice();
  if (!voice) return;

  const intent = keyIntent.get(midiNote);
  const shouldPlay = intent?.down ?? false;
  const isPlaying = heldNotes.has(midiNote);
  const name = midiToNoteName(midiNote);

  if (shouldPlay && !isPlaying) {
    heldNotes.add(midiNote);
    voice.attack(name, intent?.velocity ?? DEFAULT_VELOCITY);
  } else if (!shouldPlay && isPlaying) {
    heldNotes.delete(midiNote);
    voice.release(name);
  }
}

function reconcileAllNotes() {
  for (const midi of keyIntent.keys()) {
    reconcileNote(midi);
  }
}

export function getActiveSoundPreset(): SoundPreset {
  return activePreset;
}

export function isPianoLoading(): boolean {
  return activePreset === 'piano' && !pianoVoice && pianoLoadPromise !== null;
}

export function isPianoReady(): boolean {
  return pianoVoice !== null;
}

/** Ganti preset; melepas semua nada yang sedang bunyi */
export async function setSoundPreset(preset: SoundPreset) {
  if (preset === activePreset && (preset !== 'piano' || pianoVoice)) return;

  releaseAllNotes();
  activePreset = preset;

  if (preset === 'piano') {
    await getInitPromise();
    await ensurePianoLoaded();
    reconcileAllNotes();
  }
}

export function noteOn(midiNote: number, velocity = DEFAULT_VELOCITY) {
  keyIntent.set(midiNote, { down: true, velocity });

  if (audioReady) {
    if (activePreset === 'piano' && !pianoVoice) {
      void ensurePianoLoaded().then(() => reconcileNote(midiNote));
      return;
    }
    reconcileNote(midiNote);
    return;
  }

  void getInitPromise().then(() => {
    if (activePreset === 'piano' && !pianoVoice) {
      return ensurePianoLoaded().then(() => reconcileNote(midiNote));
    }
    reconcileNote(midiNote);
  });
}

export function noteOff(midiNote: number) {
  const prev = keyIntent.get(midiNote);
  keyIntent.set(midiNote, { down: false, velocity: prev?.velocity ?? DEFAULT_VELOCITY });

  if (audioReady) {
    reconcileNote(midiNote);
    return;
  }

  void getInitPromise().then(() => reconcileNote(midiNote));
}

export function releaseAllNotes() {
  for (const midi of keyIntent.keys()) {
    keyIntent.set(midi, { down: false, velocity: DEFAULT_VELOCITY });
  }
  synthVoice?.releaseAll();
  pianoVoice?.releaseAll();
  heldNotes.clear();
}

/** @deprecated gunakan noteOn */
export function playNote(midiNote: number) {
  noteOn(midiNote);
}

export function setMasterVolumeDb(db: number) {
  if (masterGain) masterGain.volume.value = db;
}

function midiToNoteName(midi: number) {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(midi / 12) - 1;
  return notes[midi % 12] + octave;
}
