import { useChordHints } from '../hooks/useChordHints';

type Props = {
  className?: string;
  embedded?: boolean;
};

export function ChordHintsToggle({ className = '', embedded = false }: Props) {
  const { hintsEnabled, setHintsEnabled } = useChordHints();

  return (
    <div className={embedded ? className : `pointer-events-auto ${className}`}>
      {!embedded && (
        <p className="font-pixel text-[6px] text-[#5a6878] text-center mb-1.5 tracking-wide">
          PETUNJUK AKOR
        </p>
      )}
      <button
        type="button"
        onClick={() => setHintsEnabled(!hintsEnabled)}
        title={hintsEnabled ? 'Matikan kartu petunjuk di game' : 'Nyalakan kartu petunjuk di game'}
        className="font-pixel w-full py-1.5 transition-all cursor-pointer"
        style={{
          fontSize: '6px',
          border: `2px solid ${hintsEnabled ? '#ff8c00' : '#484848'}`,
          background: hintsEnabled ? '#fff8e8' : '#e8e8e0',
          color: hintsEnabled ? '#5c3a0a' : '#383838',
          boxShadow: hintsEnabled ? '2px 2px 0 #5c3a0a' : '1px 1px 0 rgba(0,0,0,0.2)',
        }}
      >
        {hintsEnabled ? 'NYALA' : 'MATI'}
      </button>
    </div>
  );
}
