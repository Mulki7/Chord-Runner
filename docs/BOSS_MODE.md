# Boss Mode

## Overview
Boss Mode adalah fitur special yang muncul setiap kali player mencapai score kelipatan 1000 (1000, 2000, 3000, dst). Boss mode terintegrasi langsung di dalam GameScene, tidak pindah scene. Player tetap terlihat di kiri, boss muncul di kanan, dan circle mechanic muncul di tengah.

## Mekanik Boss Mode

### Trigger
- Boss Mode otomatis trigger saat score mencapai kelipatan 1000
- Obstacle berhenti spawn
- Boss muncul di kanan layar dengan animasi entrance (scale 0 → 1)
- Pesan "BOSS MUNCUL!" ditampilkan dengan fade animation
- Gameplay state berubah ke `inBossMode = true`

### Gameplay
1. **Boss Character**: 
   - Karakter boss (rock stack 3 layer) muncul di posisi 75% width layar
   - HP Bar: 100 HP dengan color coding (hijau/orange/merah)
   - HP text: "100 / 100" di atas boss
   - Boss tetap di posisi, tidak bergerak
   - Animasi: breathing (scale pulse) + hover (vertical movement)

2. **Circle Mechanic**: 
   - Lingkaran target (static, double stroke) di tengah layar (50% width)
   - Lingkaran shrinking (mengecil dari 120px → 40px) dengan color indicators
   - Shrink speed: 60px/second
   - Player harus tekan chord yang benar saat lingkaran shrinking pas dengan target
   - Chord label ditampilkan di tengah circle dengan background pixel style (hitam + border orange)

3. **Damage System**:
   - **PERFECT**: Tekan chord benar + timing pas (±8px) → **-20 HP Boss**
     - Feedback: "PERFECT! -20 HP" (hijau)
     - Boss hurt animation (shake + flash)
   - **GOOD**: Tekan chord benar tapi timing tidak pas (±16px) → **-10 HP Boss**
     - Feedback: "GOOD! -10 HP" (orange)
     - Boss hurt animation
   - **MISSED**: Tidak tekan atau circle terlalu kecil → **0 HP** + Wrong Counter +1
     - Feedback: "MISSED! 0 HP" (merah)
   - **WRONG CHORD**: Tekan chord salah → **0 HP** + Wrong Counter +1
     - Feedback: "WRONG CHORD!" (merah, di bawah circle)
     - Circle tetap berjalan (tidak stop)

4. **Penalty System**:
   - Wrong counter terus berjalan sepanjang boss fight (tidak reset per circle)
   - Setiap kelipatan 3 salah (3, 6, 9, 12, ...) → **-1 Nyawa Player**
   - Feedback penalty: "3 WRONG! -1 NYAWA" (merah besar, scale 1.3x)
   - Player hurt animation + heart icon hilang
   - Game over possible jika nyawa habis saat boss mode

5. **Win Condition**: 
   - Kurangi HP boss sampai 0 untuk defeat boss
   - Victory message: "BOSS DEFEATED!" (hijau besar)
   - Boss fade out animation (alpha 0, scale 0)
   - Delay 2 detik → kembali ke gameplay normal

6. **Color Indicators** (Circle):
   - 🟢 Hijau: Perfect zone (diff ≤ 8px)
   - 🟠 Orange: Good zone (diff ≤ 16px)
   - ⚪ Putih: Normal (diff > 16px)

### Visual Design
- **Circle**: Pixel art style dengan double stroke untuk depth effect
- **Chord Label**: Background hitam (0x0e1825) + border orange (0xff8c00), matching game theme
- **HP Bar**: 
  - Width: 80px, Height: 8px
  - Border: Dark gray (0x484848)
  - Fill color coding:
    - Hijau (0x44cc44): HP > 60%
    - Orange (0xff8c00): HP 30-60%
    - Merah (0xff4444): HP < 30%
- **Boss Character**: 
  - 3-layer rock stack (gray gradient)
  - Red glowing eyes (pixel squares)
  - Orange crown/spikes on top
  - Shadow ellipse di bawah

### Setelah Boss Defeated
1. Victory message "BOSS DEFEATED!" muncul
2. Boss fade out dengan animasi (alpha + scale → 0)
3. Delay 2000ms
4. `exitBossMode()` dipanggil:
   - `inBossMode = false`
   - Cleanup semua boss UI (circle, label, boss object)
   - `startSpawner()` → obstacle mulai spawn lagi
5. Score, lives, dan level tetap sama (dilanjutkan)
6. Boss akan muncul lagi di kelipatan 1000 berikutnya

## File Structure

### Objects
- `src/objects/Boss.ts` - Boss character dengan HP system, HP bar, animations

### Scenes
- `src/scenes/GameScene.ts` - Boss mode terintegrasi di sini (tidak ada scene terpisah)

### Config
- `src/gameConfig.ts` - No changes needed (boss mode in GameScene)

## Technical Details

### State Management
Boss mode memiliki 3 states (`bossModeState`):
- `intro`: Boss entrance animation (scale 0 → 1)
- `shrinking`: Circle sedang mengecil, player bisa input
- `feedback`: Menampilkan hasil (PERFECT/GOOD/MISSED/WRONG), delay sebelum circle berikutnya

### Boss Properties
```typescript
class Boss extends Phaser.GameObjects.Container {
  hp: number = 100;
  maxHp: number = 100;
  
  takeDamage(amount: number): void;
  isDead(): boolean;
  update(delta: number): void; // Breathing + hover animation
}
```

- Position: 75% dari width layar, di `layout.obstacleY`
- Size: 70x40, 60x35, 50x30 (3 rock layers)
- Animation: 
  - Breathing: scale pulse (1 ± 0.02)
  - Hover: vertical movement (±3px)
  - Hurt: shake (x ±10px, yoyo 3x) + flash (alpha 0.5)

### GameScene Boss Properties
```typescript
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
private bossWrongAttempts: number = 0;
```

### Wrong Chord Penalty System
- Track wrong attempts throughout entire boss fight
- Counter: Continuous (never resets until boss defeated)
- Wrong attempts include:
  - Wrong chord pressed (detected by `ChordDetector.detect()`)
  - Missed (circle expires without input)
- Penalty trigger: `bossWrongAttempts % 3 === 0`
- Penalty: -1 player life
- Visual feedback: 
  - "WRONG CHORD!" for wrong chord (below circle)
  - "MISSED! 0 HP" for missed timing (above circle)
  - "3 WRONG! -1 NYAWA" for penalty (below circle, scale 1.3x)
- Game over check: If `lives <= 0` during boss mode → cleanup boss → show game over

### Circle Mechanics
- Initial radius: 120px
- Target radius: 40px
- Shrink speed: 60px/second
- Perfect window: ±8px (20 damage)
- Good window: ±16px (10 damage)
- Miss threshold: radius < target - 20px (0 damage)
- Position: Center of screen (50% width, `layout.obstacleY`)

### Damage Calculation
```typescript
const diff = Math.abs(circleRadius - targetRadius);

if (diff <= 8) {
  damage = 20; // PERFECT
  feedback = 'PERFECT!\n-20 HP';
  color = '#44cc44';
} else if (diff <= 16) {
  damage = 10; // GOOD
  feedback = 'GOOD!\n-10 HP';
  color = '#ff8c00';
}

boss.takeDamage(damage);

if (boss.isDead()) {
  onBossDefeated();
} else {
  startBossCircle(); // Next circle
}
```

### Input Handling
```typescript
// Boss mode has separate input acceptance
acceptsBossInput(): boolean {
  return inBossMode && bossModeState === 'shrinking' && !isDead;
}

// Keyboard and MIDI events check both gameplay and boss input
setupInput() {
  if (!acceptsGameplayKeyboard() && !acceptsBossInput()) return;
  // ... handle input
}

// checkChord() handles both modes
checkChord() {
  if (acceptsBossInput()) {
    // Boss mode chord detection
    if (matchesTarget) onBossChordPressed();
    else if (wrongChord) onBossWrongChord();
  } else if (acceptsGameplayKeyboard()) {
    // Normal gameplay chord detection
  }
}
```

### Cleanup System
```typescript
clearBossCircle() {
  // Helper method to destroy all boss circle UI
  bossCircleShrinking?.clear();
  bossCircleTarget?.destroy();
  bossChordLabelBg?.destroy();
  bossChordLabel?.destroy();
}

exitBossMode() {
  inBossMode = false;
  // Destroy tracked objects only (not aggressive scan)
  bossCircleTarget?.destroy();
  bossCircleShrinking?.destroy();
  bossChordLabelBg?.destroy();
  bossChordLabel?.destroy();
  // Resume normal gameplay
  startSpawner();
}
```

## Key Methods

### Boss Mode Flow
1. `checkBossTrigger()` - Check if score reached milestone (1000, 2000, ...)
2. `triggerBossMode()` - Stop spawner, clear obstacles, show warning
3. `startBossMode()` - Spawn boss with entrance animation
4. `startBossCircle()` - Create new circle with random chord
5. `onBossChordPressed()` - Handle correct chord (perfect/good)
6. `onBossWrongChord()` - Handle wrong chord (penalty tracking)
7. `onBossMissed()` - Handle missed timing (penalty tracking)
8. `applyBossPenalty()` - Apply -1 life penalty (every 3 wrong)
9. `onBossDefeated()` - Victory message, boss fade out
10. `exitBossMode()` - Cleanup, resume gameplay

## Implementation Notes

### Why Boss Mode in GameScene?
- Seamless integration - no scene transition
- Player and game state preserved
- Easier to manage shared resources (HUD, audio, input)
- Better performance (no scene switching overhead)

### Why Track UI Objects?
- Precise cleanup without affecting other UI
- Avoid destroying HUD elements (score, lives, level, sound selector)
- Prevent memory leaks from orphaned graphics

### Why Continuous Counter?
- More challenging - player must be careful throughout entire fight
- Prevents "reset abuse" - can't just wait for counter reset
- Scales difficulty naturally with boss HP

## Differences from Original Plan
1. ✅ Boss mode tetap di GameScene (tidak pindah scene)
2. ✅ HP system (100 HP) instead of circle count
3. ✅ Damage: Perfect -20, Good -10, Wrong/Missed 0
4. ✅ Circle design matching game theme (pixel style)
5. ✅ Penalty system: continuous counter (not per-circle reset)
6. ✅ Both wrong chord AND missed count as wrong attempts

## Testing Notes
- For testing, change trigger from 1000 to 200 in `checkBossTrigger()`
- Boss HP can be adjusted in `Boss.ts` constructor
- Damage values can be tuned in `onBossChordPressed()`
- Penalty threshold can be changed from `% 3` to other values

## Future Enhancements
- [ ] Boss special attacks (random obstacles during fight)
- [ ] Multiple boss types dengan pattern berbeda
- [ ] Bonus score untuk perfect timing streak
- [ ] Boss difficulty scaling berdasarkan level (HP, speed)
- [ ] Boss animation variations (different rock formations)
- [ ] Boss intro dialogue/taunt
- [ ] Victory rewards (extra lives, score multiplier)
