import { HUD_GAP, HUD_SIDE, HUD_TOP, hudBoxWidth } from '../game/hudLayout';
import { ChordHintsToggle } from './ChordHintsToggle';
import { PixelHudBox } from './PixelHudBox';
import { SoundSelector } from './SoundSelector';

/** Panel kanan atas — sejajar & selaras dengan HUD kiri (skor, level, nyawa) */
export function GameSettingsPanel() {
  return (
    <div
      className="fixed z-30 flex flex-col pointer-events-none"
      style={{
        top: HUD_TOP,
        right: HUD_SIDE,
        width: hudBoxWidth(typeof window !== 'undefined' ? window.innerWidth : 1280),
        gap: HUD_GAP,
      }}
    >
      <PixelHudBox title="SUARA PIANO">
        <SoundSelector embedded />
      </PixelHudBox>
      <PixelHudBox title="PETUNJUK AKOR">
        <ChordHintsToggle embedded />
      </PixelHudBox>
    </div>
  );
}
