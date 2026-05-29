import Phaser from 'phaser';
import {
  GAME_THEME,
  JUMP_INVINCIBLE_MS,
  JUMP_VELOCITY_Y,
  PLAYER_GRAVITY,
  SCENE_DEPTH,
} from '../game/gameTheme';

/** Helper buat rectangle dan langsung masuk container */
function px(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  alpha = 1,
): Phaser.GameObjects.Rectangle {
  const r = new Phaser.GameObjects.Rectangle(scene, x, y, w, h, color, alpha);
  container.add(r);
  return r;
}

/**
 * Dinosaurus pixel art — siluet jelas, menghadap kanan.
 * Struktur: kepala besar + moncong + mata, leher, badan, ekor, dua kaki bergantian.
 */
export class Player extends Phaser.GameObjects.Container {
  private legFront!: Phaser.GameObjects.Rectangle;
  private legBack!: Phaser.GameObjects.Rectangle;
  private footFront!: Phaser.GameObjects.Rectangle;
  private footBack!: Phaser.GameObjects.Rectangle;
  private dinoBody!: Phaser.GameObjects.Rectangle;   // renamed: bukan 'body' (konflik Phaser)
  private dinoHead!: Phaser.GameObjects.Rectangle;   // renamed: bukan 'head'
  private dinoNeck!: Phaser.GameObjects.Rectangle;
  private dinoTail!: Phaser.GameObjects.Rectangle;
  private dinoArm!: Phaser.GameObjects.Rectangle;
  private torsoFlash!: Phaser.GameObjects.Rectangle; // untuk hurt flash

  private isJumping = false;
  private jumpInvincibleUntil = 0;
  private runTweens: Phaser.Tweens.Tween[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.buildDino(scene);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(SCENE_DEPTH.player);

    const phys = this.body as Phaser.Physics.Arcade.Body;
    phys.setGravityY(PLAYER_GRAVITY);
    phys.setCollideWorldBounds(false);
    phys.setSize(36, 58);
    phys.setOffset(-18, -14);

    this.setY(y);
    this.startRunAnimation();
  }

  private buildDino(scene: Phaser.Scene) {
    const C = GAME_THEME.playerBody;    // warna utama
    const D = GAME_THEME.playerDark;    // gelap
    const L = GAME_THEME.playerLight;   // terang
    const A = GAME_THEME.playerAccent;  // oranye aksen

    // ── EKOR (kiri-bawah, digambar duluan supaya di belakang) ──────────
    this.dinoTail = px(scene, this, -28, 14, 22, 10, D);
    px(scene, this, -40, 20, 14,  8, D);
    px(scene, this, -48, 24,  8,  6, D);

    // ── KAKI BELAKANG ─────────────────────────────────────────────────
    this.legBack  = px(scene, this, -10, 26, 12, 20, D);
    this.footBack = px(scene, this, -14, 38, 18,  8, D);

    // ── BADAN UTAMA ───────────────────────────────────────────────────
    this.dinoBody  = px(scene, this, -2, 10, 38, 28, C);
    this.torsoFlash = this.dinoBody;
    px(scene, this,  4,  6, 16, 14, L, 0.25); // highlight
    px(scene, this, -2, 20, 38,  8, L, 0.12); // perut

    // ── KAKI DEPAN ────────────────────────────────────────────────────
    this.legFront  = px(scene, this,  10, 26, 12, 20, D);
    this.footFront = px(scene, this,   6, 38, 18,  8, D);

    // ── LENGAN KECIL (T-Rex style) ────────────────────────────────────
    this.dinoArm = px(scene, this, 16, 4, 10, 7, D);
    px(scene, this, 22, 8, 6, 5, D); // jari

    // ── LEHER ─────────────────────────────────────────────────────────
    this.dinoNeck = px(scene, this, 10, -8, 16, 14, C);

    // ── KEPALA ────────────────────────────────────────────────────────
    this.dinoHead = px(scene, this, 14, -26, 34, 26, C);
    px(scene, this, 28, -18, 16, 14, C);       // moncong
    px(scene, this, 10, -32, 20,  8, L, 0.3);  // highlight atas
    px(scene, this, 36, -20,  4,  4, D);       // lubang hidung
    px(scene, this, 22, -12, 18,  3, D, 0.6);  // mulut

    // ── MATA ──────────────────────────────────────────────────────────
    px(scene, this, 18, -28, 12, 10, 0xffffff); // bola mata
    px(scene, this, 22, -26,  6,  7, 0x111111); // pupil
    px(scene, this, 20, -28,  3,  3, 0xffffff, 0.9); // kilap
    px(scene, this, 16, -34, 14,  4, A);        // alis oranye

    // ── SISIK PUNGGUNG ────────────────────────────────────────────────
    px(scene, this,  2, -4,  6, 10, A, 0.8);
    px(scene, this, -4, -2,  5,  8, A, 0.6);
    px(scene, this, -10, 0,  4,  6, A, 0.4);
  }

  private startRunAnimation() {
    this.runTweens.forEach(t => t.stop());
    this.runTweens = [];

    // Kaki depan: maju (turun)
    this.runTweens.push(this.scene.tweens.add({
      targets: this.legFront,
      y: { from: 22, to: 30 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    }));
    this.runTweens.push(this.scene.tweens.add({
      targets: this.footFront,
      y: { from: 34, to: 42 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    }));

    // Kaki belakang: berlawanan fase (delay 90ms = setengah siklus)
    this.runTweens.push(this.scene.tweens.add({
      targets: this.legBack,
      y: { from: 30, to: 22 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 90,
    }));
    this.runTweens.push(this.scene.tweens.add({
      targets: this.footBack,
      y: { from: 42, to: 34 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 90,
    }));

    // Badan bob halus
    this.runTweens.push(this.scene.tweens.add({
      targets: this.dinoBody,
      y: { from: 10, to: 13 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    }));

    // Kepala & leher ikut bob (sedikit lebih kecil)
    this.runTweens.push(this.scene.tweens.add({
      targets: [this.dinoHead, this.dinoNeck],
      y: '+=2',
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    }));

    // Ekor kibas berlawanan badan
    this.runTweens.push(this.scene.tweens.add({
      targets: this.dinoTail,
      y: { from: 12, to: 17 },
      duration: 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 90,
    }));

    // Lengan kecil goyang
    this.runTweens.push(this.scene.tweens.add({
      targets: this.dinoArm,
      y: { from: 4, to: 8 },
      duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: 45,
    }));
  }

  snapToLane(laneCenterY: number) {
    this.isJumping = false;
    this.setY(laneCenterY);
    const phys = this.body as Phaser.Physics.Arcade.Body;
    if (phys) { phys.setVelocity(0, 0); phys.reset(this.x, laneCenterY); }
  }

  clampToLane(laneCenterY: number) {
    const phys = this.body as Phaser.Physics.Arcade.Body;
    if (!phys) return;
    if (this.isJumping && this.y >= laneCenterY - 4 && phys.velocity.y >= 0) {
      this.setY(laneCenterY);
      phys.setVelocityY(0);
      this.land();
      return;
    }
    if (!this.isJumping && Math.abs(this.y - laneCenterY) > 2) {
      this.setY(laneCenterY);
      phys.setVelocityY(0);
    }
  }

  resetAfterHit(homeX: number, laneCenterY: number) {
    this.isJumping = false;
    this.angle = 0;
    this.setAlpha(1);
    this.setPosition(homeX, laneCenterY);
    const phys = this.body as Phaser.Physics.Arcade.Body;
    if (phys) { phys.setVelocity(0, 0); phys.reset(homeX, laneCenterY); }
  }

  canJump(): boolean { return !this.isJumping; }

  forceJump() {
    const phys = this.body as Phaser.Physics.Arcade.Body;
    phys.setVelocityY(JUMP_VELOCITY_Y);
    this.isJumping = true;
    this.jumpInvincibleUntil = this.scene.time.now + JUMP_INVINCIBLE_MS;
    this.angle = 0;

    this.scene.tweens.add({
      targets: this, angle: -15, duration: 120, yoyo: true, ease: 'Quad.easeOut',
    });
    this.scene.tweens.add({
      targets: this, scaleY: 1.15, scaleX: 0.88, duration: 80, yoyo: true,
    });
  }

  land() {
    if (this.isJumping) {
      this.isJumping = false;
      this.angle = 0;
      this.scene.tweens.add({
        targets: this, scaleY: 0.84, scaleX: 1.12, duration: 65, yoyo: true,
      });
    }
  }

  isJumpInvincible(now: number): boolean { return now < this.jumpInvincibleUntil; }

  hurt(homeX: number, laneCenterY: number) {
    this.resetAfterHit(homeX, laneCenterY);
    this.scene.cameras.main.shake(220, 0.014);
    this.scene.tweens.add({
      targets: this, alpha: 0.3, duration: 70, yoyo: true, repeat: 4,
      onComplete: () => this.setAlpha(1),
    });
    this.torsoFlash.setFillStyle(GAME_THEME.wrong);
    this.scene.time.delayedCall(420, () => {
      this.torsoFlash.setFillStyle(GAME_THEME.playerBody);
    });
  }
}
