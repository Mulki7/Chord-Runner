import Phaser from 'phaser';
import type { ChordData } from '../data/chords';
import { PIXEL_FONT, GAME_THEME, themeColor } from './gameTheme';
import { addPixelHudPanel } from './drawHudPanel';
import { HUD_FONT_LABEL } from './hudLayout';
import { drawPianoDiagramPhaser } from '../utils/drawPianoPhaser';

const PIANO_SCALE = 0.82;
const PIANO_HALF_H = 24;
const CHORD_NAME_FONT = '13px';

export type ChordNotifLayout = {
  cardW: number;
  cardH: number;
};

/**
 * Kartu petunjuk akor — minimal, tanpa kotak dalam, jarak dihitung dari bawah.
 */
export function buildChordNotification(
  scene: Phaser.Scene,
  cx: number,
  cy: number,
  layout: ChordNotifLayout,
  chordData: ChordData,
  depth: number,
): Phaser.GameObjects.GameObject[] {
  const { cardW, cardH } = layout;
  const cardTop = cy - cardH / 2;
  const cardBottom = cy + cardH / 2;
  const innerW = cardW - 32;
  const D = depth;

  const items: Phaser.GameObjects.GameObject[] = [
    ...addPixelHudPanel(scene, cx, cy, cardW, cardH, D),
  ];

  const accentTop = cardBottom - 8;
  const pianoCy = accentTop - 14 - PIANO_HALF_H;
  const hintY = pianoCy - PIANO_HALF_H - 12;
  const nameY = cardTop + 40;
  const labelY = cardTop + 20;

  items.push(
    scene.add
      .text(cx, labelY, 'NEXT CHORD', {
        fontFamily: PIXEL_FONT,
        fontSize: HUD_FONT_LABEL,
        color: themeColor(GAME_THEME.hudMuted),
      })
      .setOrigin(0.5)
      .setDepth(D + 3),
  );

  items.push(
    scene.add
      .text(cx, nameY, chordData.label.toUpperCase(), {
        fontFamily: PIXEL_FONT,
        fontSize: CHORD_NAME_FONT,
        color: themeColor(GAME_THEME.playerAccent),
      })
      .setOrigin(0.5)
      .setDepth(D + 3),
  );

  items.push(
    scene.add
      .rectangle(cx, nameY + 14, innerW, 1, 0xd8d4cc, 1)
      .setDepth(D + 2),
  );

  items.push(
    scene.add
      .text(cx, hintY, 'TEKAN TUTS', {
        fontFamily: PIXEL_FONT,
        fontSize: HUD_FONT_LABEL,
        color: themeColor(GAME_THEME.hudMuted),
      })
      .setOrigin(0.5)
      .setDepth(D + 3),
  );

  items.push(...drawPianoDiagramPhaser(scene, cx, pianoCy, chordData.keys, D + 3, PIANO_SCALE));

  return items;
}
