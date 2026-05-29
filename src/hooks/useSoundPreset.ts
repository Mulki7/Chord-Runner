import { useCallback, useEffect, useState } from 'react';
import { setSoundPreset as applySoundPreset } from '../systems/AudioEngine';
import {
  getSoundPreset,
  setSoundPresetStorage,
  subscribeSoundPreset,
  type SoundPreset,
} from '../utils/soundPreset';

export function useSoundPreset() {
  const [preset, setPreset] = useState<SoundPreset>(() => getSoundPreset());
  const [pianoLoading, setPianoLoading] = useState(false);

  useEffect(() => {
    return subscribeSoundPreset(() => setPreset(getSoundPreset()));
  }, []);

  const setSoundPreset = useCallback(async (next: SoundPreset) => {
    setSoundPresetStorage(next);
    setPreset(next);
    if (next === 'piano') setPianoLoading(true);
    try {
      await applySoundPreset(next);
    } finally {
      setPianoLoading(false);
    }
  }, []);

  return { preset, setSoundPreset, pianoLoading };
}
