import { ALL_LEVEL_IDS, CHORDS, LEVELS } from '../data/chords';
import { PianoDiagram } from './PianoDiagram';

const PIXEL = "'Press Start 2P', cursive";

const T = {
  panel: '#f0f0e8',
  border: '#484848',
  muted: '#5a6878',
  text: '#383838',
  accent: '#ff8c00',
  title: '#FFB347',
  titleShadow: '#5c3a0a',
} as const;

const LEVEL_ACCENT: Record<number, { color: string; dark: string }> = {
  1: { color: '#5DBB3F', dark: '#2d6e1e' },
  2: { color: '#FF8C00', dark: '#8B4513' },
  3: { color: '#9b59b6', dark: '#6c3483' },
  4: { color: '#e74c3c', dark: '#8B1a1a' },
};

export function ChordBook({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  return (
    <div
      className="absolute inset-0 z-[100] flex items-center justify-center select-none"
      style={{
        padding: '20px 28px',
        pointerEvents: 'auto',
        background: 'rgba(14, 24, 37, 0.55)',
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal
        aria-labelledby="chord-book-title"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 940,
          maxHeight: 720,
          display: 'flex',
          flexDirection: 'column',
          background: T.panel,
          border: `2px solid ${T.border}`,
          boxShadow: '6px 6px 0 rgba(72, 72, 72, 0.5)',
          overflow: 'hidden',
        }}
      >
        {/* Header — tetap saat scroll */}
        <div
          className="shrink-0 relative"
          style={{
            padding: '16px 20px 12px',
            borderBottom: `2px solid ${T.border}`,
            background: T.panel,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute transition-transform active:translate-y-0.5"
            style={{
              top: 14,
              right: 16,
              fontFamily: PIXEL,
              fontSize: 8,
              padding: '8px 12px',
              cursor: 'pointer',
              background: '#e74c3c',
              color: '#fff',
              border: '3px solid #8B1a1a',
              boxShadow: '3px 3px 0 #8B1a1a',
            }}
          >
            ✕ TUTUP
          </button>

          <h2
            id="chord-book-title"
            className="font-pixel text-center"
            style={{
              fontSize: 14,
              color: T.title,
              textShadow: `2px 2px 0 ${T.titleShadow}`,
              marginBottom: 6,
            }}
          >
            CHORD BOOK
          </h2>
          <p className="font-pixel text-center" style={{ fontSize: 7, color: T.muted, lineHeight: 1.5 }}>
            TUTS ORANYE = TOMBOL KEYBOARD UNTUK AKOR
          </p>
          <div
            aria-hidden
            style={{ height: 3, background: T.accent, marginTop: 10, marginLeft: 12, marginRight: 12 }}
          />
        </div>

        {/* Daftar level + akor */}
        <div
          className="flex-1 min-h-0 overflow-y-auto"
          style={{ padding: '14px 18px 18px' }}
        >
          {ALL_LEVEL_IDS.map((lvl) => {
            const levelInfo = LEVELS[lvl];
            const accent = LEVEL_ACCENT[lvl];
            const levelChords = Object.entries(CHORDS).filter(([, data]) => data.level === lvl);

            return (
              <section key={lvl} style={{ marginBottom: 20 }}>
                <div
                  className="flex flex-wrap items-center gap-2"
                  style={{ marginBottom: 10, paddingBottom: 8, borderBottom: `1px solid #d8d4cc` }}
                >
                  <span
                    className="font-pixel text-white shrink-0"
                    style={{
                      fontSize: 7,
                      background: accent.color,
                      border: `2px solid ${accent.dark}`,
                      padding: '5px 10px',
                      boxShadow: `2px 2px 0 ${accent.dark}`,
                    }}
                  >
                    LV {lvl}
                  </span>
                  <span className="font-pixel" style={{ fontSize: 8, color: accent.dark }}>
                    {levelInfo.label.toUpperCase()}
                  </span>
                  <span className="font-sans" style={{ fontSize: 11, color: T.muted }}>
                    {levelInfo.tagline}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: 10,
                  }}
                >
                  {levelChords.map(([name, data]) => (
                    <article
                      key={name}
                      style={{
                        background: '#faf9f4',
                        border: `2px solid ${T.border}`,
                        boxShadow: '2px 2px 0 rgba(72,72,72,0.2)',
                        padding: '10px 10px 12px',
                        position: 'relative',
                      }}
                    >
                      <div
                        aria-hidden
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 3,
                          background: accent.color,
                        }}
                      />
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                        <span
                          className="font-pixel"
                          style={{ fontSize: 14, color: accent.dark }}
                        >
                          {name}
                        </span>
                        <span className="font-sans truncate" style={{ fontSize: 10, color: T.muted }}>
                          {data.label}
                        </span>
                      </div>
                      <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center' }}>
                        <PianoDiagram activeKeys={data.keys} scale={0.78} />
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
