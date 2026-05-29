import menuBgmUrl from '../assets/Hutan Piksel.mp3';

let audio: HTMLAudioElement | null = null;
let practiceModeActive = false;
/** Saat true, BGM menu tidak boleh diputar (mis. saat GameScene / countdown). */
let menuBgmSuppressed = false;

function getAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(menuBgmUrl);
    audio.loop = true;
    audio.volume = 0.45;
  }
  return audio;
}

/** Blokir BGM menu saat mode practice (termasuk listener Phaser keydown) */
export function setPracticeMode(active: boolean) {
  practiceModeActive = active;
  if (active) stopMenuMusic();
}

/** Blokir BGM menu selama gameplay (termasuk hitungan mundur). */
export function setMenuBgmSuppressed(suppress: boolean) {
  menuBgmSuppressed = suppress;
  if (suppress) stopMenuMusic();
}

export function playMenuMusic() {
  if (practiceModeActive || menuBgmSuppressed) return;
  const track = getAudio();
  if (!track.paused) return;
  track.play().catch(() => {
    // Browser may block autoplay until user interacts
  });
}

export function stopMenuMusic() {
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
}

export function unlockMenuMusic() {
  if (practiceModeActive || menuBgmSuppressed) return;
  playMenuMusic();
}
