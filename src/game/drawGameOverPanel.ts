import Phaser from 'phaser';
import { addPixelHudPanel } from './drawHudPanel';
import {
  HUD_FONT_BODY,
  HUD_FONT_LABEL,
  HUD_FONT_VALUE,
  HUD_FONT_BTN,
} from './hudLayout';
import { GAME_THEME, PIXEL_FONT, themeColor } from './gameTheme';

const BTN_W = 248;
const BTN_H = 30;
const ACCENT = GAME_THEME.playerAccent;
const BTN_BORDER = GAME_THEME.hudBorder;
const BTN_PRIMARY_BG = 0xfff8e8;
const BTN_SECONDARY_BG = 0xe8e8e0;

export type GameOverPanelOptions = {
  finalScore: number;
  bestScore: number;
  prevBest: number;
  levelLabel: string;
  onPlayAgain: () => void;
  onMenu: () => void;
};

function addPanelButton(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  label: string,
  primary: boolean,
  depth: number,
  onClick: () => void,
) {
  const fill = primary ? BTN_PRIMARY_BG : BTN_SECONDARY_BG;
  const stroke = primary ? ACCENT : BTN_BORDER;
  const bg = scene.add
    .rectangle(cx, cy, BTN_W, BTN_H, fill)
    .setStrokeStyle(2, stroke)
    .setInteractive({ useHandCursor: true })
    .setDepth(depth);

  const txt = scene.add
    .text(cx, cy, label, {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_BTN,
      color: primary ? '#5c3a0a' : '#383838',
    })
    .setOrigin(0.5)
    .setDepth(depth + 1);

  const hoverFill = primary ? 0xfff4d4 : 0xf0f0e8;
  bg.on('pointerover', () => bg.setFillStyle(hoverFill));
  bg.on('pointerout', () => bg.setFillStyle(fill));
  bg.on('pointerdown', (_pointer: Phaser.Input.Pointer) => onClick());

  return { bg, txt };
}

/** Popup game over — selaras HUD / kartu akor (krem + garis oranye) */
export function buildPixelGameOverPanel(
  scene: Phaser.Scene,
  width: number,
  height: number,
  opts: GameOverPanelOptions,
  depth = 100,
): void {
  const D = depth;
  const cx = width / 2;
  const cy = height / 2;
  const panelW = 380;
  const panelH = 292;

  scene.add.rectangle(cx, cy, width, height, 0x000000, 0.55).setDepth(D);

  addPixelHudPanel(scene, cx, cy, panelW, panelH, D + 1);

  const innerW = panelW - 40;

  scene.add
    .text(cx, cy - 118, 'GAME OVER', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_LABEL,
      color: themeColor(GAME_THEME.hudMuted),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);

  scene.add
    .text(cx, cy - 100, 'SKOR KAMU', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_LABEL,
      color: themeColor(GAME_THEME.hudMuted),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);

  scene.add
    .text(cx, cy - 78, String(opts.finalScore).padStart(5, '0'), {
      fontFamily: PIXEL_FONT,
      fontSize: '13px',
      color: themeColor(GAME_THEME.playerAccent),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);

  scene.add
    .rectangle(cx, cy - 58, innerW, 1, 0xd8d4cc, 1)
    .setDepth(D + 2);

  scene.add
    .text(cx, cy - 44, `BEST · ${opts.levelLabel}`, {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_BODY,
      color: themeColor(GAME_THEME.hudMuted),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);

  scene.add
    .text(cx, cy - 28, String(opts.bestScore).padStart(5, '0'), {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_VALUE,
      color: themeColor(GAME_THEME.hudText),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);

  if (opts.finalScore > opts.prevBest && opts.finalScore > 0) {
    scene.add
      .text(cx, cy - 8, '★ REKOR BARU ★', {
        fontFamily: PIXEL_FONT,
        fontSize: HUD_FONT_BODY,
        color: themeColor(GAME_THEME.perfect),
      })
      .setOrigin(0.5)
      .setDepth(D + 3);
  }

  addPanelButton(scene, cx, cy + 52, '▶  MAIN LAGI', true, D + 3, opts.onPlayAgain);
  addPanelButton(scene, cx, cy + 92, '◀  MENU', false, D + 3, opts.onMenu);
}
