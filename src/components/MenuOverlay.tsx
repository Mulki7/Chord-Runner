import { useCallback, useState, type CSSProperties } from 'react';
import Phaser from 'phaser';
import { LEVELS } from '../data/chords';
import { getHighScore } from '../utils/highScore';
import {
  playMenuMusic,
  setPracticeMode,
  stopMenuMusic,
  unlockMenuMusic,
} from '../systems/BackgroundMusic';
import { emitOpenPractice } from '../utils/gameEvents';
import { ChordHintsToggle } from './ChordHintsToggle';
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
} as const;

const LEVELS_UI = [
  { id: 1, label: 'Kenalan', short: 'KENALAN', emoji: '🌱', color: '#5DBB3F', dark: '#2d6e1e' },
  { id: 2, label: 'Ekspansi', short: 'EKSPANSI', emoji: '🎵', color: '#FF8C00', dark: '#8B4513' },
  { id: 3, label: 'Warna', short: 'WARNA', emoji: '🎨', color: '#9b59b6', dark: '#6c3483' },
  { id: 4, label: 'Pro', short: 'PRO', emoji: '⭐', color: '#e74c3c', dark: '#8B1a1a' },
] as const;

const PANEL_W = 900;

type Props = {
  game: Phaser.Game | null;
  onOpenBook: () => void;
};

export function MenuOverlay({ game, onOpenBook }: Props) {
  const [selected, setSelected] = useState(1);

  const meta = LEVELS_UI.find((m) => m.id === selected) ?? LEVELS_UI[0];
  const levelData = LEVELS[selected as keyof typeof LEVELS];
  const best = getHighScore(selected);

  const unlockAudio = useCallback(() => {
    unlockMenuMusic();
    playMenuMusic();
  }, []);

  const handleStart = () => {
    if (!game) return;
    unlockAudio();
    stopMenuMusic();
    game.scene.start('GameScene', { startLevel: selected });
  };

  const handlePractice = () => {
    if (!game) return;
    unlockAudio();
    setPracticeMode(true);
    stopMenuMusic();
    game.scene.pause('MenuScene');
    emitOpenPractice(game);
  };

  return (
    <div
      className="absolute inset-0 z-10 select-none overflow-hidden"
      style={{ pointerEvents: 'none' }}
      onPointerDown={unlockAudio}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '42%',
          background:
            'linear-gradient(to top, rgba(14,24,37,0.65) 0%, rgba(14,24,37,0.2) 70%, transparent 100%)',
        }}
      />

      {/* Header */}
      <header className="absolute left-0 right-0 text-center pointer-events-none" style={{ top: 24 }}>
        <h1
          className="font-pixel"
          style={{
            fontSize: 30,
            color: T.title,
            textShadow: `3px 3px 0 ${T.titleShadow}`,
          }}
        >
          CHORD RUNNER
        </h1>
        <p
          className="font-pixel"
          style={{
            marginTop: 10,
            fontSize: 7,
            color: '#dceef8',
            textShadow: '2px 2px 0 rgba(14,24,37,0.8)',
          }}
        >
          TEKAN AKOR BENAR · LOMPAT OTOMATIS
        </p>
      </header>

      {/* Settings — pojok kanan atas */}
      <div
        className="absolute flex pointer-events-auto"
        style={{ top: 20, right: 28, gap: 10 }}
      >
        <PixelHudBox title="SUARA" style={{ width: 130 }}>
          <SoundSelector embedded />
        </PixelHudBox>
        <PixelHudBox title="PETUNJUK" style={{ width: 118 }}>
          <ChordHintsToggle embedded className="w-full" />
        </PixelHudBox>
      </div>

      {/* Konsol menu — satu panel kompak di atas pasir */}
      <div
        className="absolute pointer-events-auto"
        style={{
          left: '50%',
          bottom: 108,
          transform: 'translateX(-50%)',
          width: PANEL_W,
          maxWidth: 'calc(100% - 48px)',
        }}
      >
        <div
          style={{
            background: T.panel,
            border: `2px solid ${T.border}`,
            boxShadow: '4px 4px 0 rgba(72,72,72,0.45)',
            padding: '12px 14px 10px',
          }}
        >
          <p className="font-pixel mb-2" style={{ fontSize: 7, color: T.muted }}>
            PILIH LEVEL
          </p>

          {/* Tab level — 4 kolom ringkas */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 8,
              marginBottom: 12,
            }}
          >
            {LEVELS_UI.map((lv) => {
              const active = lv.id === selected;
              const count = LEVELS[lv.id as keyof typeof LEVELS].chords.length;
              return (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setSelected(lv.id)}
                  style={{
                    cursor: 'pointer',
                    padding: '8px 6px 10px',
                    textAlign: 'center',
                    background: active ? '#fff8e8' : '#e4e4dc',
                    border: active ? `2px solid ${T.accent}` : `2px solid ${T.border}`,
                    boxShadow: active ? `3px 3px 0 ${T.border}` : '2px 2px 0 rgba(72,72,72,0.25)',
                    transform: active ? 'translateY(-1px)' : undefined,
                  }}
                >
                  <div style={{ fontSize: 14, lineHeight: 1.2 }}>{lv.emoji}</div>
                  <div className="font-pixel" style={{ fontSize: 6, color: T.muted, marginTop: 4 }}>
                    LV{lv.id}
                  </div>
                  <div
                    className="font-sans font-bold"
                    style={{ fontSize: 10, color: active ? lv.dark : T.text, marginTop: 2 }}
                  >
                    {lv.short}
                  </div>
                  <div className="font-pixel" style={{ fontSize: 5, color: T.muted, marginTop: 4 }}>
                    {count} akor
                  </div>
                </button>
              );
            })}
          </div>

          {/* Garis pemisah oranye */}
          <div style={{ height: 3, background: T.accent, marginBottom: 10 }} />

          {/* Info level — satu blok padat */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div
              style={{
                width: 44,
                height: 44,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                background: meta.color,
                border: `2px solid ${meta.dark}`,
                boxShadow: `2px 2px 0 ${meta.dark}`,
              }}
            >
              {meta.emoji}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="font-sans" style={{ fontSize: 13, color: T.text, lineHeight: 1.35 }}>
                {levelData.tagline}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginTop: 8,
                }}
              >
                <MiniStat label="SPEED" value={String(levelData.speed)} />
                <MiniStat label="AKOR" value={String(levelData.chords.length)} />
                <MiniStat label="BEST" value={String(best).padStart(5, '0')} highlight={meta.color} />
              </div>
            </div>
          </div>

          {/* Chord pool — satu baris scroll */}
          <div style={{ marginTop: 10 }}>
            <p className="font-pixel" style={{ fontSize: 6, color: T.muted, marginBottom: 6 }}>
              CHORD POOL
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                maxHeight: 72,
                overflowY: 'auto',
                paddingRight: 4,
              }}
            >
              {levelData.chords.map((ch) => (
                <span
                  key={ch}
                  className="font-pixel shrink-0"
                  style={{
                    fontSize: 7,
                    color: '#fff',
                    padding: '5px 8px',
                    background: meta.color,
                    border: `2px solid ${meta.dark}`,
                    boxShadow: `1px 1px 0 ${meta.dark}`,
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tombol aksi */}
      <footer
        className="absolute flex pointer-events-auto"
        style={{
          left: '50%',
          bottom: 28,
          transform: 'translateX(-50%)',
          width: PANEL_W,
          maxWidth: 'calc(100% - 48px)',
          gap: 10,
        }}
      >
        <MenuBtn
          label="▶ START"
          onClick={handleStart}
          bg="#5DBB3F"
          border="#2d6e1e"
          color="#ffffff"
          flex={1.35}
        />
        <MenuBtn
          label="PRACTICE"
          onClick={handlePractice}
          bg={T.accent}
          border={T.titleShadow}
          color="#ffffff"
        />
        <MenuBtn
          label="BOOK"
          onClick={onOpenBook}
          bg="#FFD700"
          border="#8B6914"
          color={T.text}
        />
      </footer>
    </div>
  );
}

function MiniStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: string;
}) {
  return (
    <span
      className="font-pixel inline-flex items-center gap-1.5"
      style={{
        fontSize: 6,
        color: T.muted,
        background: '#faf9f4',
        border: `1px solid #d0ccc4`,
        padding: '4px 8px',
      }}
    >
      {label}{' '}
      <span style={{ fontSize: 7, color: highlight ?? T.text }}>{value}</span>
    </span>
  );
}

function MenuBtn({
  label,
  onClick,
  bg,
  border,
  color,
  flex = 1,
}: {
  label: string;
  onClick: () => void;
  bg: string;
  border: string;
  color: string;
  flex?: number;
}) {
  const style: CSSProperties = {
    flex,
    minHeight: 44,
    fontFamily: PIXEL,
    fontSize: 9,
    cursor: 'pointer',
    background: bg,
    color,
    border: `3px solid ${border}`,
    boxShadow: `4px 4px 0 ${border}`,
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="transition-[filter,transform] hover:brightness-105 active:translate-y-0.5"
      style={style}
    >
      {label}
    </button>
  );
}
