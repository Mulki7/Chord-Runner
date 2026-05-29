import type { CSSProperties } from 'react';
import {
  PIANO_BLACK_KEYS,
  PIANO_WHITE_KEYS,
  pianoKeyLabel,
} from '../data/pianoLayout';

type Props = {
  pressedKeys: string[];
  onKeyPress: (key: string) => void;
  onKeyRelease: (key: string) => void;
  scale?: number;
};

export function InteractivePiano({
  pressedKeys,
  onKeyPress,
  onKeyRelease,
  scale = 1.35,
}: Props) {
  const whiteW = 26 * scale;
  const whiteH = 52 * scale;
  const blackW = 16 * scale;
  const blackH = 32 * scale;
  const totalW = PIANO_WHITE_KEYS.length * whiteW;

  const keyStyle = (isActive: boolean, isBlack: boolean): CSSProperties => ({
    background: isActive ? '#FF8C00' : isBlack ? '#2a2a2a' : '#ffffff',
    border: `2px solid ${isActive ? '#8B4513' : isBlack ? '#111' : '#bbb'}`,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingBottom: isBlack ? 4 : 6,
    boxShadow: isActive ? '0 4px 0 #8B4513' : isBlack ? '0 2px 0 #000' : '0 3px 0 #ccc',
    cursor: 'pointer',
    userSelect: 'none',
    touchAction: 'none',
  });

  return (
    <div
      style={{ position: 'relative', width: totalW, height: whiteH + 6, margin: '0 auto' }}
      onPointerLeave={() => {
        for (const k of [...pressedKeys]) onKeyRelease(k);
      }}
    >
      <div style={{ display: 'flex', gap: 1 }}>
        {PIANO_WHITE_KEYS.map((k) => {
          const isActive = pressedKeys.includes(k);
          return (
            <button
              key={k}
              type="button"
              style={{
                ...keyStyle(isActive, false),
                width: whiteW - 1,
                height: whiteH,
                borderRadius: '0 0 4px 4px',
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                onKeyPress(k);
              }}
              onPointerUp={() => onKeyRelease(k)}
              onPointerCancel={() => onKeyRelease(k)}
            >
              <span
                style={{
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: Math.round(7 * scale),
                  color: isActive ? '#fff' : '#888',
                  pointerEvents: 'none',
                }}
              >
                {pianoKeyLabel(k)}
              </span>
            </button>
          );
        })}
      </div>

      {PIANO_BLACK_KEYS.map(({ key, afterWhite }) => {
        const isActive = pressedKeys.includes(key);
        const left = (afterWhite + 1) * whiteW - whiteW / 2 - blackW / 2;
        return (
          <button
            key={key}
            type="button"
            style={{
              ...keyStyle(isActive, true),
              position: 'absolute',
              left,
              top: 0,
              width: blackW,
              height: blackH,
              borderRadius: '0 0 3px 3px',
              zIndex: 2,
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              onKeyPress(key);
            }}
            onPointerUp={() => onKeyRelease(key)}
            onPointerCancel={() => onKeyRelease(key)}
          >
            <span
              style={{
                fontFamily: "'Press Start 2P', cursive",
                fontSize: Math.round(5 * scale),
                color: isActive ? '#1a1a2e' : '#ccc',
                pointerEvents: 'none',
              }}
            >
              {pianoKeyLabel(key)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
