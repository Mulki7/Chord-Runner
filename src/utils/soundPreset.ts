export type SoundPreset = 'synth' | 'piano';

const STORAGE_KEY = 'chord-runner-sound-preset';

const listeners = new Set<() => void>();

export function getSoundPreset(): SoundPreset {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw === 'piano' ? 'piano' : 'synth';
}

export function setSoundPresetStorage(preset: SoundPreset) {
  localStorage.setItem(STORAGE_KEY, preset);
  listeners.forEach((cb) => cb());
}

export function subscribeSoundPreset(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
