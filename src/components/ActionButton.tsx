import type { CSSProperties, ReactNode } from 'react';

type Variant = 'start' | 'practice' | 'book' | 'menu';

const STYLES: Record<Variant, { bg: string; border: string; text: string }> = {
  start: { bg: '#5DBB3F', border: '#2d6e1e', text: '#ffffff' },
  practice: { bg: '#FF8C00', border: '#8B4513', text: '#ffffff' },
  book: { bg: 'linear-gradient(180deg, #fff8dc, #FFD700)', border: '#8B6914', text: '#1a1a2e' },
  menu: { bg: '#e74c3c', border: '#8B1a1a', text: '#ffffff' },
};

type Props = {
  variant: Variant;
  children: ReactNode;
  onClick: () => void;
  className?: string;
  style?: CSSProperties;
};

export function ActionButton({ variant, children, onClick, className = '', style }: Props) {
  const s = STYLES[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl font-pixel text-[10px] border-[3px] cursor-pointer transition-[filter,transform] hover:brightness-110 active:translate-y-0.5 ${className}`}
      style={{
        padding: '14px 20px',
        background: s.bg,
        borderColor: s.border,
        color: s.text,
        boxShadow: `4px 4px 0 ${s.border}`,
        ...style,
      }}
    >
      {children}
    </button>
  );
}
