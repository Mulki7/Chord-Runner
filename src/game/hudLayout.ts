/** Posisi, ukuran, & tipografi HUD — kiri/kanan/notif selaras */

export const HUD_TOP = 16;
export const HUD_SIDE = 18;
export const HUD_GAP = 10;
export const HUD_PAD_INNER = 14;

/** Label kecil di atas isi panel */
export const HUD_FONT_LABEL = '8px';
/** Nilai besar (skor) */
export const HUD_FONT_VALUE = '14px';
/** Teks baris tunggal (level) */
export const HUD_FONT_BODY = '8px';
/** Tombol Synth / Piano / NYALA */
export const HUD_FONT_BTN = '8px';
export const HUD_BTN_H = 26;
export const HUD_BTN_GAP = 8;

export const HUD_ROW_SCORE_H = 52;
export const HUD_ROW_LEVEL_H = 36;
export const HUD_ROW_LIVES_H = 44;

/** Tinggi stack kiri (skor + level + nyawa) */
export const HUD_LEFT_STACK_H =
  HUD_ROW_SCORE_H + HUD_GAP + HUD_ROW_LEVEL_H + HUD_GAP + HUD_ROW_LIVES_H;

/** Kanan: dua panel, total tinggi = kiri */
export const HUD_ROW_HINTS_H = HUD_ROW_LIVES_H;
export const HUD_ROW_SOUND_H = HUD_LEFT_STACK_H - HUD_GAP - HUD_ROW_HINTS_H;

export const HUD_STACK_H = HUD_LEFT_STACK_H;

export const CHORD_NOTIF_GAP_BELOW_HUD = 12;

/** Pusat kartu NEXT CHORD — % tinggi layar (langit, di atas laut) */
export const CHORD_NOTIF_Y_RATIO = 0.31;

export type HudColumnLayout = {
  boxW: number;
  cx: number;
  innerLeft: number;
  innerW: number;
  textX: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/** Lebar kotak HUD — mengikuti lebar layar */
export function hudBoxWidth(screenWidth: number): number {
  return Math.round(clamp(screenWidth * 0.14, 180, 220));
}

export function hudColumn(
  side: 'left' | 'right',
  screenWidth: number,
): HudColumnLayout {
  const boxW = hudBoxWidth(screenWidth);
  const pad = HUD_SIDE;
  if (side === 'left') {
    const cx = pad + boxW / 2;
    const innerLeft = pad + HUD_PAD_INNER;
    return { boxW, cx, innerLeft, innerW: boxW - HUD_PAD_INNER * 2, textX: innerLeft };
  }
  const cx = screenWidth - pad - boxW / 2;
  const innerLeft = screenWidth - pad - boxW + HUD_PAD_INNER;
  return { boxW, cx, innerLeft, innerW: boxW - HUD_PAD_INNER * 2, textX: innerLeft };
}

export function hudBottomY(): number {
  return HUD_TOP + HUD_STACK_H;
}

/** Y label & area tombol dalam satu baris panel */
export function hudRowLabelY(rowTop: number): number {
  return rowTop + 9;
}

export function hudRowButtonY(rowTop: number): number {
  return rowTop + 26;
}
