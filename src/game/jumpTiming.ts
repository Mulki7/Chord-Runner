import { JUMP_VELOCITY_Y, PLAYER_GRAVITY } from './gameTheme';

/** Saat mendarat, pusat batu harus sudah lewat kiri player (px) */
export const JUMP_LAND_PAST_PLAYER_PX = 90;

/** Lompat di jendela jarak atas (dekat batas maksimum, bukan saat sudah mepet) */
export const JUMP_TRIGGER_BAND_PX = 32;

/** Durasi penuh di udara (naik + turun), detik */
export function getJumpAirTimeSec(): number {
  return (2 * Math.abs(JUMP_VELOCITY_Y)) / PLAYER_GRAVITY;
}

/**
 * Jarak maks batu → player saat lompat dimulai.
 * Rumus: saat mendarat (T detik), batu bergerak speed×T ke kiri → harus sudah lewat player.
 */
export function getJumpTriggerDistance(obstacleSpeedPxPerSec: number): number {
  const travelDuringJump = obstacleSpeedPxPerSec * getJumpAirTimeSec();
  return Math.max(
    72,
    Math.round(travelDuringJump - JUMP_LAND_PAST_PLAYER_PX),
  );
}

/** Apakah jarak masuk zona lompat awal (bukan terlambat di depan batu) */
export function isInJumpTriggerWindow(
  dist: number,
  triggerDist: number,
): boolean {
  return (
    dist > 0 &&
    dist <= triggerDist &&
    dist >= triggerDist - JUMP_TRIGGER_BAND_PX
  );
}
