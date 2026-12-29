import test from 'node:test';
import assert from 'node:assert/strict';
import { FIXED_DT, MAX_FRAME_DT, clamp, createInputIntent, normalizeMovement } from '../src/platform/contract.js';

test('platform contract exposes stable timing defaults', () => {
  assert.equal(FIXED_DT, 1 / 60);
  assert.equal(MAX_FRAME_DT, 0.1);
});

test('input intent is neutral by default', () => {
  assert.deepEqual(createInputIntent(), { x: 0, y: 0, restart: false });
});

test('movement normalizes diagonals and preserves zero', () => {
  assert.deepEqual(normalizeMovement(0, 0), { x: 0, y: 0 });
  assert.deepEqual(normalizeMovement(1, 0), { x: 1, y: 0 });
  const diag = normalizeMovement(1, 1);
  assert.ok(Math.abs(diag.x - Math.SQRT1_2) < 1e-12);
  assert.ok(Math.abs(diag.y - Math.SQRT1_2) < 1e-12);
});

test('clamp bounds values', () => {
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(99, 0, 10), 10);
});
