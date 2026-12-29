import { MAX_FRAME_DT } from './contract.js';
import { WIDTH, HEIGHT } from '../game-session.js';

export function createRuntime({ createSession, renderer, input, host, documentRef = globalThis.document }) {
  let session = null;
  let rafId = 0;
  let lastTime = 0;
  let paused = false;
  let stopped = false;
  let unsubscribers = [];

  function resize() {
    const canvas = renderer.canvas;
    const parent = canvas.parentElement;
    if (!parent) return;
    const maxWidth = parent.clientWidth || WIDTH;
    const scale = Math.min(1, maxWidth / WIDTH);
    canvas.style.width = `${Math.floor(WIDTH * scale)}px`;
    canvas.style.height = `${Math.floor(HEIGHT * scale)}px`;
  }

  function frame(time) {
    if (stopped) return;
    rafId = globalThis.requestAnimationFrame(frame);
    if (paused || !session) return;
    const dt = lastTime ? Math.min(MAX_FRAME_DT, (time - lastTime) / 1000) : 0;
    lastTime = time;
    const intent = input.readInput(session.snapshot().player);
    if (intent.restart) {
      void restart();
      return;
    }
    session.update(dt, intent);
    renderer.render(session.snapshot());
  }

  async function restart() {
    if (!session) return;
    session = await session.restart();
    lastTime = 0;
    renderer.render(session.snapshot());
  }

  async function start() {
    stopped = false;
    paused = false;
    session = await createSession();
    input.attach();
    resize();
    unsubscribers = [
      host.onPause(() => { paused = true; }),
      host.onResume(() => { paused = false; lastTime = 0; }),
      host.onAudioEnabledChange(() => { if (session) renderer.render(session.snapshot()); }),
    ];
    globalThis.addEventListener?.('resize', resize);
    renderer.render(session.snapshot());
    host.firstFrameReady();
    host.gameReady();
    rafId = globalThis.requestAnimationFrame(frame);
  }

  function stop() {
    stopped = true;
    if (rafId) globalThis.cancelAnimationFrame?.(rafId);
    for (const off of unsubscribers) off?.();
    unsubscribers = [];
    globalThis.removeEventListener?.('resize', resize);
    input.detach();
  }

  return { start, stop, restart, resize, getSession: () => session };
}
