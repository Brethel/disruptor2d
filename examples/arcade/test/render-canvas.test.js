import test from 'node:test';
import assert from 'node:assert/strict';
import { createCanvasRenderer } from '../src/platform/render-canvas.js';

function mockCanvas() {
  const calls = [];
  const ctx = new Proxy({ canvas: { width: 0, height: 0 }, measureText: () => ({ width: 20 }) }, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return (...args) => calls.push([prop, ...args]);
    },
    set(target, prop, value) { target[prop] = value; return true; }
  });
  return { width: 0, height: 0, getContext: () => ctx, _calls: calls, _ctx: ctx };
}

test('canvas renderer draws a snapshot without throwing', () => {
  const canvas = mockCanvas();
  const renderer = createCanvasRenderer(canvas);
  const snapshot = {
    width: 840, height: 520,
    player: { x: 420, y: 260 },
    parcels: [{ handle: 2, x: 100, y: 100 }],
    bots: [{ handle: 3, x: 200, y: 200, color: 0xff786f }],
    score: 1, lives: 3, remaining: 40, bestScore: 2, finished: false,
    message: 'ok', overlay: '', audioEnabled: true,
  };
  renderer.render(snapshot);
  assert.equal(canvas.width, 840);
  assert.equal(canvas.height, 520);
  assert.ok(canvas._calls.some((c) => c[0] === 'fillRect'));
  assert.ok(canvas._calls.some((c) => c[0] === 'fillText'));
});
