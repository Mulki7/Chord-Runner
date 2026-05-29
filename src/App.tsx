import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import Phaser from 'phaser';

import { config } from './gameConfig';

import { ChordBook } from './components/ChordBook';

import { MenuOverlay } from './components/MenuOverlay';

import { PracticeMode } from './components/PracticeMode';
import { setPracticeMode, stopMenuMusic } from './systems/BackgroundMusic';

import { ACTIVE_SCENE_EVENT, OPEN_PRACTICE_EVENT } from './utils/gameEvents';
import { scaleGame, setupGameScaling } from './utils/scaleGame';

export default function App() {
  const gameRef = useRef<Phaser.Game | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [gameReady, setGameReady] = useState(false);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [isOnMenu, setIsOnMenu] = useState(true);
  const [isPractice, setIsPractice] = useState(false);

  useLayoutEffect(() => {
    const teardownScaling = setupGameScaling(stageRef.current);
    return teardownScaling;
  }, []);

  useLayoutEffect(() => {
    scaleGame(stageRef.current);
  }, [gameReady, isOnMenu, isPractice]);

  useEffect(() => {
    if (!gameRef.current) {
      const game = new Phaser.Game(config);

      gameRef.current = game;

      setGameReady(true);

      game.events.on(ACTIVE_SCENE_EVENT, (sceneKey: string) => {
        setIsOnMenu(sceneKey === 'MenuScene');

        if (sceneKey !== 'MenuScene') {
          setIsBookOpen(false);
        }
      });

      game.events.on(OPEN_PRACTICE_EVENT, () => {
        setPracticeMode(true);

        stopMenuMusic();

        game.scene.pause('MenuScene');

        setIsPractice(true);

        setIsBookOpen(false);
      });
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);

        gameRef.current = null;

        setGameReady(false);
      }
    };
  }, []);

  const showChordBook = isOnMenu || isPractice;
  const showMenu = isOnMenu && !isPractice;

  const exitPractice = () => {
    setPracticeMode(false);

    setIsPractice(false);

    setIsBookOpen(false);

    const game = gameRef.current;

    if (game?.scene.isPaused('MenuScene')) {
      game.scene.resume('MenuScene');
    }

    game?.scene.start('MenuScene');
  };

  return (
    <div id="game-viewport">
    <div id="game-stage" ref={stageRef}>
      {showChordBook && <ChordBook isOpen={isBookOpen} onClose={() => setIsBookOpen(false)} />}

      {isPractice && (
        <PracticeMode onExit={exitPractice} onOpenBook={() => setIsBookOpen(true)} />
      )}

      {showMenu && gameReady && (
        <MenuOverlay game={gameRef.current} onOpenBook={() => setIsBookOpen(true)} />
      )}

      <section
        id="game-container"
        style={{
          visibility: 'visible',
          pointerEvents: showMenu || isPractice ? 'none' : 'auto',
        }}
      />
    </div>
    </div>
  );
}
