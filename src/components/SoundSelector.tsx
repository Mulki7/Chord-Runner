import { useSoundPreset } from '../hooks/useSoundPreset';
import type { SoundPreset } from '../utils/soundPreset';

const OPTIONS: { id: SoundPreset; label: string }[] = [
  { id: 'synth', label: 'Synth' },
  { id: 'piano', label: 'Piano' },
];

type Props = {
  className?: string;
  /** Di dalam PixelHudBox — tanpa judul luar */
  embedded?: boolean;
};

export function SoundSelector({ className = '', embedded = false }: Props) {
  const { preset, setSoundPreset, pianoLoading } = useSoundPreset();

  return (
    <div
      className={`${embedded ? '' : 'pointer-events-auto'} ${className}`}
      role="group"
      aria-label="Pilih suara piano"
    >
      {!embedded && (
        <p className="font-pixel text-[6px] text-[#5a6878] text-center mb-1.5 tracking-wide">
          SUARA PIANO
        </p>
      )}
      <div className="flex gap-1.5">
        {OPTIONS.map((opt) => {
          const active = preset === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={pianoLoading && opt.id === 'piano'}
              onClick={() => void setSoundPreset(opt.id)}
              className="font-pixel flex-1 py-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-wait"
              style={{
                fontSize: '6px',
                border: `2px solid ${active ? '#ff8c00' : '#484848'}`,
                background: active ? '#fff8e8' : '#e8e8e0',
                color: active ? '#5c3a0a' : '#383838',
                boxShadow: active ? '2px 2px 0 #5c3a0a' : '1px 1px 0 rgba(0,0,0,0.2)',
              }}
            >
              {opt.id === 'piano' && pianoLoading && !active ? '…' : opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
