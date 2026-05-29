import { useCallback, useEffect, useState } from 'react';
import {
  getChordHintsEnabled,
  setChordHintsEnabled,
  subscribeChordHints,
} from '../utils/chordHints';

export function useChordHints() {
  const [enabled, setEnabled] = useState(() => getChordHintsEnabled());

  useEffect(() => subscribeChordHints(() => setEnabled(getChordHintsEnabled())), []);

  const toggle = useCallback((next?: boolean) => {
    const value = next ?? !getChordHintsEnabled();
    setChordHintsEnabled(value);
    setEnabled(value);
  }, []);

  return { hintsEnabled: enabled, setHintsEnabled: toggle };
}
