# Chord Runner — Dokumentasi Arsitektur & Alur

Game edukasi **runner + piano**: pemain menekan akor yang benar untuk mem-prime lompatan, lalu karakter **lompat otomatis** saat rintangan (batu) sudah di depan.

**Stack:** React 19 · Vite 6 · Phaser 4 · Tone.js · Tailwind CSS 4

---

## Menjalankan proyek

```bash
npm install
npm run dev    # http://localhost:3000
npm run lint   # tsc --noEmit
npm run build
```

---

## Struktur folder (`src/`)

| Folder | Peran |
|--------|--------|
| `scenes/` | Scene Phaser: `MenuScene`, `GameScene` (inti gameplay) |
| `objects/` | `Player`, `Obstacle` (container + physics) |
| `game/` | Layout, tema, gambar dunia/HUD/notif (`draw*`, `hudLayout`, `gameLayout`) |
| `systems/` | Audio (`AudioEngine`), deteksi akor, MIDI, BGM menu |
| `data/` | `chords.ts` (semua akor + 4 level), `pianoLayout.ts` (tombol keyboard → MIDI) |
| `components/` | UI React: menu, practice, chord book, piano interaktif |
| `hooks/` | `useSoundPreset`, `useChordHints`, `usePianoInput`, … |
| `utils/` | localStorage preset/hints, high score, event bridge Phaser↔React |

**Aset:** `src/assets/background/Beach.png` (background pantai), `src/assets/Rock.png` (rintangan).

---

## Arsitektur: dua lapisan

```
┌─────────────────────────────────────────────────────────┐
│  React (DOM overlay)                                     │
│  App.tsx → MenuOverlay | PracticeMode | ChordBook       │
└──────────────────────────┬──────────────────────────────┘
                           │ game.events (bridge)
┌──────────────────────────▼──────────────────────────────┐
│  Phaser (canvas #game-container)                         │
│  MenuScene (langit procedural) | GameScene (gameplay)   │
└─────────────────────────────────────────────────────────┘
```

- **Phaser** — dunia game, HUD in-game (kiri / kanan / tengah), game over.
- **React** — menu, mode latihan, buku akor. Panel kanan saat main **tidak** di React lagi (sudah di Phaser via `drawRightHud.ts`).

### Bridge event (`utils/gameEvents.ts`)

| Event | Pemicu | Efek di React |
|-------|--------|----------------|
| `ACTIVE_SCENE_EVENT` | `emitActiveScene(game, sceneKey)` | `isOnMenu`, tutup ChordBook |
| `OPEN_PRACTICE_EVENT` | `emitOpenPractice(game)` | `isPractice`, pause MenuScene |

---

## Alur aplikasi

1. **Boot** — `main.tsx` → `App.tsx` membuat `Phaser.Game(config)` sekali, parent `#game-container`.
2. **Menu** — `MenuScene` (background pixel langit); `MenuOverlay` (React) pilih level 1–4, suara, petunjuk, START / LATIHAN / buku akor.
3. **Game** — `GameScene` dengan `{ startLevel }`; countdown 3-2-1; spawner kaktus tiap ~3.8 detik.
4. **Practice** — pause `MenuScene`, canvas disembunyikan, `PracticeMode` + piano React penuh layar.
5. **Game over** — overlay gelap depth 100 di canvas; semua HUD ikut redup (satu lapisan Phaser).

Entry config: `src/gameConfig.ts` — resize fullscreen, arcade physics.

---

## Alur gameplay (`GameScene`)

### Input

- Keyboard → `normalizePianoKey` → `PIANO_KEY_MIDI` → `noteOn` / `noteOff` (`AudioEngine`).
- MIDI opsional via `MidiManager`.
- Set tombol → `checkChord()`.
- **Boss Mode**: Input handling sama, tapi validasi berbeda (lihat section Boss Mode).

### Validasi akor

1. Ambil **rintangan terdekat di depan** (`getClosestObstacleAhead`).
2. `ChordDetector.matchesTarget(chordName, keys, midi)` — harus cocok persis (jumlah & nada).
3. **Benar** → `primedForJump = true`, feedback **PERFECT** (lompat belum terjadi).
4. **Salah** (akor lain terdeteksi) → feedback **WRONG** (cooldown ~350 ms).

### Lompat otomatis

- Setiap frame: `tryAutoJump()` jika ada obstacle `primedForJump` dalam jarak `JUMP_TRIGGER_BASE + speed * 0.1`.
- `player.forceJump()` → `markCleared()` → skor +10, sync notif akor berikutnya.
- Tidak menunggu mendarat (`forceJump`); prime tidak di-reset saat masih di udara.

### Tabrakan

- `physics.add.overlap` (bukan collide keras).
- Jika belum `jumpResolved` dan tidak invincible → `hurt`, nyawa--, obstacle dihancurkan.
- Nyawa habis → pause physics → `showGameOver` (overlay depth 100).

### Boss Mode

**Trigger**: Setiap score mencapai kelipatan 1000 (1000, 2000, 3000, ...).

**Flow**:
1. `checkBossTrigger()` deteksi milestone → `triggerBossMode()`
2. Stop spawner, clear obstacles, show "BOSS MUNCUL!"
3. `startBossMode()` → spawn boss di kanan (75% width)
4. `startBossCircle()` → circle shrinking mechanic
5. Player input:
   - **Correct chord + Perfect timing (±8px)** → -20 HP boss
   - **Correct chord + Good timing (±16px)** → -10 HP boss
   - **Missed (no input)** → 0 HP, wrong counter +1
   - **Wrong chord** → 0 HP, wrong counter +1
6. **Penalty**: Every 3 wrong attempts → -1 player life
7. Boss HP = 0 → `onBossDefeated()` → victory message → `exitBossMode()`
8. Resume normal gameplay

**State**: `inBossMode`, `bossModeState` ('intro' | 'shrinking' | 'feedback')

**Objects**: `Boss` (HP bar, animations), circle graphics, chord label

**Lihat**: `docs/BOSS_MODE.md` untuk detail lengkap.

### Petunjuk akor (tengah)

- `syncChordNotification()` mengikuti rintangan aktif berikutnya.
- Hanya tampil jika `getChordHintsEnabled()` (localStorage).
- Gambar: `buildChordNotification()` di `drawChordNotif.ts`.
- **Tidak tampil saat boss mode** (diganti dengan boss circle + chord label).

---

## Depth rendering (kasar)

| Depth | Isi |
|-------|-----|
| 0–4 | Background pantai, jalur lari |
| 12 | Player |
| 14 | Obstacle |
| 19–20 | Feedback PERFECT / WRONG |
| 25 | Kartu NEXT CHORD |
| 35 | HUD kiri + kanan |
| 50 | Countdown 3-2-1 |
| 100+ | Game over overlay + modal |

Konstanta tema: `game/gameTheme.ts` (`SCENE_DEPTH`, `GAME_THEME`, `PIXEL_FONT`).

---

## Layout responsif

`game/gameLayout.ts` — `computeGameLayout(width, height)`:

- `pathTop` ≈ 82% tinggi layar (jalur lari di bawah).
- Posisi player / obstacle / collider tanah mengikuti `scale` (referensi 720p).
- Kartu akor: `chordPanelY` di bawah stack HUD (`hudBottomY()`).
- Reserve lebar kiri/kanan untuk HUD: `hudBoxWidth(width)`.

`game/hudLayout.ts` — ukuran kotak, font, `hudColumn('left' | 'right')` untuk perataan kiri/kanan.

---

## Data musik

### `data/chords.ts`

- **`CHORDS`** — tiap entri: `notes` (MIDI), `keys` (tombol piano layout), `label`, `level` (1–4).
- **`LEVELS`** — per level: `chords[]`, `speed`, `label`, `tagline`.

| Level | Label | Isi singkat |
|-------|--------|-------------|
| 1 | Kenalan | C, G, Am, F |
| 2 | Ekspansi | Triad & major lengkap |
| 3 | Warna | Minor + seventh |
| 4 | Pro | Sus, add9, inversions |

### `data/pianoLayout.ts`

Mapping tombol keyboard (A, S, D, … W, E, …) ke nomor MIDI.

### `systems/ChordDetector.ts`

- `matchesTarget(chordName, keys, midi)` — validasi untuk rintangan tertentu.
- `detect(keys, midi)` — cari akor apa pun yang cocok (untuk WRONG).

### `systems/AudioEngine.ts`

- Tone.js: preset **Synth** / **Piano** (Salamander samples).
- `noteOn` / `noteOff` / `releaseAllNotes`, `setSoundPreset`.
- State preset: `utils/soundPreset.ts` + localStorage.

### Petunjuk akor

- `utils/chordHints.ts` — `getChordHintsEnabled`, `setChordHintsEnabled`, subscriber.
- Di game: tombol NYALA/MATI di `drawRightHud.ts`.

---

## File kunci (cheat sheet)

| Mau ubah… | File |
|-----------|------|
| Gameplay / lompat / spawn | `scenes/GameScene.ts`, `objects/Player.ts`, `objects/Obstacle.ts` |
| **Boss mode** | `scenes/GameScene.ts`, `objects/Boss.ts`, `docs/BOSS_MODE.md` |
| HUD / ukuran kotak | `game/hudLayout.ts`, `game/drawHudPanel.ts`, `game/drawRightHud.ts`, `buildHUD()` di `GameScene` |
| Kartu akor tengah | `game/drawChordNotif.ts`, `game/gameLayout.ts` |
| Visual pantai / jalur | `game/drawGameEnvironment.ts`, `assets/background/Beach.png` |
| Menu / pilih level | `components/MenuOverlay.tsx`, `data/chords.ts` (`LEVELS`) |
| Suara / petunjuk | `game/drawRightHud.ts`, `utils/soundPreset.ts`, `utils/chordHints.ts`, `systems/AudioEngine.ts` |
| Latihan piano | `components/PracticeMode.tsx`, `components/InteractivePiano.tsx` |
| React ↔ Phaser | `App.tsx`, `utils/gameEvents.ts` |
| High score | `utils/highScore.ts` |

---

## Komponen React

| Komponen | Kapan tampil |
|----------|----------------|
| `MenuOverlay` | Menu (`MenuScene` aktif, bukan practice) |
| `PracticeMode` | Setelah `OPEN_PRACTICE_EVENT` |
| `ChordBook` | Menu atau practice, jika dibuka user |
| `GameSettingsPanel` | **Tidak** di-mount di `App` saat main; HUD kanan sudah Phaser |

Menu masih memakai `SoundSelector` + `ChordHintsToggle` (React); in-game memakai `buildRightHud` (Phaser) dengan storage yang sama.

---

## Konstanta gameplay (`GameScene`)

| Konstanta | Nilai | Makna |
|-----------|-------|--------|
| `SCORE_PER_SECOND` | 10 | Skor pasif per detik |
| `JUMP_TRIGGER_BASE` | 110 | Jarak mulai auto-jump |
| `JUMP_MISS_PAST_PX` | 50 | Lewat ini tanpa lompat → batal prime (jika di tanah) |
| Spawn delay | 3800 ms | Interval obstacle baru |

---

## Skor & nyawa

- Nyawa awal: 3 (ikon ♥ di HUD kiri).
- Skor: waktu × `SCORE_PER_SECOND` + 10 per rintangan cleared.
- High score per level: `utils/highScore.ts` (localStorage).
- Game over: tampil skor, best, tombol PLAY AGAIN / MENU.

---

## Catatan pengembangan

- **Resize** saat game berjalan: `GameScene` restart (kecuali sudah mati / belum mulai).
- **Shutdown** `GameScene`: cleanup HUD kanan, release notes, hentikan suppress BGM menu.
- Font pixel: **Press Start 2P** (`index.css`, `PIXEL_FONT`).
- Palet HUD: krem `#f0f0e8`, border `#484848`, aksen oranye `#ff8c00`.

---

*Terakhir diselaraskan dengan struktur repo setelah migrasi HUD kanan ke Phaser.*
