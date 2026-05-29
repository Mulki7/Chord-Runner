import { useEffect, useState } from 'react';
import { PIANO_WHITE_KEYS } from '../data/pianoLayout';
import { GAME_WIDTH } from '../utils/scaleGame';

const BASE_WHITE_W = 26;

/** Skala piano — muat di dalam panggung 1456px (bukan viewport browser) */
export function usePianoScale() {
  const [scale, setScale] = useState(2.6);

  useEffect(() => {
    const stagePad = 120;
    const maxW = GAME_WIDTH - stagePad;
    const fromWidth = maxW / (PIANO_WHITE_KEYS.length * BASE_WHITE_W);
    setScale(Math.min(3.6, Math.max(2.2, fromWidth)));
  }, []);

  return scale;
}
