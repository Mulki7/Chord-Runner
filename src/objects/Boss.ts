import Phaser from 'phaser';
import { PIXEL_FONT, SCENE_DEPTH, GAME_THEME } from '../game/gameTheme';

/**
 * Boss character - muncul saat boss mode di dalam game
 * Desain: Rock stack yang lebih besar dan menakutkan
 */
export class Boss extends Phaser.GameObjects.Container {
  private graphics: Phaser.GameObjects.Graphics;
  private hpBar: Phaser.GameObjects.Graphics;
  private hpText: Phaser.GameObjects.Text;
  private nameLabel: Phaser.GameObjects.Text;
  private animTime: number = 0;
  public hp: number = 100;
  public maxHp: number = 100;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    
    this.graphics = scene.add.graphics();
    this.hpBar = scene.add.graphics();
    
    // Boss name label
    this.nameLabel = scene.add.text(0, -100, 'BOSS', {
      fontFamily: PIXEL_FONT,
      fontSize: '12px',
      color: '#ff0000',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);
    
    // HP text
    this.hpText = scene.add.text(0, -80, '100 / 100', {
      fontFamily: PIXEL_FONT,
      fontSize: '10px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5);

    this.add([this.graphics, this.hpBar, this.nameLabel, this.hpText]);
    this.setDepth(SCENE_DEPTH.obstacle);
    
    this.drawBoss();
    this.updateHpBar();
    scene.add.existing(this);
  }

  private drawBoss() {
    this.graphics.clear();
    
    // Shadow
    this.graphics.fillStyle(0x000000, 0.3);
    this.graphics.fillEllipse(0, 50, 60, 15);
    
    // Boss rock stack - lebih besar dan menakutkan
    const rocks = [
      { x: 0, y: 30, w: 70, h: 40, color: 0x5a5a5a },
      { x: -5, y: 0, w: 60, h: 35, color: 0x6a6a6a },
      { x: 5, y: -25, w: 50, h: 30, color: 0x7a7a7a },
    ];
    
    rocks.forEach(rock => {
      // Main rock body
      this.graphics.fillStyle(rock.color);
      this.graphics.fillRect(rock.x - rock.w/2, rock.y - rock.h/2, rock.w, rock.h);
      
      // Highlights
      this.graphics.fillStyle(0xffffff, 0.2);
      this.graphics.fillRect(rock.x - rock.w/2 + 4, rock.y - rock.h/2 + 4, rock.w * 0.3, rock.h * 0.2);
      
      // Shadows
      this.graphics.fillStyle(0x000000, 0.3);
      this.graphics.fillRect(rock.x + rock.w/2 - 8, rock.y + rock.h/2 - 8, 8, 8);
      
      // Border
      this.graphics.lineStyle(2, 0x3a3a3a);
      this.graphics.strokeRect(rock.x - rock.w/2, rock.y - rock.h/2, rock.w, rock.h);
    });
    
    // Evil eyes - red glowing
    this.graphics.fillStyle(0xff0000);
    this.graphics.fillRect(-15, -20, 8, 8);
    this.graphics.fillRect(7, -20, 8, 8);
    
    // Eye glow
    this.graphics.fillStyle(0xff6666, 0.5);
    this.graphics.fillRect(-17, -22, 12, 12);
    this.graphics.fillRect(5, -22, 12, 12);
    
    // Crown/spikes on top
    this.graphics.fillStyle(0xff8c00);
    this.graphics.fillTriangle(-20, -40, -10, -55, 0, -40);
    this.graphics.fillTriangle(-5, -40, 5, -60, 15, -40);
    this.graphics.fillTriangle(10, -40, 20, -50, 30, -40);
  }

  private updateHpBar() {
    this.hpBar.clear();
    
    const barW = 80;
    const barH = 8;
    const barX = -barW / 2;
    const barY = -70;
    
    // Background
    this.hpBar.fillStyle(GAME_THEME.hudBorder);
    this.hpBar.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    
    // Empty bar
    this.hpBar.fillStyle(0x3a3a3a);
    this.hpBar.fillRect(barX, barY, barW, barH);
    
    // HP fill
    const hpPercent = this.hp / this.maxHp;
    const fillW = barW * hpPercent;
    
    let hpColor = 0x44cc44; // green
    if (hpPercent < 0.3) {
      hpColor = 0xff4444; // red
    } else if (hpPercent < 0.6) {
      hpColor = 0xff8c00; // orange
    }
    
    this.hpBar.fillStyle(hpColor);
    this.hpBar.fillRect(barX, barY, fillW, barH);
    
    // Update text
    this.hpText.setText(`${Math.max(0, this.hp)} / ${this.maxHp}`);
  }

  takeDamage(amount: number) {
    this.hp = Math.max(0, this.hp - amount);
    this.updateHpBar();
    
    // Hurt animation
    this.scene.tweens.add({
      targets: this,
      x: this.x + 10,
      yoyo: true,
      duration: 80,
      repeat: 2,
    });
    
    // Flash red
    this.scene.tweens.add({
      targets: this.graphics,
      alpha: 0.5,
      yoyo: true,
      duration: 100,
      repeat: 1,
    });
  }

  isDead(): boolean {
    return this.hp <= 0;
  }

  update(delta: number) {
    this.animTime += delta;
    
    // Breathing animation
    const breathScale = 1 + Math.sin(this.animTime * 0.002) * 0.02;
    this.graphics.setScale(breathScale);
    
    // Slight hover
    const baseY = this.y - (this.y % 3);
    const hoverOffset = Math.sin(this.animTime * 0.001) * 3;
    this.graphics.setY(hoverOffset);
  }
}
