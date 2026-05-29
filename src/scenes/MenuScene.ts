import Phaser from 'phaser';
import beachBgUrl from '../assets/background/Beach.png';
import { drawBeachBackground } from '../game/drawGameEnvironment';
import { BEACH_BG_KEY } from '../game/gameTheme';
import { emitActiveScene } from '../utils/gameEvents';
import {
  playMenuMusic,
  setMenuBgmSuppressed,
  stopMenuMusic,
  unlockMenuMusic,
} from '../systems/BackgroundMusic';

/** Latar pantai (asset sama dengan gameplay) — UI di React (MenuOverlay). */
export class MenuScene extends Phaser.Scene {
  private beachBg: Phaser.GameObjects.Image | null = null;

  constructor() {
    super('MenuScene');
  }

  preload() {
    this.load.image(BEACH_BG_KEY, beachBgUrl);
  }

  create() {
    emitActiveScene(this.game, 'MenuScene');
    this.drawBackground();
    this.scale.on('resize', this.onResize, this);

    setMenuBgmSuppressed(false);
    playMenuMusic();
    this.input.once('pointerdown', unlockMenuMusic);
    this.input.keyboard?.once('keydown', unlockMenuMusic);
  }

  shutdown() {
    stopMenuMusic();
    this.beachBg?.destroy();
    this.beachBg = null;
    this.scale.off('resize', this.onResize, this);
  }

  private onResize = () => {
    this.beachBg?.destroy();
    this.beachBg = null;
    this.drawBackground();
  };

  private drawBackground() {
    const { width, height } = this.scale;
    this.beachBg = drawBeachBackground(this, width, height);
  }
}
