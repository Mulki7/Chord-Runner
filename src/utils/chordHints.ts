const STORAGE_KEY = 'chord-runner-chord-hints';

const listeners = new Set<() => void>();

export function getChordHintsEnabled(): boolean {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return true;
  return raw !== 'false';
}

export function setChordHintsEnabled(enabled: boolean) {
  localStorage.setItem(STORAGE_KEY, enabled ? 'true' : 'false');
  listeners.forEach((cb) => cb());
}

export function subscribeChordHints(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
