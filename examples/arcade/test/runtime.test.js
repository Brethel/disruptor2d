import test from 'node:test';
import assert from 'node:assert/strict';
import { createRuntime } from '../src/platform/runtime.js';

test('runtime start/stop wires lifecycle without leaking listeners', async () => {
  let rafCb = null;
  let rafId = 1;
  globalThis.requestAnimationFrame = (cb) => { rafCb = cb; return rafId++; };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.addEventListener = () => {};
  globalThis.removeEventListener = () => {};

  const calls = [];
  const host = {
    firstFrameReady() { calls.push('firstFrameReady'); },
    gameReady() { calls.push('gameReady'); },
    onPause() { return () => {}; },
    onResume() { return () => {}; },
    onAudioEnabledChange() { return () => {}; },
    isAudioEnabled() { return true; },
  };
  const snapshot = { player: { x: 0, y: 0 }, parcels: [], bots: [], score: 0, lives: 3, remaining: 45, bestScore: 0, finished: false, message: '', overlay: '', audioEnabled: true };
  const session = { snapshot: () => snapshot, update() {}, restart: async () => session };
  const renderer = { canvas: { style: {}, width: 840, height: 520, parentElement: { clientWidth: 840 } }, render() { calls.push('render'); } };
  const input = { attach() { calls.push('attach'); }, detach() { calls.push('detach'); }, readInput: () => ({ moveX: 0, moveY: 0, restart: false }) };

  const runtime = createRuntime({ createSession: async () => session, renderer, input, host });
  await runtime.start();
  assert.deepEqual(calls.slice(0, 4), ['attach', 'render', 'firstFrameReady', 'gameReady']);
  runtime.stop();
  assert.ok(calls.includes('detach'));
});
