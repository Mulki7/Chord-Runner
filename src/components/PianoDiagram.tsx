import {
  PIANO_BLACK_KEYS,
  PIANO_WHITE_KEYS,
  pianoKeyLabel,
} from '../data/pianoLayout';

export function PianoDiagram({
  activeKeys,
  scale = 1,
}: {
  activeKeys: string[];
  scale?: number;
}) {
  const whiteW = 22 * scale;
  const whiteH = 44 * scale;
  const blackW = 14 * scale;
  const blackH = 26 * scale;
  const totalW = PIANO_WHITE_KEYS.length * whiteW;

  return (
    <div style={{ position: 'relative', width: totalW, height: whiteH + 4, margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: 1 }}>
        {PIANO_WHITE_KEYS.map((k) => {
          const isActive = activeKeys.includes(k);
          return (
            <div
              key={k}
              style={{
                width: whiteW - 1,
                height: whiteH,
                background: isActive ? '#FF8C00' : '#ffffff',
                border: `2px solid ${isActive ? '#8B4513' : '#bbb'}`,
                borderRadius: '0 0 3px 3px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                paddingBottom: 3,
                boxShadow: isActive ? '0 3px 0 #8B4513' : '0 2px 0 #ccc',
              }}
            >
              <span
                style={{
                  fontFamily: "'Press Start 2P', cursive",
                  fontSize: Math.max(6, 6 * scale),
                  color: isActive ? '#fff' : '#888',
                }}
              >
                {pianoKeyLabel(k)}
              </span>
            </div>
          );
        })}
      </div>

      {PIANO_BLACK_KEYS.map(({ key, afterWhite }) => {
        const isActive = activeKeys.includes(key);
        const left = (afterWhite + 1) * whiteW - whiteW / 2 - blackW / 2;
        return (
          <div
            key={key}
            style={{
              position: 'absolute',
              left,
              top: 0,
              width: blackW,
              height: blackH,
              background: isActive ? '#ffa040' : '#2a2a2a',
              border: `2px solid ${isActive ? '#FF8C00' : '#111'}`,
              borderRadius: '0 0 2px 2px',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              paddingBottom: 2,
              zIndex: 2,
            }}
          >
            <span
              style={{
                fontFamily: "'Press Start 2P', cursive",
                fontSize: Math.max(5, 5 * scale),
                color: isActive ? '#1a1a2e' : '#ccc',
              }}
            >
              {pianoKeyLabel(key)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
