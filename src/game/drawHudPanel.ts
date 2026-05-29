import Phaser from 'phaser';
import { GAME_THEME } from './gameTheme';

/** Panel pixel krem + bayangan + garis oranye bawah (sama PixelHudBox) */
export function addPixelHudPanel(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  w: number,
  h: number,
  depth: number,
): Phaser.GameObjects.GameObject[] {
  const shadow = scene.add
    .rectangle(cx + 3, cy + 3, w, h, GAME_THEME.hudBorder, 0.22)
    .setDepth(depth);
  const box = scene.add.rectangle(cx, cy, w, h, GAME_THEME.hudPanel, 1).setDepth(depth + 1);
  box.setStrokeStyle(2, GAME_THEME.hudBorder);

  const accentY = cy + h / 2 - 4;
  const accent = scene.add
    .rectangle(cx, accentY, w - 10, 3, GAME_THEME.playerAccent, 1)
    .setDepth(depth + 2);

  return [shadow, box, accent];
}
