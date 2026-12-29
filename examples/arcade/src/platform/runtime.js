import { MAX_FRAME_DT } from './contract.js';

export function createRuntime({ createSession, renderer, input, host, onMetrics, documentRef = globalThis.document }) {
  let session = null;
  let rafId = 0;
  let lastTime = 0;
  let paused = false;
  let stopped = false;
  let unsubscribers = [];
  let frameCount = 0;
  let simMsTotal = 0;
  let frameMsTotal = 0;

  function resize() {
    const canvas = renderer.canvas;
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = renderer.width || canvas.width;
    const h = renderer.height || canvas.height;
    const maxWidth = parent.clientWidth || w;
    const scale = Math.min(1, maxWidth / w);
    canvas.style.width = `${Math.floor(w * scale)}px`;
    canvas.style.height = `${Math.floor(h * scale)}px`;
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
    const t0 = performance.now();
    session.update(dt, intent);
    const simMs = performance.now() - t0;
    renderer.render(session.snapshot());
    frameCount++;
    simMsTotal += simMs;
    frameMsTotal += dt * 1000;
    if (onMetrics && frameCount % 60 === 0) {
      onMetrics({ frame: frameCount, avgSimMs: simMsTotal / frameCount, avgFrameMs: frameMsTotal / frameCount, bodies: session.snapshot().parcels.length + session.snapshot().bots.length + 1 });
    }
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
