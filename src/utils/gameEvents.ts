export const ACTIVE_SCENE_EVENT = 'active-scene';
export const OPEN_PRACTICE_EVENT = 'open-practice';

export function emitActiveScene(game: Phaser.Game, sceneKey: string) {
  game.events.emit(ACTIVE_SCENE_EVENT, sceneKey);
}

export function emitOpenPractice(game: Phaser.Game) {
  game.events.emit(OPEN_PRACTICE_EVENT);
}
