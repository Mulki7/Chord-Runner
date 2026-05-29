/** Resolusi desain tetap — seluruh stage (Phaser + overlay React) diskalakan seragam */
export const GAME_WIDTH = 1456;
export const GAME_HEIGHT = 816;

const STAGE_ID = 'game-stage';
const VIEWPORT_ID = 'game-viewport';

/** Warna letterbox di pinggir (sisa ruang saat aspect ratio beda) */
export const LETTERBOX_BG = '#0e1825';

/** Ukuran layout viewport — lebih stabil daripada innerHeight saat first paint */
function getLayoutViewportSize(): { width: number; height: number } {
  const el = document.documentElement;
  return {
    width: el.clientWidth || window.innerWidth,
    height: el.clientHeight || window.innerHeight,
  };
}

/**
 * Scale "contain" — seluruh game terlihat, di tengah viewport.
 */
export function scaleGame(stageEl?: HTMLElement | null): void {
  const stage =
    stageEl ?? (typeof document !== 'undefined' ? document.getElementById(STAGE_ID) : null);
  if (!stage) return;

  const { width: vw, height: vh } = getLayoutViewportSize();
  const scale = Math.min(vw / GAME_WIDTH, vh / GAME_HEIGHT);

  const offsetX = (vw - GAME_WIDTH * scale) / 2;
  const offsetY = (vh - GAME_HEIGHT * scale) / 2;

  stage.style.position = 'absolute';
  stage.style.left = '0';
  stage.style.top = '0';
  stage.style.width = `${GAME_WIDTH}px`;
  stage.style.height = `${GAME_HEIGHT}px`;
  stage.style.transformOrigin = 'top left';
  stage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
}

const RESIZE_DEBOUNCE_MS = 50;
const MAX_SCALE_RETRIES = 120;

/** Ulang scale sampai #game-stage sudah di-mount (React) */
export function scheduleScaleUntilReady(stageEl?: HTMLElement | null): void {
  let attempts = 0;

  const tick = () => {
    const stage =
      stageEl ?? (typeof document !== 'undefined' ? document.getElementById(STAGE_ID) : null);
    if (stage) {
      scaleGame(stage);
      return;
    }
    if (++attempts < MAX_SCALE_RETRIES) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

/** Cegah zoom browser — tanpa reaksi visual / kedip */
function setupZoomBlock(): () => void {
  const blockWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) e.preventDefault();
  };

  const blockKeys = (e: KeyboardEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    const zoomKeys = ['+', '-', '=', '0', '_'];
    if (
      zoomKeys.includes(e.key) ||
      e.code === 'NumpadAdd' ||
      e.code === 'NumpadSubtract' ||
      e.code === 'Equal' ||
      e.code === 'Minus' ||
      e.code === 'Digit0'
    ) {
      e.preventDefault();
    }
  };

  const blockGesture = (e: Event) => e.preventDefault();

  window.addEventListener('wheel', blockWheel, { passive: false });
  window.addEventListener('keydown', blockKeys, { capture: true });
  document.addEventListener('gesturestart', blockGesture, { passive: false });
  document.addEventListener('gesturechange', blockGesture, { passive: false });
  document.addEventListener('gestureend', blockGesture, { passive: false });

  return () => {
    window.removeEventListener('wheel', blockWheel);
    window.removeEventListener('keydown', blockKeys, { capture: true });
    document.removeEventListener('gesturestart', blockGesture);
    document.removeEventListener('gesturechange', blockGesture);
    document.removeEventListener('gestureend', blockGesture);
  };
}

/** Pasang scaleGame — resize jendela + ResizeObserver viewport */
export function setupGameScaling(stageEl?: HTMLElement | null): () => void {
  let resizeTimeout: ReturnType<typeof setTimeout> | undefined;
  let resizeObserver: ResizeObserver | undefined;

  const run = () => scaleGame(stageEl);

  const schedule = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(run, RESIZE_DEBOUNCE_MS);
  };

  scheduleScaleUntilReady(stageEl);

  const attachViewportObserver = () => {
    const viewport =
      document.getElementById(VIEWPORT_ID) ??
      document.getElementById('root') ??
      document.documentElement;
    if (!viewport || typeof ResizeObserver === 'undefined') return;

    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(viewport);
  };

  attachViewportObserver();
  requestAnimationFrame(attachViewportObserver);

  window.addEventListener('resize', schedule);
  window.addEventListener('load', run);
  const teardownZoom = setupZoomBlock();

  return () => {
    clearTimeout(resizeTimeout);
    resizeObserver?.disconnect();
    window.removeEventListener('resize', schedule);
    window.removeEventListener('load', run);
    teardownZoom();
  };
}

export { VIEWPORT_ID, STAGE_ID };
