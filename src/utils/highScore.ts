const STORAGE_KEY = 'chord-runner-high-scores';
const LEGACY_KEY = 'chord-runner-high-score';

type ScoreMap = Record<string, number>;

function loadScores(): ScoreMap {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as ScoreMap;
    } catch {
      return {};
    }
  }

  // Migrasi skor lama (global) ke level Beginner
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy) {
    const scores: ScoreMap = { '1': Number(legacy) || 0 };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    localStorage.removeItem(LEGACY_KEY);
    return scores;
  }

  return {};
}

function persistScores(scores: ScoreMap) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
}

export function getHighScore(level: number): number {
  const scores = loadScores();
  return scores[String(level)] ?? 0;
}

export function saveHighScore(score: number, level: number): number {
  const rounded = Math.floor(score);
  const scores = loadScores();
  const key = String(level);
  const current = scores[key] ?? 0;

  if (rounded > current) {
    scores[key] = rounded;
    persistScores(scores);
    return rounded;
  }

  return current;
}
