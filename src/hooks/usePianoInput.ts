import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChordDetector } from '../systems/ChordDetector';
import { MidiManager } from '../systems/MidiManager';
import { noteOn, noteOff, releaseAllNotes } from '../systems/AudioEngine';
import { normalizePianoKey, PIANO_KEY_MIDI } from '../data/pianoLayout';
import { CHORDS } from '../data/chords';

export function usePianoInput(enabled: boolean) {
  const pressedRef = useRef<Set<string>>(new Set());
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);
  const [midiNotes, setMidiNotes] = useState<number[]>([]);

  const syncKeys = useCallback(() => {
    setPressedKeys(Array.from(pressedRef.current));
  }, []);

  const pressKey = useCallback((key: string) => {
    if (pressedRef.current.has(key)) return;
    pressedRef.current.add(key);
    noteOn(PIANO_KEY_MIDI[key]);
    syncKeys();
  }, [syncKeys]);

  const releaseKey = useCallback((key: string) => {
    if (!pressedRef.current.has(key)) return;
    pressedRef.current.delete(key);
    noteOff(PIANO_KEY_MIDI[key]);
    syncKeys();
  }, [syncKeys]);

  useEffect(() => {
    if (!enabled) return;

    const midi = new MidiManager(
      (note, velocity) => {
        noteOn(note, Math.max(0.5, velocity / 127));
        setMidiNotes(midi.getActiveNotes());
      },
      (note) => {
        noteOff(note);
        setMidiNotes(midi.getActiveNotes());
      },
    );
    void midi.init();

    const onKeyDown = (e: KeyboardEvent) => {
      const key = normalizePianoKey(e.key, e.code);
      if (!key || e.repeat) return;
      pressKey(key);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = normalizePianoKey(e.key, e.code);
      if (!key) return;
      releaseKey(key);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onBlur = () => {
      for (const key of [...pressedRef.current]) {
        releaseKey(key);
      }
    };

    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      pressedRef.current.clear();
      syncKeys();
      setMidiNotes([]);
      releaseAllNotes();
    };
  }, [enabled, pressKey, releaseKey, syncKeys]);

  const detectedChord = useMemo(() => {
    const midi = midiNotes;
    const keys = pressedKeys;
    if (midi.length === 0 && keys.length === 0) return null;
    return ChordDetector.detect(keys, midi);
  }, [pressedKeys, midiNotes]);

  const chordInfo = detectedChord
    ? CHORDS[detectedChord as keyof typeof CHORDS]
    : null;

  return {
    pressedKeys,
    detectedChord,
    chordLabel: chordInfo?.label ?? null,
    pressKey,
    releaseKey,
  };
}
