import Phaser from 'phaser';
import { addPixelHudPanel } from './drawHudPanel';
import { HUD_FONT_BODY, HUD_FONT_BTN, HUD_FONT_LABEL } from './hudLayout';
import { GAME_THEME, PIXEL_FONT, themeColor } from './gameTheme';

const BTN_W = 248;
const BTN_H = 30;
const ACCENT = GAME_THEME.playerAccent;
const BTN_BORDER = GAME_THEME.hudBorder;
const BTN_PRIMARY_BG = 0xfff8e8;
const BTN_SECONDARY_BG = 0xe8e8e0;

export type PausePanelOptions = {
  onResume: () => void;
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
): Phaser.GameObjects.GameObject[] {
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
  bg.on('pointerdown', () => onClick());

  return [bg, txt];
}

/** Popup pause — selaras game over / HUD krem */
export function buildPixelPausePanel(
  scene: Phaser.Scene,
  width: number,
  height: number,
  opts: PausePanelOptions,
  depth = 90,
): Phaser.GameObjects.GameObject[] {
  const D = depth;
  const cx = width / 2;
  const cy = height / 2;
  const panelW = 340;
  const panelH = 220;
  const created: Phaser.GameObjects.GameObject[] = [];

  const dim = scene.add.rectangle(cx, cy, width, height, 0x000000, 0.45).setDepth(D);
  created.push(dim);

  const panelParts = addPixelHudPanel(scene, cx, cy, panelW, panelH, D + 1);
  created.push(...panelParts);

  const title = scene.add
    .text(cx, cy - 52, 'JEDA', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_LABEL,
      color: themeColor(GAME_THEME.hudMuted),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);
  created.push(title);

  const hint = scene.add
    .text(cx, cy - 32, 'ESC · LANJUT', {
      fontFamily: PIXEL_FONT,
      fontSize: HUD_FONT_BODY,
      color: themeColor(GAME_THEME.hudText),
    })
    .setOrigin(0.5)
    .setDepth(D + 3);
  created.push(hint);

  created.push(
    ...addPanelButton(scene, cx, cy + 18, '▶  LANJUTKAN', true, D + 3, opts.onResume),
  );
  created.push(
    ...addPanelButton(scene, cx, cy + 58, '◀  KE MENU', false, D + 3, opts.onMenu),
  );

  return created;
}
