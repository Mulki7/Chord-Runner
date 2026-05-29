import Phaser from 'phaser';
import { GAME_THEME, PIXEL_FONT } from './gameTheme';
import { HUD_BTN_GAP, HUD_BTN_H, HUD_FONT_BTN } from './hudLayout';

const ACCENT = GAME_THEME.playerAccent;
const BTN_BORDER = GAME_THEME.hudBorder;
const BTN_ACTIVE_BG = 0xfff8e8;
const BTN_IDLE_BG = 0xe8e8e0;

export type PixelHudButton = {
  bg: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
};

export function addHudButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  label: string,
  active: boolean,
  depth: number,
  onClick: () => void,
): PixelHudButton {
  const bg = scene.add
    .rectangle(x + w / 2, y + HUD_BTN_H / 2, w, HUD_BTN_H, active ? BTN_ACTIVE_BG : BTN_IDLE_BG)
    .setStrokeStyle(2, active ? ACCENT : BTN_BORDER)
    .setInteractive({ useHandCursor: true })
    .setDepth(depth);
  const txt = scene.add
    .text(x + w / 2, y + HUD_BTN_H / 2, label, {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_BTN,
      color: active ? '#5c3a0a' : '#383838',
    })
    .setOrigin(0.5)
    .setDepth(depth + 1);
  bg.on('pointerdown', onClick);
  return { bg, label: txt };
}

export function paintHudButton(btn: PixelHudButton, label: string, active: boolean) {
  btn.bg.setFillStyle(active ? BTN_ACTIVE_BG : BTN_IDLE_BG);
  btn.bg.setStrokeStyle(2, active ? ACCENT : BTN_BORDER);
  btn.label.setText(label);
  btn.label.setColor(active ? '#5c3a0a' : '#383838');
}

export function addHudButtonPair(
  scene: Phaser.Scene,
  innerLeft: number,
  innerW: number,
  y: number,
  depth: number,
  labels: [string, string],
  isActive: (index: 0 | 1) => boolean,
  onSelect: (index: 0 | 1) => void,
): [PixelHudButton, PixelHudButton] {
  const btnW = (innerW - HUD_BTN_GAP) / 2;
  const a = addHudButton(
    scene,
    innerLeft,
    y,
    btnW,
    labels[0],
    isActive(0),
    depth,
    () => onSelect(0),
  );
  const b = addHudButton(
    scene,
    innerLeft + btnW + HUD_BTN_GAP,
    y,
    btnW,
    labels[1],
    isActive(1),
    depth,
    () => onSelect(1),
  );
  return [a, b];
}
