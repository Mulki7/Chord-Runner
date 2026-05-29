import Phaser from 'phaser';
import { BEACH_BG_KEY, SCENE_DEPTH } from './gameTheme';

/** Kecepatan scroll BG vs batu (0–1) — lebih lambat = kedalaman parallax */
export const BEACH_BG_PARALLAX = 0.34;

/**
 * Background pantai bergulir — dua panel gambar yang di-wrap horizontal.
 * (Asset panorama tidak tile-perfect; parallax lambat mengurangi seam terasa.)
 */
export class ScrollingBeachBackground {
  private panels: Phaser.GameObjects.Image[] = [];
  private segmentWidth = 0;

  constructor(
    private scene: Phaser.Scene,
    screenW: number,
    screenH: number,
    textureKey: string = BEACH_BG_KEY,
  ) {
    const frame = scene.textures.get(textureKey).get();
    const texW = frame.width;
    const texH = frame.height;
    const scale = Math.max(screenW / texW, screenH / texH);
    this.segmentWidth = texW * scale;

    const panelCount = Math.max(2, Math.ceil(screenW / this.segmentWidth) + 1);
    const cy = screenH / 2;

    for (let i = 0; i < panelCount; i++) {
      const img = scene.add
        .image(this.segmentWidth * (0.5 + i), cy, textureKey)
        .setScale(scale)
        .setOrigin(0.5, 0.5)
        .setDepth(SCENE_DEPTH.background)
        .setScrollFactor(0);
      this.panels.push(img);
    }
  }

  update(deltaMs: number, obstacleSpeedPxPerSec: number) {
    if (obstacleSpeedPxPerSec <= 0 || this.panels.length === 0) return;

    const dx = obstacleSpeedPxPerSec * BEACH_BG_PARALLAX * (deltaMs / 1000);
    const half = this.segmentWidth / 2;

    for (const panel of this.panels) {
      panel.x -= dx;
    }

    for (const panel of this.panels) {
      if (panel.x + half < 0) {
        const rightmost = Math.max(...this.panels.map((p) => p.x));
        panel.x = rightmost + this.segmentWidth;
      }
    }
  }

  destroy() {
    this.panels.forEach((p) => p.destroy());
    this.panels = [];
  }
}

export function createScrollingBeachBackground(
  scene: Phaser.Scene,
  width: number,
  height: number,
): ScrollingBeachBackground {
  return new ScrollingBeachBackground(scene, width, height);
}
