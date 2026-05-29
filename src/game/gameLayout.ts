import {
  CHORD_NOTIF_GAP_BELOW_HUD,
  CHORD_NOTIF_Y_RATIO,
  HUD_GAP,
  HUD_SIDE,
  hudBottomY,
  hudBoxWidth,
} from './hudLayout';
import { ROCK_SINK_BELOW_LANE } from './gameTheme';

/**
 * Layout responsif — semua posisi mengikuti ukuran layar (window / fullscreen).
 * Referensi desain: 1280×720.
 */
export type GameLayout = {
  width: number;
  height: number;
  groundY: number;
  pathHeight: number;
  pathTop: number;
  pathSurfaceY: number;
  groundColliderY: number;
  hudBarH: number;
  chordPanelY: number;
  chordCardW: number;
  chordCardH: number;
  playerY: number;
  playerHomeX: number;
  playerLandY: number;
  obstacleY: number;
  cloudMinY: number;
  cloudMaxY: number;
  settingsReserveW: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function computeGameLayout(width: number, height: number): GameLayout {
  const refH = 720;
  const scale = clamp(height / refH, 0.75, 1.35);

  const pathTop = Math.round(height * 0.82);
  const pathHeight = height - pathTop;
  const groundY = height;
  const laneY = pathTop + Math.round(clamp(22 * scale, 18, 28));
  const pathSurfaceY = laneY;
  const groundColliderY = laneY + Math.round(10 * scale);

  const hudBarH = hudBottomY();
  const settingsReserveW = hudBoxWidth(width) + HUD_SIDE + HUD_GAP;

  const chordCardW = Math.min(280, Math.max(240, width * 0.24));
  const chordCardH = Math.round(clamp(140 * scale, 132, 152));

  const hudBottom = hudBottomY();
  const chordPanelY = Math.round(
    clamp(
      height * CHORD_NOTIF_Y_RATIO,
      hudBottom + 50,
      pathTop - chordCardH * 0.75,
    ),
  );

  const playerHomeX = Math.round(width * 0.12);
  const playerLandY = laneY - Math.round(clamp(38 * scale, 32, 44));
  const obstacleY = laneY + Math.round(clamp(ROCK_SINK_BELOW_LANE * scale, 10, 16));

  const cloudMinY = Math.round(clamp(height * 0.1, 56, 90));
  const cloudMaxY = Math.round(clamp(height * 0.28, 140, 220));

  return {
    width,
    height,
    groundY,
    pathHeight,
    pathTop,
    pathSurfaceY,
    groundColliderY,
    hudBarH,
    chordPanelY,
    chordCardW,
    chordCardH,
    playerY: playerLandY,
    playerHomeX,
    playerLandY,
    obstacleY,
    cloudMinY,
    cloudMaxY,
    settingsReserveW,
  };
}
