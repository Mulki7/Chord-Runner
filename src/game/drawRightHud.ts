import Phaser from 'phaser';
import { setSoundPreset as applySoundPreset } from '../systems/AudioEngine';
import {
  getChordHintsEnabled,
  setChordHintsEnabled,
  subscribeChordHints,
} from '../utils/chordHints';
import {
  getSoundPreset,
  setSoundPresetStorage,
  subscribeSoundPreset,
  type SoundPreset,
} from '../utils/soundPreset';
import { addHudButton, paintHudButton, type PixelHudButton } from './drawHudButtons';
import { addPixelHudPanel } from './drawHudPanel';
import { GAME_THEME, PIXEL_FONT, themeColor } from './gameTheme';
import {
  HUD_BTN_GAP,
  HUD_FONT_LABEL,
  HUD_GAP,
  HUD_ROW_HINTS_H,
  HUD_ROW_SOUND_H,
  HUD_TOP,
  hudColumn,
  hudRowButtonY,
  hudRowLabelY,
} from './hudLayout';

export type RightHudBindings = {
  onHintsChange?: () => void;
};

export function buildRightHud(
  scene: Phaser.Scene,
  bindings: RightHudBindings = {},
  depth = 35,
): () => void {
  const { width } = scene.scale;
  const { boxW, cx, innerLeft, innerW, textX } = hudColumn('right', width);
  const D = depth;
  const objects: Phaser.GameObjects.GameObject[] = [];
  const track = (obj: Phaser.GameObjects.GameObject) => {
    objects.push(obj);
    return obj;
  };

  let rowY = HUD_TOP;
  let pianoLoading = false;

  const soundCy = rowY + HUD_ROW_SOUND_H / 2;
  addPixelHudPanel(scene, cx, soundCy, boxW, HUD_ROW_SOUND_H, D).forEach((o) => track(o));
  track(
    scene.add.text(textX, hudRowLabelY(rowY), 'SUARA PIANO', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_LABEL,
      color: themeColor(GAME_THEME.hudMuted),
    }).setDepth(D + 2),
  );

  const btnY = hudRowButtonY(rowY);
  const btnW = (innerW - HUD_BTN_GAP) / 2;
  const soundButtons: { btn: PixelHudButton; preset: SoundPreset }[] = [];

  const paintSoundBtn = (entry: (typeof soundButtons)[number]) => {
    const active = getSoundPreset() === entry.preset;
    let label = entry.preset === 'synth' ? 'Synth' : 'Piano';
    if (entry.preset === 'piano' && pianoLoading && !active) label = '…';
    paintHudButton(entry.btn, label, active);
  };

  const selectPreset = async (preset: SoundPreset) => {
    if (pianoLoading || getSoundPreset() === preset) return;
    setSoundPresetStorage(preset);
    const pianoEntry = soundButtons.find((s) => s.preset === 'piano')!;
    if (preset === 'piano') {
      pianoLoading = true;
      paintSoundBtn(pianoEntry);
      pianoEntry.btn.bg.disableInteractive();
    }
    try {
      await applySoundPreset(preset);
    } finally {
      pianoLoading = false;
      pianoEntry.btn.bg.setInteractive({ useHandCursor: true });
      soundButtons.forEach(paintSoundBtn);
    }
  };

  (['synth', 'piano'] as const).forEach((preset, i) => {
    const b = addHudButton(
      scene,
      innerLeft + i * (btnW + HUD_BTN_GAP),
      btnY,
      btnW,
      preset === 'synth' ? 'Synth' : 'Piano',
      getSoundPreset() === preset,
      D + 3,
      () => void selectPreset(preset),
    );
    track(b.bg);
    track(b.label);
    soundButtons.push({ btn: b, preset });
  });

  rowY += HUD_ROW_SOUND_H + HUD_GAP;

  const hintsCy = rowY + HUD_ROW_HINTS_H / 2;
  addPixelHudPanel(scene, cx, hintsCy, boxW, HUD_ROW_HINTS_H, D).forEach((o) => track(o));
  track(
    scene.add.text(textX, hudRowLabelY(rowY), 'PETUNJUK AKOR', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_LABEL,
      color: themeColor(GAME_THEME.hudMuted),
    }).setDepth(D + 2),
  );

  const hintsBtn = addHudButton(
    scene,
    innerLeft,
    hudRowButtonY(rowY),
    innerW,
    getChordHintsEnabled() ? 'NYALA' : 'MATI',
    getChordHintsEnabled(),
    D + 3,
    () => {
      setChordHintsEnabled(!getChordHintsEnabled());
      paintHintsBtn();
      bindings.onHintsChange?.();
    },
  );
  track(hintsBtn.bg);
  track(hintsBtn.label);

  const paintHintsBtn = () => {
    const on = getChordHintsEnabled();
    paintHudButton(hintsBtn, on ? 'NYALA' : 'MATI', on);
  };

  paintHintsBtn();
  soundButtons.forEach(paintSoundBtn);

  const unsubSound = subscribeSoundPreset(() => soundButtons.forEach(paintSoundBtn));
  const unsubHints = subscribeChordHints(() => {
    paintHintsBtn();
    bindings.onHintsChange?.();
  });

  return () => {
    unsubSound();
    unsubHints();
    objects.forEach((o) => o.destroy());
  };
}
