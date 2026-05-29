import Phaser from 'phaser';
import {
  PIANO_BLACK_KEYS,
  PIANO_WHITE_KEYS,
  pianoKeyLabel,
} from '../data/pianoLayout';

export function drawPianoDiagramPhaser(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  activeKeys: string[],
  depth: number,
  scale = 1,
): Phaser.GameObjects.GameObject[] {
  const items: Phaser.GameObjects.GameObject[] = [];
  const whiteW = 20 * scale;
  const whiteH = 40 * scale;
  const blackW = 13 * scale;
  const blackH = 24 * scale;
  const totalW = PIANO_WHITE_KEYS.length * whiteW;
  const startX = cx - totalW / 2 + whiteW / 2;

  PIANO_WHITE_KEYS.forEach((k, i) => {
    const kx = startX + i * whiteW;
    const isActive = activeKeys.includes(k);
    items.push(
      scene.add
        .rectangle(kx, cy + 4 * scale, whiteW - 2, whiteH, isActive ? 0xff8c00 : 0xffffff)
        .setStrokeStyle(1, isActive ? 0x8b4513 : 0xbbbbbb)
        .setDepth(depth),
    );
    items.push(
      scene.add
        .text(kx, cy + 14 * scale, pianoKeyLabel(k), {
          fontFamily: "'Press Start 2P', cursive",
          fontSize: isActive ? `${Math.max(5, Math.round(6 * scale))}px` : `${Math.max(4, Math.round(5 * scale))}px`,
          color: isActive ? '#ffffff' : '#999999',
        })
        .setOrigin(0.5)
        .setDepth(depth + 1),
    );
  });

  PIANO_BLACK_KEYS.forEach(({ key, afterWhite }) => {
    const kx = startX + (afterWhite + 1) * whiteW - whiteW / 2;
    const isActive = activeKeys.includes(key);
    items.push(
      scene.add
        .rectangle(kx, cy - blackH / 2 + 2 * scale, blackW, blackH, isActive ? 0xffa040 : 0x2a2a2a)
        .setStrokeStyle(1, isActive ? 0xff8c00 : 0x111111)
        .setDepth(depth + 2),
    );
    items.push(
      scene.add
        .text(kx, cy - 2 * scale, pianoKeyLabel(key), {
          fontFamily: "'Press Start 2P', cursive",
          fontSize: `${Math.max(4, Math.round(5 * scale))}px`,
          color: isActive ? '#1a1a2e' : '#cccccc',
        })
        .setOrigin(0.5)
        .setDepth(depth + 3),
    );
  });

  return items;
}
