import Phaser from 'phaser';
import type { GameLayout } from './gameLayout';
import { BEACH_BG_KEY, GAME_THEME, PIXEL_FONT, SCENE_DEPTH } from './gameTheme';

/**
 * Background pantai dari asset — cover penuh layar (resize mengikuti skala game).
 */
export function drawBeachBackground(
  scene: Phaser.Scene,
  width: number,
  height: number,
): Phaser.GameObjects.Image {
  const img = scene.add.image(width / 2, height / 2, BEACH_BG_KEY);
  const frame = img.frame;
  const texW = frame.width;
  const texH = frame.height;
  const scale = Math.max(width / texW, height / texH);
  img.setScale(scale).setScrollFactor(0).setDepth(SCENE_DEPTH.background);
  return img;
}

/** @deprecated Pakai createScrollingRunnerPath — jalur pasir bergulir */
export { createScrollingRunnerPath as drawRunnerPath } from './ScrollingRunnerPath';

/**
 * Langit gradien vivid — banyak band warna, bintang pixel,
 * ditambah horizon haze lavender untuk efek retro runner.
 */
export function drawSky(
  scene: Phaser.Scene,
  width: number,
  height: number,
  groundY: number,
) {
  const skyH = groundY - 4;

  // 10 band warna dari atas (cyan pekat) ke bawah (biru pucat)
  const bands = [
    0x0d8ec8,
    0x1898d0,
    0x26a4d8,
    0x38b2de,
    0x4ebee4,
    0x68c8e8,
    0x84d2ec,
    0x9edaf0,
    0xa8daf0,
    0xb4e2f4,
  ];

  const bandH = skyH / bands.length;
  bands.forEach((color, i) => {
    scene.add
      .rectangle(width / 2, i * bandH + bandH / 2, width, bandH + 2, color)
      .setDepth(0);
  });

  // Horizon haze — strip lavender/ungu tipis khas pixel runner retro
  scene.add
    .rectangle(width / 2, groundY - 72, width, 88, GAME_THEME.skyHaze, 0.26)
    .setDepth(1);
  scene.add
    .rectangle(width / 2, groundY - 38, width, 52, 0xa8a8cc, 0.16)
    .setDepth(1);

  // Bintang pixel di langit atas
  const starChars = ['✦', '·', '✧', '·', '+'];
  for (let s = 0; s < 24; s++) {
    const sx = Phaser.Math.Between(20, width - 20);
    const sy = Phaser.Math.Between(18, (skyH * 2) / 5);
    scene.add
      .text(sx, sy, starChars[s % starChars.length], {
        fontFamily: PIXEL_FONT,
        fontSize: `${Phaser.Math.Between(6, 10)}px`,
        color: '#ffffff',
      })
      .setAlpha(Phaser.Math.FloatBetween(0.25, 0.8))
      .setDepth(1);
  }
}

type HillPalette = {
  main: number;
  dark: number;
  light: number;
  far?: boolean;
};

/** Satu puncak bukit dari baris lebar (dalam blok pixel). */
function drawPixelPeak(
  scene: Phaser.Scene,
  centerX: number,
  baseY: number,
  rowWidths: number[],
  block: number,
  palette: HillPalette,
  depth: number,
) {
  const { main, dark, light } = palette;

  rowWidths.forEach((cols, row) => {
    if (cols <= 0) return;
    const y = baseY - row * block - block / 2;
    const rowW = cols * block - 2;
    const x = centerX;

    scene.add.rectangle(x, y, rowW, block - 1, main).setDepth(depth);

    const leftX = x - rowW / 2 + block / 2;
    scene.add.rectangle(leftX, y, block - 2, block - 1, dark, 0.9).setDepth(depth);

    if (row >= rowWidths.length - 3) {
      const topX = x - rowW / 4;
      scene.add.rectangle(topX, y, Math.max(block, rowW * 0.35), block - 2, light, 0.55).setDepth(depth);
    }
  });
}

/**
 * Bukit pixel art besar (profil seperti sketsa) — depth di belakang tanah & kaktus.
 */
export function drawHorizonHills(
  scene: Phaser.Scene,
  width: number,
  groundY: number,
) {
  const block = Math.max(10, Math.min(14, Math.round(width / 120)));
  const baseY = groundY - 8;
  const farDepth = SCENE_DEPTH.hillsFar;
  const nearDepth = SCENE_DEPTH.hills;
  const scale = Math.max(1, Math.round(groundY / 260));

  const farPalette: HillPalette = {
    main: GAME_THEME.hillSilhouette,
    dark: 0x3a6580,
    light: 0x5a8aa8,
    far: true,
  };
  const nearPalette: HillPalette = {
    main: GAME_THEME.hill,
    dark: GAME_THEME.hillDark,
    light: GAME_THEME.hillLight,
  };

  // Siluet jauh (lebih rendah, di belakang)
  drawPixelPeak(
    scene,
    width * 0.12,
    baseY + 6,
    [8, 10, 11, 10, 8, 6, 4],
    block,
    farPalette,
    farDepth,
  );
  drawPixelPeak(
    scene,
    width * 0.55,
    baseY + 8,
    [10, 12, 13, 12, 10, 7, 5],
    block,
    farPalette,
    farDepth,
  );
  drawPixelPeak(
    scene,
    width * 0.88,
    baseY + 6,
    [7, 9, 10, 9, 7, 5, 3],
    block,
    farPalette,
    farDepth,
  );

  const widen = (rows: number[]) =>
    rows.map((c) => Math.min(24, c + Math.floor(scale * 1.5)));

  // Puncak utama — tinggi ~setengah langit (sketsa garis merah)
  drawPixelPeak(
    scene,
    width * 0.2,
    baseY,
    widen([12, 14, 16, 17, 17, 16, 15, 14, 12, 10, 8, 6, 4, 3, 2, 1]),
    block,
    nearPalette,
    nearDepth,
  );
  drawPixelPeak(
    scene,
    width * 0.4,
    baseY,
    widen([14, 17, 19, 21, 22, 22, 21, 20, 18, 16, 14, 12, 10, 8, 6, 4, 2, 1]),
    block,
    nearPalette,
    nearDepth,
  );
  drawPixelPeak(
    scene,
    width * 0.62,
    baseY,
    widen([13, 16, 18, 20, 21, 20, 19, 17, 15, 13, 11, 9, 7, 5, 3, 2, 1]),
    block,
    nearPalette,
    nearDepth,
  );
  drawPixelPeak(
    scene,
    width * 0.82,
    baseY,
    widen([11, 14, 16, 17, 17, 16, 15, 13, 11, 9, 7, 5, 3, 2, 1]),
    block,
    nearPalette,
    nearDepth,
  );

  // Tanah bawah bukit — strip hijau gelap menyambung ke grass
  scene.add
    .rectangle(width / 2, baseY + 4, width, 14, GAME_THEME.hillFar, 0.85)
    .setDepth(nearDepth);
}

/**
 * Awan pixel CHUNKY bergaya retro — lebih besar, lebih "blocky",
 * dengan bayangan di bawah untuk dimensi.
 */
export function createPixelClouds(
  scene: Phaser.Scene,
  width: number,
  minY: number,
  maxY: number,
  count = 10,
) {
  const configs: { x: number; y: number; s: number; speed: number }[] = [];
  for (let i = 0; i < count; i++) {
    configs.push({
      x: Phaser.Math.Between(Math.round(width * 0.04), Math.round(width * 0.96)),
      y: Phaser.Math.Between(minY, maxY),
      s: Phaser.Math.FloatBetween(0.72, 1.28),
      speed: Phaser.Math.Between(28000, 42000),
    });
  }

  configs.forEach(({ x: startX, y, s, speed }) => {
    const parts: Phaser.GameObjects.Rectangle[] = [];

    const block = (
      bx: number,
      by: number,
      bw: number,
      bh: number,
      color = 0xffffff,
      alpha = 1,
    ) =>
      parts.push(
        scene.add
          .rectangle(
            startX + bx * s,
            y + by * s,
            bw * s,
            bh * s,
            color,
            alpha,
          )
          .setDepth(SCENE_DEPTH.clouds),
      );

    // Bayangan di bawah awan
    block(8, 28, 84, 10, GAME_THEME.cloudShadow, 0.65);
    // Dasar awan (sedikit abu)
    block(4, 23, 76, 10, 0xe8eef4, 0.9);
    // Badan utama
    block(0,   10, 72, 26);
    block(-20, 18, 36, 20);
    block(32,  16, 40, 22);
    // Tonjolan atas
    block(-4,   0, 48, 20);
    block(20,  -6, 36, 20);
    block(4,  -12, 30, 16);

    parts.forEach((p) => {
      scene.tweens.add({
        targets: p,
        x: `-=${width + 340}`,
        duration: speed,
        repeat: -1,
        onRepeat: () => p.setX(p.x + width + 340),
      });
    });
  });
}

/**
 * Tanah berlapis: rumput pixel art di atas + tanah/batu coklat di bawah.
 */
export function drawGround(
  scene: Phaser.Scene,
  width: number,
  height: number,
  groundY: number,
) {
  const dirtH = height - groundY + 12;

  // Layer tanah (coklat)
  scene.add
    .rectangle(width / 2, groundY + dirtH / 2 + 8, width, dirtH, GAME_THEME.ground)
    .setDepth(SCENE_DEPTH.ground);

  // Strip rumput (vivid green)
  scene.add
    .rectangle(width / 2, groundY + 4, width, 14, GAME_THEME.grass)
    .setDepth(SCENE_DEPTH.grass);
  // Garis gelap di bawah rumput
  scene.add
    .rectangle(width / 2, groundY + 12, width, 4, GAME_THEME.grassLine)
    .setDepth(SCENE_DEPTH.grass);

  // Helai rumput pixel (vertikal kecil)
  for (let gx = 6; gx < width; gx += Phaser.Math.Between(13, 22)) {
    const tH = Phaser.Math.Between(5, 12);
    scene.add
      .rectangle(gx, groundY - tH / 2 + 1, 3, tH, GAME_THEME.grassLine, 0.7)
      .setDepth(SCENE_DEPTH.grass);
  }

  // Batu-batu bulat di tanah
  let gx = Phaser.Math.Between(8, 24);
  while (gx < width + 50) {
    const rw = Phaser.Math.Between(20, 38);
    const rh = Phaser.Math.Between(12, 24);
    const ry = groundY + 24 + Phaser.Math.Between(-3, 9);
    scene.add
      .ellipse(gx, ry, rw, rh, GAME_THEME.groundRock, 0.92)
      .setDepth(SCENE_DEPTH.ground);
    // Bayangan batu
    scene.add
      .ellipse(gx + 3, ry + 5, rw * 0.62, rh * 0.55, GAME_THEME.groundDark, 0.28)
      .setDepth(SCENE_DEPTH.ground);
    gx += Phaser.Math.Between(28, 58);
  }
}