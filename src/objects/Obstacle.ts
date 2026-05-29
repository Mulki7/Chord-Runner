import Phaser from 'phaser';
import {
  GAME_THEME,
  PIXEL_FONT,
  ROCK_DISPLAY_HEIGHT,
  ROCK_KEY,
  SCENE_DEPTH,
  themeColor,
} from '../game/gameTheme';

let obstacleIdSeq = 0;

/** Rintangan batu (sprite) + label akor di atas */
export class Obstacle extends Phaser.GameObjects.Container {
  public readonly notifyId = ++obstacleIdSeq;
  public chordName: string;
  public jumpResolved: boolean = false;
  public perfectShown: boolean = false;
  /** Akor sudah benar (PERFECT) — tunggu rintangan di depan untuk lompat */
  public primedForJump: boolean = false;

  private labelParts: Phaser.GameObjects.GameObject[] = [];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    chordName: string,
    speed: number,
  ) {
    super(scene, x, y);
    this.chordName = chordName;

    const shadow = scene.add.ellipse(2, 4, 72, 16, 0x000000, 0.22);

    const rock = scene.add.image(0, 0, ROCK_KEY);
    rock.setOrigin(0.5, 1);
    const rockScale = ROCK_DISPLAY_HEIGHT / rock.height;
    rock.setScale(rockScale);

    const labelY = -ROCK_DISPLAY_HEIGHT - 28;
    const labelBg = scene.add.rectangle(0, labelY, 92, 34, GAME_THEME.chordCardBg, 0.93);
    labelBg.setStrokeStyle(3, GAME_THEME.chordCardBorder);

    const glow = scene.add.rectangle(0, labelY, 96, 38, GAME_THEME.chordCardGlow, 0);
    glow.setStrokeStyle(2, GAME_THEME.chordCardGlow);

    const label = scene.add
      .text(0, labelY, chordName, {
        fontFamily: PIXEL_FONT,
        fontSize: '12px',
        color: '#FFB347',
      })
      .setOrigin(0.5);

    const arrow = scene.add
      .text(0, labelY + 22, '▼', {
        fontFamily: PIXEL_FONT,
        fontSize: '8px',
        color: themeColor(GAME_THEME.chordCardBorder),
      })
      .setOrigin(0.5);

    this.labelParts = [labelBg, glow, label, arrow];
    this.add([shadow, rock, ...this.labelParts]);

    scene.add.existing(this);
    this.setDepth(SCENE_DEPTH.obstacle);

    scene.physics.add.existing(this);

    const phys = this.body as Phaser.Physics.Arcade.Body;
    phys.setVelocityX(-speed);
    phys.setAllowGravity(false);

    // Hitbox hanya pangkal batu — visual boleh lewat di atasnya
    const bodyW = Math.round(rock.displayWidth * 0.55);
    const bodyH = Math.round(rock.displayHeight * 0.32);
    phys.setSize(bodyW, bodyH);
    phys.setOffset(-bodyW / 2, -bodyH);

    scene.tweens.add({
      targets: this.labelParts,
      y: '-=5',
      duration: 550,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.tweens.add({
      targets: glow,
      alpha: { from: 0.1, to: 0.45 },
      duration: 750,
      yoyo: true,
      repeat: -1,
    });
  }

  markCleared() {
    this.jumpResolved = true;
    this.primedForJump = false;
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (body) body.checkCollision.none = true;
  }

  update() {
    if (this.x < -200) {
      this.destroy();
    }
  }
}
