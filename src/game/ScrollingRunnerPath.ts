import Phaser from 'phaser';
import type { GameLayout } from './gameLayout';
import { GAME_THEME, SCENE_DEPTH } from './gameTheme';

export const SAND_TILE_KEY = 'sand-path-tile';
export const SAND_EDGE_TILE_KEY = 'sand-path-edge-tile';

const TILE_W = 96;
const TILE_H = 96;
const EDGE_BAND_H = 20;
const LANE_STRIP_H = 8;
const DASH_SPACING = 34;

function setNearestFilter(scene: Phaser.Scene, key: string) {
  scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
}

/** Tepi coklat tileable — transisi ke pasir di bagian bawah */
export function ensureSandEdgeTileTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(SAND_EDGE_TILE_KEY)) return;

  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  const h = EDGE_BAND_H;

  g.fillStyle(GAME_THEME.pathEdge, 1);
  g.fillRect(0, 0, TILE_W, h);

  for (let i = 0; i < 90; i++) {
    const px = Phaser.Math.Between(0, TILE_W - 4);
    const py = Phaser.Math.Between(0, h - 6);
    const color = Phaser.Math.RND.pick([
      GAME_THEME.pathDark,
      GAME_THEME.groundDark,
      GAME_THEME.pathEdge,
      GAME_THEME.pathLight,
    ]);
    g.fillStyle(color, Phaser.Math.FloatBetween(0.2, 0.55));
    g.fillRect(px, py, Phaser.Math.Between(2, 5), Phaser.Math.Between(2, 4));
  }

  for (let x = 0; x < TILE_W; x += 8) {
    g.fillStyle(GAME_THEME.pathDark, Phaser.Math.FloatBetween(0.15, 0.3));
    g.fillRect(x, Phaser.Math.Between(0, 4), 6, 2);
  }

  // Blending ke pasir (bawah tepi)
  for (let row = h - 8; row < h; row++) {
    const t = (row - (h - 8)) / 8;
    g.fillStyle(GAME_THEME.pathMain, 0.25 + t * 0.55);
    g.fillRect(0, row, TILE_W, 1);
    g.fillStyle(GAME_THEME.pathDark, 0.08 + t * 0.12);
    g.fillRect(0, row, TILE_W, 1);
  }

  g.generateTexture(SAND_EDGE_TILE_KEY, TILE_W, h);
  setNearestFilter(scene, SAND_EDGE_TILE_KEY);
  g.destroy();
}

/** Jalur gelap tipis di garis lari — nyatu dengan tepi coklat */
export function ensureLaneStripTexture(scene: Phaser.Scene): void {
  const key = 'sand-lane-strip-tile';
  if (scene.textures.exists(key)) return;

  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(GAME_THEME.pathDark, 0.55);
  g.fillRect(0, 0, TILE_W, LANE_STRIP_H);

  for (let i = 0; i < 50; i++) {
    const px = Phaser.Math.Between(0, TILE_W - 3);
    const py = Phaser.Math.Between(0, LANE_STRIP_H - 2);
    g.fillStyle(
      Phaser.Math.RND.pick([GAME_THEME.pathEdge, GAME_THEME.pathMark, GAME_THEME.pathDark]),
      Phaser.Math.FloatBetween(0.25, 0.5),
    );
    g.fillRect(px, py, Phaser.Math.Between(2, 4), 2);
  }

  g.generateTexture(key, TILE_W, LANE_STRIP_H);
  setNearestFilter(scene, key);
  g.destroy();
}

const LANE_STRIP_KEY = 'sand-lane-strip-tile';

/** Buat tekstur pasir pixel (tileable) — atas sedikit gelap agar nyatu dengan tepi */
export function ensureSandTileTexture(scene: Phaser.Scene): void {
  if (scene.textures.exists(SAND_TILE_KEY)) return;

  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  g.fillStyle(GAME_THEME.pathMain, 1);
  g.fillRect(0, 0, TILE_W, TILE_H);

  for (let row = 0; row < 10; row++) {
    g.fillStyle(GAME_THEME.pathDark, 0.04 + row * 0.018);
    g.fillRect(0, row, TILE_W, 1);
  }

  for (let i = 0; i < 140; i++) {
    const px = Phaser.Math.Between(0, TILE_W - 5);
    const py = Phaser.Math.Between(0, TILE_H - 5);
    const color = Phaser.Math.RND.pick([
      GAME_THEME.pathDark,
      GAME_THEME.pathLight,
      GAME_THEME.pathMark,
      GAME_THEME.pathEdge,
    ]);
    g.fillStyle(color, Phaser.Math.FloatBetween(0.12, 0.42));
    g.fillRect(px, py, Phaser.Math.Between(2, 6), Phaser.Math.Between(2, 5));
  }

  for (let row = 0; row < TILE_H; row += 14) {
    g.fillStyle(GAME_THEME.pathLight, Phaser.Math.FloatBetween(0.04, 0.1));
    g.fillRect(0, row, TILE_W, Phaser.Math.Between(2, 4));
  }

  g.generateTexture(SAND_TILE_KEY, TILE_W, TILE_H);
  setNearestFilter(scene, SAND_TILE_KEY);
  g.destroy();
}

/**
 * Jalur pasir bergulir — tepi coklat + pasir + garis lari, satu kecepatan scroll.
 */
export class ScrollingRunnerPath {
  private edgeLayer: Phaser.GameObjects.TileSprite;
  private sandLayer: Phaser.GameObjects.TileSprite;
  private laneStrip: Phaser.GameObjects.TileSprite;
  private dashes: { mark: Phaser.GameObjects.Rectangle; shade: Phaser.GameObjects.Rectangle }[] =
    [];
  private dashOffset = 0;
  private scrollX = 0;
  private readonly laneY: number;
  private readonly screenW: number;

  constructor(
    private scene: Phaser.Scene,
    width: number,
    _height: number,
    layout: Pick<GameLayout, 'pathTop' | 'pathHeight' | 'pathSurfaceY'>,
  ) {
    ensureSandEdgeTileTexture(scene);
    ensureSandTileTexture(scene);
    ensureLaneStripTexture(scene);

    const { pathTop, pathHeight, pathSurfaceY: laneY } = layout;
    const depth = SCENE_DEPTH.path;
    this.laneY = laneY;
    this.screenW = width;

    this.edgeLayer = scene.add
      .tileSprite(0, pathTop, width + TILE_W, EDGE_BAND_H, SAND_EDGE_TILE_KEY)
      .setOrigin(0, 0)
      .setDepth(depth);

    const sandY = pathTop + EDGE_BAND_H;
    const sandH = pathHeight - EDGE_BAND_H;

    this.sandLayer = scene.add
      .tileSprite(0, sandY, width + TILE_W, sandH, SAND_TILE_KEY)
      .setOrigin(0, 0)
      .setDepth(depth)
      .setTileScale(1);

    this.laneStrip = scene.add
      .tileSprite(0, laneY - LANE_STRIP_H / 2, width + TILE_W, LANE_STRIP_H, LANE_STRIP_KEY)
      .setOrigin(0, 0)
      .setDepth(depth + 0.05);

    const dashCount = Math.ceil(width / DASH_SPACING) + 3;
    for (let i = 0; i < dashCount; i++) {
      const x = 12 + i * DASH_SPACING;
      const mark = scene.add
        .rectangle(x, laneY, 20, 5, GAME_THEME.pathMark, 0.82)
        .setDepth(depth + 0.15);
      const shade = scene.add
        .rectangle(x + 10, laneY + 1, 20, 4, GAME_THEME.pathDark, 0.22)
        .setDepth(depth + 0.15);
      this.dashes.push({ mark, shade });
    }
  }

  update(deltaMs: number, speedPxPerSec: number) {
    if (speedPxPerSec <= 0) return;
    const dx = speedPxPerSec * (deltaMs / 1000);

    this.scrollX += dx;
    this.edgeLayer.tilePositionX = this.scrollX;
    this.sandLayer.tilePositionX = this.scrollX;
    this.laneStrip.tilePositionX = this.scrollX;

    this.dashOffset = (this.dashOffset + dx) % DASH_SPACING;

    this.dashes.forEach((dash, i) => {
      let x = 12 + i * DASH_SPACING - this.dashOffset;
      const span = this.screenW + DASH_SPACING * 2;
      while (x < -40) x += span;
      while (x > this.screenW + 40) x -= span;
      dash.mark.x = x;
      dash.shade.x = x + 10;
    });
  }

  destroy() {
    this.edgeLayer.destroy();
    this.sandLayer.destroy();
    this.laneStrip.destroy();
    this.dashes.forEach((d) => {
      d.mark.destroy();
      d.shade.destroy();
    });
    this.dashes = [];
  }
}

export function createScrollingRunnerPath(
  scene: Phaser.Scene,
  width: number,
  height: number,
  layout: Pick<GameLayout, 'pathTop' | 'pathHeight' | 'pathSurfaceY'>,
): ScrollingRunnerPath {
  return new ScrollingRunnerPath(scene, width, height, layout);
}
