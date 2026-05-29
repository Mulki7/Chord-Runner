/** Palet visual in-game — pixel runner + musik (UPGRADED) */
export const GAME_THEME = {
  // Sky — vivid cyan gradient seperti image referensi
  skyTop:        0x0d8ec8,
  skyMid:        0x3ab8de,
  skyBottom:     0xb4e2f4,

  // Horizon haze (lavender purple — efek retro khas pixel runner)
  skyHaze:       0x9090c0,

  // Hills (pixel mountains)
  hill:          0x52bc52,
  hillFar:       0x3a9e3a,
  hillDark:      0x2d7a2d,
  hillLight:     0x6ed86e,
  hillSilhouette:0x4a7a9a,

  // Jalur lari di pantai (pasir / boardwalk pixel)
  pathMain:      0xf2d088,
  pathLight:     0xfae8a8,
  pathDark:      0xc8a060,
  pathEdge:      0x9a7048,
  pathMark:      0xe8c878,

  // Ground — lebih vibrant
  grass:         0x44c044,
  grassLine:     0x2a8824,
  ground:        0xb07840,
  groundDark:    0x704820,
  groundRock:    0xc89060,

  // Sky elements
  cloud:         0xffffff,
  cloudShadow:   0xd0dce8,
  star:          0xffffff,

  // Player (dino)
  playerBody:    0x424242,
  playerDark:    0x252525,
  playerLight:   0x686868,
  playerAccent:  0xff8c00,

  // HUD
  hudText:   0x383838,
  hudMuted:  0x5a6878,
  hudPanel:  0xf0f0e8,
  hudBorder: 0x484848,

  // Chord card
  chordCardBg:     0x0e1825,
  chordCardBorder: 0xff8c00,
  chordCardGlow:   0x4db830,

  // Feedback
  perfect:   0x44cc44,
  perfectBg: 0xd8f8d8,
  wrong:     0xe03030,
  wrongBg:   0xffe0e0,

  // Misc
  gameOverBg:      0x0e1825,
  countdown:       0xff8c00,
  countdownStroke: 0x484848,
} as const;

export const PIXEL_FONT = "'Press Start 2P', cursive";

/** Warna tema (number) → CSS hex untuk Phaser.Text */
export function themeColor(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`;
}

export const BEACH_BG_KEY = 'beach-bg';
export const ROCK_KEY = 'rock-obstacle';

/** Tinggi tampilan batu di jalur (px) */
export const ROCK_DISPLAY_HEIGHT = 104;
/** Seberapa jauh alas batu di bawah garis lari (sedikit tenggelam ke pasir) */
export const ROCK_SINK_BELOW_LANE = 12;

/** Fisika lompat — diselaraskan dengan tinggi batu */
export const PLAYER_GRAVITY = 1200;
/** v = √(2gh): cukup melewati puncak batu + margin */
const JUMP_CLEARANCE_PX = ROCK_DISPLAY_HEIGHT * 1.05 + 44;
export const JUMP_VELOCITY_Y = -Math.round(Math.sqrt(2 * PLAYER_GRAVITY * JUMP_CLEARANCE_PX));
export const JUMP_INVINCIBLE_MS = Math.round(
  ((2 * Math.abs(JUMP_VELOCITY_Y)) / PLAYER_GRAVITY) * 1000 + 180,
);

/** Urutan depth — gameplay di depan background asset */
export const SCENE_DEPTH = {
  background: 0,
  path: 4,
  hillsFar: 2,
  hills: 3,
  clouds: 4,
  ground: 5,
  grass: 6,
  player: 12,
  obstacle: 14,
  obstacleLabel: 15,
  feedback: 20,
  hud: 35,
} as const;