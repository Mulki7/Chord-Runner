import { useEffect, type CSSProperties } from 'react';
import { InteractivePiano } from './InteractivePiano';
import { usePianoInput } from '../hooks/usePianoInput';
import { usePianoScale } from '../hooks/usePianoScale';
import { setPracticeMode, stopMenuMusic } from '../systems/BackgroundMusic';
import { PixelHudBox } from './PixelHudBox';
import { SoundSelector } from './SoundSelector';

const PIXEL = "'Press Start 2P', cursive";

const T = {
  panel: '#f0f0e8',
  border: '#484848',
  muted: '#5a6878',
  text: '#383838',
  accent: '#ff8c00',
  title: '#FFB347',
  titleShadow: '#5c3a0a',
  pathMain: '#f2d088',
  pathEdge: '#9a7048',
  pathDark: '#8B6914',
} as const;

type Props = {
  onExit: () => void;
  onOpenBook: () => void;
};

export function PracticeMode({ onExit, onOpenBook }: Props) {
  const pianoScale = usePianoScale();
  const { pressedKeys, detectedChord, chordLabel, pressKey, releaseKey } = usePianoInput(true);

  useEffect(() => {
    setPracticeMode(true);
    stopMenuMusic();
    return () => setPracticeMode(false);
  }, []);

  const hint =
    chordLabel ??
    (pressedKeys.length > 0
      ? 'Belum cocok dengan akor di daftar'
      : 'Tekan beberapa tuts sekaligus');

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col overflow-hidden select-none"
      style={{ pointerEvents: 'none' }}
    >
      {/* Gradasi bawah — piano & panel terbaca di atas pasir */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '72%',
          background:
            'linear-gradient(to top, rgba(14,24,37,0.7) 0%, rgba(14,24,37,0.25) 55%, transparent 100%)',
        }}
      />

      {/* Header */}
      <header
        className="relative shrink-0 flex items-center pointer-events-auto"
        style={{ padding: '18px 28px 8px', minHeight: 52 }}
      >
        <NavBtn label="◀ MENU" onClick={onExit} bg="#e74c3c" border="#8B1a1a" />
        <h1
          className="font-pixel absolute left-1/2 -translate-x-1/2"
          style={{
            fontSize: 16,
            color: T.title,
            textShadow: `3px 3px 0 ${T.titleShadow}`,
            whiteSpace: 'nowrap',
          }}
        >
          PRACTICE
        </h1>
        <div className="ml-auto flex items-center gap-10">
          <PixelHudBox title="SUARA" style={{ width: 130 }}>
            <SoundSelector embedded />
          </PixelHudBox>
          <NavBtn label="BOOK" onClick={onOpenBook} bg="#FFD700" border="#8B6914" darkText />
        </div>
      </header>

      {/* Kartu deteksi akor — kompak, selaras NEXT CHORD / menu */}
      <section
        className="relative shrink-0 flex justify-center pointer-events-none"
        style={{ padding: '4px 28px 12px' }}
      >
        <div
          style={{
            width: 420,
            maxWidth: 'calc(100% - 56px)',
            background: T.panel,
            border: `2px solid ${T.border}`,
            boxShadow: '4px 4px 0 rgba(72,72,72,0.4)',
            padding: '12px 16px 14px',
            textAlign: 'center',
          }}
        >
          <p className="font-pixel" style={{ fontSize: 7, color: T.muted, marginBottom: 8 }}>
            CHORD YANG KAMU MAINKAN
          </p>
          <p
            className="font-pixel"
            style={{
              fontSize: detectedChord ? 22 : 16,
              color: detectedChord ? T.accent : '#b0b8c0',
              lineHeight: 1.25,
              margin: '0 0 6px',
              minHeight: 28,
            }}
          >
            {detectedChord ?? '—'}
          </p>
          <p className="font-sans" style={{ fontSize: 12, color: T.text, lineHeight: 1.4 }}>
            {hint}
          </p>
          <div
            aria-hidden
            style={{
              height: 3,
              marginTop: 10,
              background: T.accent,
            }}
          />
        </div>
      </section>

      {/* Piano — “panggung” pasir di pantai */}
      <section
        className="relative flex-1 flex flex-col justify-end min-h-0 pointer-events-auto"
        style={{ padding: '0 24px 20px' }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 1280,
            margin: '0 auto',
            border: `3px solid ${T.pathDark}`,
            boxShadow: `0 8px 0 ${T.pathDark}`,
            background: `linear-gradient(180deg, ${T.pathMain} 0%, ${T.pathMain} 12px, ${T.pathDark} 12px, ${T.pathDark} 100%)`,
            padding: '16px 12px 20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              overflow: 'hidden',
              borderTop: `2px solid ${T.pathEdge}`,
              paddingTop: 12,
              background: 'rgba(255,255,255,0.06)',
            }}
          >
            <InteractivePiano
              pressedKeys={pressedKeys}
              onKeyPress={pressKey}
              onKeyRelease={releaseKey}
              scale={pianoScale}
            />
          </div>
        </div>

        <p
          className="font-pixel text-center"
          style={{
            fontSize: 7,
            color: '#dceef8',
            textShadow: '1px 1px 0 rgba(14,24,37,0.85)',
            marginTop: 12,
            lineHeight: 1.7,
          }}
        >
          PUTIH: A S D F G H J K L ; &apos; · HITAM: W E T Y U O P · MIDI DIDUKUNG
        </p>
      </section>
    </div>
  );
}

function NavBtn({
  label,
  onClick,
  bg,
  border,
  darkText,
}: {
  label: string;
  onClick: () => void;
  bg: string;
  border: string;
  darkText?: boolean;
}) {
  const style: CSSProperties = {
    fontFamily: PIXEL,
    fontSize: 8,
    padding: '10px 14px',
    cursor: 'pointer',
    background: bg,
    color: darkText ? T.text : '#fff',
    border: `3px solid ${border}`,
    boxShadow: `3px 3px 0 ${border}`,
    whiteSpace: 'nowrap',
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="transition-transform active:translate-y-0.5"
      style={style}
    >
      {label}
    </button>
  );
}
