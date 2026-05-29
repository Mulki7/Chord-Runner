import Phaser from 'phaser';
import { Player } from '../objects/Player';
import { Obstacle } from '../objects/Obstacle';
import { CHORDS, LEVELS } from '../data/chords';
import { normalizePianoKey, PIANO_KEY_MIDI } from '../data/pianoLayout';
import { ChordDetector } from '../systems/ChordDetector';
import { MidiManager } from '../systems/MidiManager';
import { noteOn, noteOff, releaseAllNotes } from '../systems/AudioEngine';
import { buildChordNotification } from '../game/drawChordNotif';
import { setMenuBgmSuppressed, stopMenuMusic } from '../systems/BackgroundMusic';
import { emitActiveScene } from '../utils/gameEvents';
import { getHighScore, saveHighScore } from '../utils/highScore';
import { getChordHintsEnabled } from '../utils/chordHints';
import beachBgUrl from '../assets/background/Beach.png';
import rockUrl from '../assets/Rock.png';
import { BEACH_BG_KEY, GAME_THEME, PIXEL_FONT, ROCK_KEY, SCENE_DEPTH, themeColor } from '../game/gameTheme';
import { createScrollingBeachBackground, type ScrollingBeachBackground } from '../game/ScrollingBeachBackground';
import { createScrollingRunnerPath, type ScrollingRunnerPath } from '../game/ScrollingRunnerPath';
import { computeGameLayout, type GameLayout } from '../game/gameLayout';
import { addPixelHudPanel } from '../game/drawHudPanel';
import { buildRightHud } from '../game/drawRightHud';
import { buildPixelGameOverPanel } from '../game/drawGameOverPanel';
import { buildPixelPausePanel } from '../game/drawPausePanel';
import {
  getJumpTriggerDistance,
  isInJumpTriggerWindow,
} from '../game/jumpTiming';
import { Boss } from '../objects/Boss';
import {
  HUD_FONT_BODY,
  HUD_FONT_LABEL,
  HUD_FONT_VALUE,
  HUD_GAP,
  HUD_ROW_LEVEL_H,
  HUD_ROW_LIVES_H,
  HUD_ROW_SCORE_H,
  HUD_TOP,
  hudColumn,
  hudRowLabelY,
} from '../game/hudLayout';

const SCORE_PER_SECOND = 10;
const JUMP_MISS_PAST_PX = 50;
const FEEDBACK_HOLD_MS = 1200;
const FEEDBACK_FADE_MS = 1800;
const FEEDBACK_FLOAT_PX = 55;

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private obstacles!: Phaser.GameObjects.Group;
  private currentLevel: number = 1;
  private startLevel: number = 1;
  private score: number = 0;
  private lives: number = 3;
  private isDead: boolean = false;
  private gameStarted: boolean = false;
  private scoreText!: Phaser.GameObjects.Text;
  private levelText!: Phaser.GameObjects.Text;
  private heartIcons: Phaser.GameObjects.Text[] = [];
  private gameOverShown: boolean = false;
  private isPaused: boolean = false;
  private pauseOverlay: Phaser.GameObjects.GameObject[] = [];
  private midiManager!: MidiManager;
  private pressedKeys: Set<string> = new Set();
  private lastWrongFeedbackTime: number = 0;
  private spawnEvent!: Phaser.Time.TimerEvent;
  private chordPopup: Phaser.GameObjects.Container | null = null;
  private chordNotifTargetId: number | null = null;
  private hitCooldown = false;
  private layout!: GameLayout;
  private groundY: number = 0;
  private musicNotes: Phaser.GameObjects.Text[] = [];
  private rightHudCleanup?: () => void;
  private pauseBtn?: Phaser.GameObjects.Container;
  private runnerPath: ScrollingRunnerPath | null = null;
  private scrollingBg: ScrollingBeachBackground | null = null;
  private lastBossTrigger: number = 0;
  
  // Boss mode
  private inBossMode: boolean = false;
  private boss: Boss | null = null;
  private bossCircleTarget: Phaser.GameObjects.Graphics | null = null;
  private bossCircleShrinking: Phaser.GameObjects.Graphics | null = null;
  private bossCircleRadius: number = 120;
  private bossTargetRadius: number = 40;
  private bossShrinkSpeed: number = 60;
  private bossPerfectWindow: number = 8;
  private bossCurrentChord: string = '';
  private bossChordLabel: Phaser.GameObjects.Text | null = null;
  private bossChordLabelBg: Phaser.GameObjects.Rectangle | null = null;
  private bossModeState: 'intro' | 'shrinking' | 'feedback' = 'intro';
  private bossWrongAttempts: number = 0; // Track wrong chord attempts

  constructor() {
    super('GameScene');
  }

  preload() {
    this.load.image(BEACH_BG_KEY, beachBgUrl);
    this.load.image(ROCK_KEY, rockUrl);
  }

  init(data: { startLevel?: number; resumeData?: { score: number; lives: number; currentLevel: number } }) {
    this.startLevel = data?.startLevel ?? 1;
    
    // Resume dari boss mode atau mulai baru
    if (data?.resumeData) {
      this.score = data.resumeData.score;
      this.lives = data.resumeData.lives;
      this.currentLevel = data.resumeData.currentLevel;
      this.lastBossTrigger = Math.floor(this.score / 1000) * 1000;
    } else {
      this.currentLevel = this.startLevel;
      this.score = 0;
      this.lives = 3;
      this.lastBossTrigger = 0;
    }
    
    this.isDead = false;
    this.gameStarted = false;
    this.gameOverShown = false;
    this.isPaused = false;
    this.pauseOverlay = [];
    this.heartIcons = [];
    this.pressedKeys = new Set();
    this.lastWrongFeedbackTime = 0;
    this.chordPopup = null;
    this.chordNotifTargetId = null;
    this.musicNotes = [];
    this.hitCooldown = false;
    this.inBossMode = false;
    this.boss = null;
    this.bossCircleTarget = null;
    this.bossCircleShrinking = null;
    this.bossChordLabel = null;
    this.bossChordLabelBg = null;
    this.bossWrongAttempts = 0;
  }

  create() {
    emitActiveScene(this.game, 'GameScene');
    setMenuBgmSuppressed(true);

    const { width, height } = this.scale;
    this.layout = computeGameLayout(width, height);
    this.groundY = this.layout.groundY;

    this.buildWorld(width, height);
    this.createMusicNotes(width, height);

    const groundBody = this.add.rectangle(
      width / 2,
      this.layout.groundColliderY,
      width,
      24,
      0x000000,
      0,
    );
    groundBody.setAlpha(0.001);
    this.physics.add.existing(groundBody, true);

    this.player = new Player(
      this,
      this.layout.playerHomeX,
      this.layout.playerLandY,
    );
    this.player.setDepth(SCENE_DEPTH.player);
    this.player.snapToLane(this.layout.playerLandY);
    this.obstacles = this.add.group({ runChildUpdate: true });
    this.buildHUD();
    this.buildPauseButton();
    this.rightHudCleanup = buildRightHud(this, {
      onHintsChange: () => this.syncChordNotification(),
    });

    this.setupInput();

    this.physics.add.overlap(
      this.player,
      this.obstacles,
      this.handleCollision,
      (_p, obs) => !(obs as Obstacle).jumpResolved,
      this,
    );
    this.physics.add.collider(this.player, groundBody);

    this.runCountdown();
  }

  shutdown() {
    this.clearPauseOverlay();
    this.scrollingBg?.destroy();
    this.scrollingBg = null;
    this.runnerPath?.destroy();
    this.runnerPath = null;
    this.rightHudCleanup?.();
    this.rightHudCleanup = undefined;
    for (const key of this.pressedKeys) {
      noteOff(this.getMidiForKey(key));
    }
    this.pressedKeys.clear();
    releaseAllNotes();
    setMenuBgmSuppressed(false);
    stopMenuMusic();
  }

  private buildWorld(width: number, height: number) {
    this.scrollingBg?.destroy();
    this.scrollingBg = createScrollingBeachBackground(this, width, height);
    this.runnerPath?.destroy();
    this.runnerPath = createScrollingRunnerPath(this, width, height, this.layout);
  }

  private runCountdown() {
    const { width, height } = this.scale;
    const countdownText = this.add.text(width / 2, height / 2, '3', {
      fontFamily: PIXEL_FONT,
      fontSize: '64px',
      color: '#FFB347',
      stroke: '#535353',
      strokeThickness: 8,
    }).setOrigin(0.5).setDepth(50);

    const pulse = () => {
      countdownText.setScale(1.35);
      this.tweens.add({
        targets: countdownText,
        scale: 1,
        duration: 280,
        ease: 'Back.easeOut',
      });
    };

    pulse();
    this.time.delayedCall(1000, () => { countdownText.setText('2'); pulse(); });
    this.time.delayedCall(2000, () => { countdownText.setText('1'); pulse(); });
    this.time.delayedCall(3000, () => { countdownText.destroy(); this.beginGameplay(); });
  }

  private beginGameplay() {
    this.gameStarted = true;
    this.updateScoreDisplay();
    this.syncPauseButton();
    this.startSpawner();
  }

  private createMusicNotes(width: number, _height: number) {
    const noteChars = ['♩', '♪', '♫'];
    const yMin = this.layout.hudBarH + this.layout.chordCardH + 24;
    const yMax = this.layout.pathTop - 80;
    for (let i = 0; i < 5; i++) {
      const note = this.add
        .text(
          Phaser.Math.Between(60, width - 60),
          Phaser.Math.Between(yMin, Math.max(yMin + 40, yMax)),
          noteChars[i % 3],
          { fontFamily: PIXEL_FONT, fontSize: `${Phaser.Math.Between(14, 20)}px`, color: '#ffffff' },
        )
        .setAlpha(0.2)
        .setDepth(2);
      this.musicNotes.push(note);
      this.tweens.add({
        targets: note,
        y: note.y - 24,
        alpha: 0,
        duration: 2800 + i * 500,
        repeat: -1,
        delay: i * 700,
        onRepeat: () => {
          note.setY(Phaser.Math.Between(this.layout.pathTop - 180, this.layout.pathTop - 60));
          note.setX(Phaser.Math.Between(60, width - 60));
          note.setAlpha(0.2);
        },
      });
    }
  }

  private buildHUD() {
    const D = 35;
    const { width } = this.scale;
    const { boxW, cx, innerLeft, innerW, textX } = hudColumn('left', width);

    let rowY = HUD_TOP;

    const scoreCy = rowY + HUD_ROW_SCORE_H / 2;
    addPixelHudPanel(this, cx, scoreCy, boxW, HUD_ROW_SCORE_H, D);
    this.add.text(textX, hudRowLabelY(rowY), 'SCORE', {
      fontFamily: PIXEL_FONT, fontSize: HUD_FONT_LABEL, color: themeColor(GAME_THEME.hudMuted),
    }).setDepth(D + 2);
    this.scoreText = this.add.text(textX, rowY + 24, '00000', {
      fontFamily: PIXEL_FONT, fontSize: HUD_FONT_VALUE, color: themeColor(GAME_THEME.hudText),
    }).setDepth(D + 2);

    rowY += HUD_ROW_SCORE_H + HUD_GAP;

    const levelCy = rowY + HUD_ROW_LEVEL_H / 2;
    addPixelHudPanel(this, cx, levelCy, boxW, HUD_ROW_LEVEL_H, D);
    this.levelText = this.add.text(textX, levelCy, 'LV 1', {
      fontFamily: PIXEL_FONT, fontSize: HUD_FONT_BODY, color: themeColor(GAME_THEME.hudText),
    }).setOrigin(0, 0.5).setDepth(D + 2);

    rowY += HUD_ROW_LEVEL_H + HUD_GAP;

    const livesCy = rowY + HUD_ROW_LIVES_H / 2;
    addPixelHudPanel(this, cx, livesCy, boxW, HUD_ROW_LIVES_H, D);
    this.add.text(textX, hudRowLabelY(rowY), 'NYAWA', {
      fontFamily: PIXEL_FONT, fontSize: HUD_FONT_LABEL, color: themeColor(GAME_THEME.hudMuted),
    }).setDepth(D + 2);

    const heartSpacing = 32;
    const heartsY = rowY + 30;
    const heartStart = innerLeft + (innerW - heartSpacing * 2) / 2;
    for (let i = 0; i < 3; i++) {
      const heart = this.add.text(heartStart + i * heartSpacing, heartsY, '♥', {
        fontFamily: PIXEL_FONT, fontSize: '16px', color: '#ff4466',
      }).setOrigin(0.5).setDepth(D + 2);
      this.heartIcons.push(heart);
    }

    const startLevelData = LEVELS[this.startLevel as keyof typeof LEVELS];
    this.levelText.setText(`LV ${this.startLevel} · ${startLevelData.label.toUpperCase()}`);
  }

  private getMidiForKey(key: string): number {
    return PIANO_KEY_MIDI[key];
  }

  private buildPauseButton() {
    const { width } = this.scale;
    const D = 36;
    const btnW = 44;
    const btnH = 28;
    const cx = width / 2;
    const cy = HUD_TOP + btnH / 2;

    const shadow = this.add
      .rectangle(cx + 2, cy + 2, btnW, btnH, GAME_THEME.hudBorder, 0.22)
      .setDepth(D - 1);

    const bg = this.add
      .rectangle(cx, cy, btnW, btnH, GAME_THEME.hudPanel)
      .setStrokeStyle(2, GAME_THEME.hudBorder)
      .setDepth(D)
      .setInteractive({ useHandCursor: true });

    const icon = this.add
      .text(cx, cy, '⏸', {
        fontFamily: PIXEL_FONT,
        fontSize: '13px',
        color: '#383838',
      })
      .setOrigin(0.5)
      .setDepth(D + 1);

    bg.on('pointerover', () => bg.setFillStyle(0xfff8e8));
    bg.on('pointerout', () => bg.setFillStyle(GAME_THEME.hudPanel));
    bg.on('pointerdown', () => {
      if (!this.acceptsGameplayKeyboard()) return;
      this.pauseGame();
    });

    this.pauseBtn = this.add.container(0, 0, [shadow, bg, icon]);
    this.pauseBtn.setDepth(D);
    this.pauseBtn.setVisible(false); // sembunyikan sampai game mulai
  }

  private syncPauseButton() {
    if (!this.pauseBtn) return;
    const visible = this.gameStarted && !this.isDead && !this.gameOverShown;
    this.pauseBtn.setVisible(visible);
  }  private acceptsGameplayKeyboard(): boolean {
    return this.gameStarted && !this.isDead && !this.isPaused && !this.gameOverShown && !this.inBossMode;
  }
  
  private acceptsBossInput(): boolean {
    return this.inBossMode && this.bossModeState === 'shrinking' && !this.isDead;
  }

  private isBlockedGameKey(event: KeyboardEvent): boolean {
    if (event.key === 'F11') return true;
    return !this.acceptsGameplayKeyboard();
  }

  private clearPauseOverlay() {
    this.pauseOverlay.forEach((o) => o.destroy());
    this.pauseOverlay = [];
  }

  private releasePressedKeys() {
    for (const key of this.pressedKeys) {
      noteOff(this.getMidiForKey(key));
    }
    this.pressedKeys.clear();
    releaseAllNotes();
  }

  private pauseGame() {
    if (!this.gameStarted || this.isDead || this.gameOverShown || this.isPaused) return;
    this.isPaused = true;
    this.releasePressedKeys();
    this.physics.pause();
    this.time.paused = true;
    this.tweens.pauseAll();
    const { width, height } = this.scale;
    this.pauseOverlay = buildPixelPausePanel(this, width, height, {
      onResume: () => this.resumeGame(),
      onMenu: () => this.quitToMenuFromPause(),
    });
  }

  private resumeGame() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.clearPauseOverlay();
    this.physics.resume();
    this.time.paused = false;
    this.tweens.resumeAll();
  }

  private quitToMenuFromPause() {
    if (!this.isPaused) return;
    this.isPaused = false;
    this.clearPauseOverlay();
    this.time.paused = false;
    this.releasePressedKeys();
    setMenuBgmSuppressed(false);
    this.cameras.main.fade(250, 135, 206, 235);
    this.time.delayedCall(250, () => this.scene.start('MenuScene'));
  }

  private setupInput() {
    this.midiManager = new MidiManager(
      (note, velocity) => {
        // Allow input during boss mode OR normal gameplay
        if (!this.acceptsGameplayKeyboard() && !this.acceptsBossInput()) return;
        noteOn(note, Math.max(0.7, velocity / 127));
        this.checkChord();
      },
      (note) => { noteOff(note); },
    );
    this.midiManager.init();

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      // Block only if not in gameplay AND not in boss mode
      if (!this.acceptsGameplayKeyboard() && !this.acceptsBossInput()) {
        if (event.key === 'F11') return;
        return;
      }
      const key = normalizePianoKey(event.key, event.code);
      if (!key) return;
      if (!event.repeat) noteOn(this.getMidiForKey(key));
      this.pressedKeys.add(key);
      this.checkChord();
    });

    this.input.keyboard?.on('keyup', (event: KeyboardEvent) => {
      if (event.key === 'F11') return;
      const key = normalizePianoKey(event.key, event.code);
      if (!key) return;
      noteOff(this.getMidiForKey(key));
      this.pressedKeys.delete(key);
    });

    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (this.gameOverShown || !this.gameStarted || this.isDead) {
        this.releasePressedKeys();
        return;
      }
      if (this.isPaused) { this.resumeGame(); } else { this.pauseGame(); }
    });
  }

  private checkChord() {
    // Boss mode input
    if (this.acceptsBossInput()) {
      const keys = Array.from(this.pressedKeys);
      const midi = this.midiManager.getActiveNotes();
      
      // Check if correct chord
      if (ChordDetector.matchesTarget(this.bossCurrentChord, keys, midi)) {
        this.onBossChordPressed();
        return;
      }
      
      // Check if wrong chord (any other chord)
      const detectedChord = ChordDetector.detect(keys, midi);
      if (detectedChord && detectedChord !== this.bossCurrentChord) {
        this.onBossWrongChord();
      }
      return;
    }
    
    // Normal gameplay input
    if (!this.acceptsGameplayKeyboard()) return;
    const target = this.getClosestObstacleAhead();
    if (!target) return;
    const keys = Array.from(this.pressedKeys);
    const midi = this.midiManager.getActiveNotes();
    if (ChordDetector.matchesTarget(target.chordName, keys, midi)) {
      if (!target.primedForJump) this.onChordPerfect(target);
      return;
    }
    const anyChord = ChordDetector.detect(keys, midi);
    if (anyChord) this.showWrongFeedback();
  }

  private showWrongFeedback() {
    const now = this.time.now;
    if (now - this.lastWrongFeedbackTime < 350) return;
    this.lastWrongFeedbackTime = now;
    this.showFeedback('WRONG! ✗', '#e74c3c', false);
  }

  private getClosestObstacleAhead(): Obstacle | null {
    let closest: Obstacle | null = null;
    let minDist = Infinity;
    this.obstacles.getChildren().forEach((obj) => {
      const obs = obj as Obstacle;
      if (!obs.active || obs.jumpResolved) return;
      const dist = obs.x - this.player.x;
      if (dist > 0 && dist < minDist) { minDist = dist; closest = obs; }
    });
    return closest;
  }

  private syncChordNotification() {
    if (!getChordHintsEnabled()) {
      if (this.chordPopup) this.hideChordNotification();
      return;
    }
    const target = this.getClosestObstacleAhead();
    if (!target) {
      if (this.chordPopup) this.hideChordNotification();
      return;
    }
    if (target.notifyId === this.chordNotifTargetId && this.chordPopup) return;
    this.chordNotifTargetId = target.notifyId;
    this.showChordNotification(target.chordName);
  }

  private clearChordPopupVisuals() {
    if (!this.chordPopup) return;
    const prev = this.chordPopup as Phaser.GameObjects.Container & { _items?: Phaser.GameObjects.GameObject[] };
    prev._items?.forEach((o) => o.destroy());
    prev.destroy();
    this.chordPopup = null;
  }

  private hideChordNotification() {
    this.clearChordPopupVisuals();
    this.chordNotifTargetId = null;
  }

  private onObstacleCleared() {
    this.chordNotifTargetId = null;
    this.clearChordPopupVisuals();
    this.syncChordNotification();
  }

  private setPrimedObstacle(obs: Obstacle) {
    this.obstacles.getChildren().forEach((obj) => {
      const o = obj as Obstacle;
      if (o !== obs) o.primedForJump = false;
    });
    obs.primedForJump = true;
  }

  private onChordPerfect(obs: Obstacle) {
    this.setPrimedObstacle(obs);
    if (!obs.perfectShown) {
      obs.perfectShown = true;
      this.showFeedback('PERFECT!', '#58c758', true);
    }
  }

  private tryAutoJump() {
    const levelSpeed = LEVELS[this.currentLevel as keyof typeof LEVELS].speed;
    const triggerDist = getJumpTriggerDistance(levelSpeed);
    let target: Obstacle | null = null;
    let bestDist = 0;

    this.obstacles.getChildren().forEach((obj) => {
      const obs = obj as Obstacle;
      if (!obs.active || obs.jumpResolved || !obs.primedForJump) return;
      const dist = obs.x - this.player.x;
      if (dist < -JUMP_MISS_PAST_PX) {
        if (this.player.canJump()) obs.primedForJump = false;
        return;
      }
      if (isInJumpTriggerWindow(dist, triggerDist) && dist > bestDist) {
        bestDist = dist;
        target = obs;
      }
    });

    if (!target) return;
    this.player.forceJump();
    target.primedForJump = false;
    target.markCleared();
    this.score += 10;
    this.onObstacleCleared();
  }

  private handleCollision(_player: any, obstacle: any) {
    const obs = obstacle as Obstacle;
    if (obs.jumpResolved || this.hitCooldown) return;
    if (this.player.isJumpInvincible(this.time.now)) return;

    this.hitCooldown = true;
    this.time.delayedCall(500, () => { this.hitCooldown = false; });

    obs.primedForJump = false;
    if (obs.notifyId === this.chordNotifTargetId) {
      this.chordNotifTargetId = null;
      this.clearChordPopupVisuals();
    }
    obs.destroy();
    this.player.hurt(this.layout.playerHomeX, this.layout.playerLandY);
    this.lives--;
    this.updateLivesDisplay();

    if (this.lives <= 0 && !this.gameOverShown) {
      this.isDead = true;
      this.gameOverShown = true;
      const prevBest = getHighScore(this.startLevel);
      const best = saveHighScore(this.score, this.startLevel);
      if (this.spawnEvent) this.spawnEvent.remove();
      this.physics.pause();
      this.time.delayedCall(400, () => this.showGameOver(best, prevBest));
    } else {
      this.syncChordNotification();
    }
  }

  private updateLivesDisplay() {
    this.heartIcons.forEach((heart, i) => { heart.setVisible(i < this.lives); });
  }

  private showGameOver(bestScore: number, prevBest: number) {
    this.hideChordNotification();
    this.syncPauseButton(); // sembunyikan tombol pause saat game over
    const { width, height } = this.scale;
    const finalScore = Math.floor(this.score);
    const levelLabel = LEVELS[this.startLevel as keyof typeof LEVELS].label.toUpperCase();

    buildPixelGameOverPanel(this, width, height, {
      finalScore,
      bestScore,
      prevBest,
      levelLabel,
      onPlayAgain: () => this.scene.restart({ startLevel: this.startLevel }),
      onMenu: () => {
        this.cameras.main.fade(250, 135, 206, 235);
        this.time.delayedCall(250, () => this.scene.start('MenuScene'));
      },
    });
  }

  private showChordNotification(chordName: string) {
    this.clearChordPopupVisuals();
    const { width } = this.scale;
    const chordData = CHORDS[chordName as keyof typeof CHORDS];
    const cx = width / 2;
    const cy = this.layout.chordPanelY;

    const items = buildChordNotification(this, cx, cy, {
      cardW: this.layout.chordCardW,
      cardH: this.layout.chordCardH,
    }, chordData, 25);

    const handle = this.add.container(0, 0);
    (handle as any)._items = items;
    this.chordPopup = handle;

    items.forEach(o => (o as any).setAlpha(0));
    this.tweens.add({ targets: items, alpha: 1, duration: 250, ease: 'Power2' });
  }

  private showFeedback(text: string, color: string, isGood: boolean) {
    const fx = this.player.x + 48;
    const fy = this.player.y - 64;

    const pill = this.add
      .rectangle(fx, fy, 120, 32, isGood ? GAME_THEME.perfectBg : GAME_THEME.wrongBg, 0.95)
      .setOrigin(0.5).setDepth(19);
    const strokeHex =
      typeof color === 'string' && color.startsWith('#')
        ? parseInt(color.slice(1), 16)
        : typeof color === 'number' ? color : GAME_THEME.hudBorder;
    pill.setStrokeStyle(3, strokeHex);

    const feedback = this.add.text(fx, fy, text, {
      fontFamily: PIXEL_FONT,
      fontSize: isGood ? '10px' : '9px',
      color,
      stroke: '#ffffff',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(20);

    pill.setSize(Math.max(100, feedback.width + 28), 30);

    this.tweens.add({
      targets: [feedback, pill],
      y: `-=${FEEDBACK_FLOAT_PX}`,
      alpha: 0,
      delay: FEEDBACK_HOLD_MS,
      duration: FEEDBACK_FADE_MS,
      ease: 'Power2',
      onComplete: () => { feedback.destroy(); pill.destroy(); },
    });
  }

  private spawnObstacle() {
    const levelData = LEVELS[this.currentLevel as keyof typeof LEVELS];
    const chords = levelData.chords;
    const randomChord = chords[Math.floor(Math.random() * chords.length)];
    const obs = new Obstacle(this, this.scale.width + 80, this.layout.obstacleY, randomChord, levelData.speed);
    this.obstacles.add(obs);
    this.syncChordNotification();
  }

  private startSpawner() {
    this.spawnObstacle();
    this.spawnEvent = this.time.addEvent({
      delay: 3800,
      callback: () => this.spawnObstacle(),
      callbackScope: this,
      loop: true,
    });
  }

  private updateScoreDisplay() {
    this.scoreText.setText(String(Math.floor(this.score)).padStart(5, '0'));
  }

  update(_time: number, delta: number) {
    // Boss mode update
    if (this.inBossMode) {
      this.boss?.update(delta);
      
      if (this.bossModeState === 'shrinking' && this.bossCircleShrinking) {
        const { width } = this.scale;
        const cx = width * 0.5;
        const cy = this.layout.obstacleY;
        
        // Shrink circle
        this.bossCircleRadius -= (this.bossShrinkSpeed * delta) / 1000;
        
        if (this.bossCircleRadius <= this.bossTargetRadius - 20) {
          // Missed - circle too small
          this.onBossMissed();
          return;
        }
        
        // Draw shrinking circle
        this.bossCircleShrinking.clear();
        
        // Color based on proximity
        let color = 0xffffff;
        const diff = Math.abs(this.bossCircleRadius - this.bossTargetRadius);
        if (diff <= this.bossPerfectWindow) {
          color = 0x44cc44; // green - perfect zone
        } else if (diff <= this.bossPerfectWindow * 2) {
          color = 0xff8c00; // orange - good zone
        }
        
        // Pixel style circle - draw as octagon for retro look
        this.bossCircleShrinking.lineStyle(6, color, 1);
        this.bossCircleShrinking.strokeCircle(cx, cy, this.bossCircleRadius);
        
        // Inner circle for depth
        this.bossCircleShrinking.lineStyle(3, color, 0.5);
        this.bossCircleShrinking.strokeCircle(cx, cy, this.bossCircleRadius - 6);
      }
      return;
    }
    
    // Normal gameplay update
    if (this.acceptsGameplayKeyboard() && this.lives > 0) {
      this.score += (delta / 1000) * SCORE_PER_SECOND;
      this.updateScoreDisplay();
      
      // Check boss mode trigger (setiap kelipatan 1000)
      this.checkBossTrigger();
    }

    this.player.clampToLane(this.layout.playerLandY);

    if (this.acceptsGameplayKeyboard()) {
      const scrollSpeed = LEVELS[this.currentLevel as keyof typeof LEVELS].speed;
      this.scrollingBg?.update(delta, scrollSpeed);
      this.runnerPath?.update(delta, scrollSpeed);
      this.tryAutoJump();
      this.syncChordNotification();
    }
    if (this.player.x < this.layout.playerHomeX - 8) {
      this.player.resetAfterHit(this.layout.playerHomeX, this.layout.playerLandY);
    }
  }

  private checkBossTrigger() {
    const currentMilestone = Math.floor(this.score / 1000) * 1000;
    
    // Trigger boss mode jika mencapai kelipatan 1000 baru
    if (currentMilestone > 0 && currentMilestone > this.lastBossTrigger) {
      this.lastBossTrigger = currentMilestone;
      this.triggerBossMode();
    }
  }

  private triggerBossMode() {
    // Stop spawning obstacles
    if (this.spawnEvent) {
      this.spawnEvent.remove();
    }

    // Clear existing obstacles
    this.obstacles.clear(true, true);
    
    // Hide chord notification
    this.hideChordNotification();

    // Enter boss mode
    this.inBossMode = true;
    this.releasePressedKeys();

    // Show transition message
    const { width, height } = this.scale;
    const bossWarning = this.add.text(width / 2, height / 2, 'BOSS MUNCUL!', {
      fontFamily: PIXEL_FONT,
      fontSize: '32px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(100);

    this.tweens.add({
      targets: bossWarning,
      scale: 1.2,
      alpha: 0,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => {
        bossWarning.destroy();
        this.startBossMode();
      },
    });
  }
  
  private startBossMode() {
    const { width } = this.scale;
    
    // Spawn boss di kanan
    this.boss = new Boss(this, width * 0.75, this.layout.obstacleY);
    this.boss.setScale(0);
    
    // Boss entrance animation
    this.tweens.add({
      targets: this.boss,
      scale: 1,
      duration: 800,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.bossModeState = 'intro';
        this.time.delayedCall(500, () => this.startBossCircle());
      },
    });
  }
  
  private startBossCircle() {
    const { width } = this.scale;
    const levelData = LEVELS[this.currentLevel as keyof typeof LEVELS];
    
    // TIDAK reset counter - counter terus berjalan sepanjang boss fight
    
    // Pick random chord
    this.bossCurrentChord = Phaser.Utils.Array.GetRandom([...levelData.chords]);
    const chordData = CHORDS[this.bossCurrentChord as keyof typeof CHORDS];
    
    // Circle position - di tengah antara player dan boss
    const cx = width * 0.5;
    const cy = this.layout.obstacleY;
    
    // Draw target circle (static) - pixel style
    this.bossCircleTarget = this.add.graphics();
    this.bossCircleTarget.lineStyle(4, GAME_THEME.chordCardBorder, 1);
    this.bossCircleTarget.strokeCircle(cx, cy, this.bossTargetRadius);
    this.bossCircleTarget.setDepth(SCENE_DEPTH.hud);
    
    // Inner target circle
    this.bossCircleTarget.lineStyle(2, GAME_THEME.chordCardBorder, 0.5);
    this.bossCircleTarget.strokeCircle(cx, cy, this.bossTargetRadius - 8);
    
    // Draw shrinking circle
    this.bossCircleShrinking = this.add.graphics();
    this.bossCircleShrinking.setDepth(SCENE_DEPTH.hud + 1);
    
    // Chord label dengan background pixel
    this.bossChordLabelBg = this.add.rectangle(cx, cy, 100, 32, GAME_THEME.chordCardBg, 0.9)
      .setStrokeStyle(2, GAME_THEME.chordCardBorder)
      .setDepth(SCENE_DEPTH.hud + 2);
    
    this.bossChordLabel = this.add.text(cx, cy, chordData.label, {
      fontFamily: PIXEL_FONT,
      fontSize: '10px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 3);
    
    // Start shrinking
    this.bossCircleRadius = 120;
    this.bossModeState = 'shrinking';
  }
  
  private onBossChordPressed() {
    if (this.bossModeState !== 'shrinking') return;
    
    // Check timing
    const diff = Math.abs(this.bossCircleRadius - this.bossTargetRadius);
    const isPerfect = diff <= this.bossPerfectWindow;
    
    this.bossModeState = 'feedback';
    
    // Clear circles
    this.clearBossCircle();
    
    const { width } = this.scale;
    const cx = width * 0.5;
    const cy = this.layout.obstacleY;
    
    let damage = 0;
    let feedbackText = '';
    let feedbackColor = '';
    
    if (isPerfect) {
      // PERFECT - 20 damage
      damage = 20;
      feedbackText = 'PERFECT!\n-20 HP';
      feedbackColor = '#44cc44';
    } else {
      // GOOD - 10 damage
      damage = 10;
      feedbackText = 'GOOD!\n-10 HP';
      feedbackColor = '#ff8c00';
    }
    
    // Apply damage to boss
    this.boss?.takeDamage(damage);
    
    // Show feedback
    const feedback = this.add.text(cx, cy - 60, feedbackText, {
      fontFamily: PIXEL_FONT,
      fontSize: isPerfect ? '14px' : '12px',
      color: feedbackColor,
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 5);
    
    this.tweens.add({
      targets: feedback,
      y: cy - 100,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => feedback.destroy(),
    });
    
    // Check if boss is dead
    this.time.delayedCall(1200, () => {
      if (this.boss?.isDead()) {
        this.onBossDefeated();
      } else {
        this.startBossCircle();
      }
    });
  }
  
  private onBossWrongChord() {
    if (this.bossModeState !== 'shrinking') return;
    
    // Increment wrong attempts
    this.bossWrongAttempts++;
    
    const { width } = this.scale;
    const cx = width * 0.5;
    const cy = this.layout.obstacleY;
    
    // Show wrong feedback (tidak stop circle)
    const wrongText = this.add.text(cx, cy + 80, 'WRONG CHORD!', {
      fontFamily: PIXEL_FONT,
      fontSize: '10px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 5);
    
    this.tweens.add({
      targets: wrongText,
      y: cy + 100,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => wrongText.destroy(),
    });
    
    // Check if kelipatan 3 - apply penalty
    if (this.bossWrongAttempts % 3 === 0) {
      this.time.delayedCall(500, () => {
        this.applyBossPenalty();
      });
    }
  }
  
  private applyBossPenalty() {
    // Player loses 1 life
    this.lives--;
    this.updateLivesDisplay();
    
    const { width } = this.scale;
    const cx = width * 0.5;
    const cy = this.layout.obstacleY;
    
    // Show penalty feedback
    const penaltyText = this.add.text(cx, cy + 100, '3 WRONG!\n-1 NYAWA', {
      fontFamily: PIXEL_FONT,
      fontSize: '12px',
      color: '#ff0000',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 6);
    
    this.tweens.add({
      targets: penaltyText,
      scale: 1.3,
      alpha: 0,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => penaltyText.destroy(),
    });
    
    // Player hurt animation
    this.player.hurt(this.layout.playerHomeX, this.layout.playerLandY);
    
    // TIDAK reset counter - biar bisa kelipatan 3 terus (6, 9, 12, dst)
    
    // Check if game over
    if (this.lives <= 0 && !this.gameOverShown) {
      this.isDead = true;
      this.gameOverShown = true;
      this.inBossMode = false;
      
      // Cleanup boss
      this.boss?.destroy();
      this.boss = null;
      this.clearBossCircle();
      
      const prevBest = getHighScore(this.startLevel);
      const best = saveHighScore(this.score, this.startLevel);
      this.physics.pause();
      this.time.delayedCall(400, () => this.showGameOver(best, prevBest));
    }
  }
  
  private onBossMissed() {
    this.bossModeState = 'feedback';
    
    // Clear circles
    this.clearBossCircle();
    
    const { width } = this.scale;
    const cx = width * 0.5;
    const cy = this.layout.obstacleY;
    
    // Count as wrong attempt
    this.bossWrongAttempts++;
    
    // Show feedback - no damage
    const feedback = this.add.text(cx, cy - 60, 'MISSED!\n0 HP', {
      fontFamily: PIXEL_FONT,
      fontSize: '12px',
      color: '#e03030',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center',
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 5);
    
    this.tweens.add({
      targets: feedback,
      y: cy - 100,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => feedback.destroy(),
    });
    
    // Check if 3 wrong attempts - apply penalty
    if (this.bossWrongAttempts % 3 === 0) {
      this.time.delayedCall(800, () => {
        this.applyBossPenalty();
      });
    }
    
    // Next circle
    this.time.delayedCall(1200, () => {
      this.startBossCircle();
    });
  }
  
  private onBossDefeated() {
    const { width, height } = this.scale;
    
    // Victory text
    const victoryText = this.add.text(width / 2, height * 0.4, 'BOSS DEFEATED!', {
      fontFamily: PIXEL_FONT,
      fontSize: '28px',
      color: '#44cc44',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5).setDepth(SCENE_DEPTH.hud + 10);
    
    // Boss defeat animation
    if (this.boss) {
      this.tweens.add({
        targets: this.boss,
        alpha: 0,
        scale: 0,
        duration: 1000,
        ease: 'Power2',
        onComplete: () => {
          this.boss?.destroy();
          this.boss = null;
        },
      });
    }
    
    this.time.delayedCall(2000, () => {
      victoryText.destroy();
      this.exitBossMode();
    });
  }
  
  private exitBossMode() {
    // Cleanup boss mode
    this.inBossMode = false;
    
    // Destroy all boss-related graphics
    if (this.bossCircleTarget) {
      this.bossCircleTarget.destroy();
      this.bossCircleTarget = null;
    }
    
    if (this.bossCircleShrinking) {
      this.bossCircleShrinking.clear();
      this.bossCircleShrinking.destroy();
      this.bossCircleShrinking = null;
    }
    
    if (this.bossChordLabelBg) {
      this.bossChordLabelBg.destroy();
      this.bossChordLabelBg = null;
    }
    
    if (this.bossChordLabel) {
      this.bossChordLabel.destroy();
      this.bossChordLabel = null;
    }
    
    // TIDAK scan dan destroy objects lain - terlalu agresif!
    // Hanya destroy yang sudah di-track di atas
    
    // Resume normal gameplay
    this.startSpawner();
  }
  
  private clearBossCircle() {
    // Helper method to clear boss circle UI
    this.bossCircleShrinking?.clear();
    this.bossCircleTarget?.destroy();
    this.bossChordLabelBg?.destroy();
    this.bossChordLabel?.destroy();
  }
}
