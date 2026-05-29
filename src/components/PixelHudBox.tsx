import type { CSSProperties, ReactNode } from 'react';

const ACCENT = '#ff8c00';

type Props = {
  title: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/** Kotak HUD pixel — border abu + garis oranye di bawah (selaras kiri/kanan) */
export function PixelHudBox({ title, children, className = '', style }: Props) {
  return (
    <div
      className={`pointer-events-auto relative ${className}`}
      style={{
        background: '#f0f0e8',
        border: '2px solid #484848',
        boxShadow: '3px 3px 0 rgba(72, 72, 72, 0.35)',
        padding: '6px 8px 10px',
        ...style,
      }}
    >
      <p
        className="font-pixel mb-1.5 tracking-wide"
        style={{ fontSize: '6px', color: '#5a6878', lineHeight: 1.4 }}
      >
        {title}
      </p>
      {children}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: 6,
          right: 6,
          bottom: 4,
          height: 3,
          background: ACCENT,
        }}
      />
    </div>
  );
}
