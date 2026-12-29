import test from 'node:test';
import assert from 'node:assert/strict';
import { createInput } from '../src/platform/input.js';

test('input: keyboard direction and restart', () => {
  const input = createInput({});
  input._state.keys.add('d');
  assert.deepEqual(input.readInput(), { moveX: 1, moveY: 0, restart: false });
  input._state.keys.add('w');
  const diag = input.readInput();
  assert.ok(Math.abs(diag.moveX - Math.SQRT1_2) < 1e-12);
  assert.ok(Math.abs(diag.moveY - -Math.SQRT1_2) < 1e-12);
});

test('input: pointer drag moves toward pointer', () => {
  const input = createInput({});
  input._state.pointer.down = true;
  input._state.pointer.x = 500;
  input._state.pointer.y = 260;
  const intent = input.readInput({ x: 420, y: 260 });
  assert.equal(intent.moveX, 1);
  assert.equal(intent.moveY, 0);
});

test('input: pointer near player does not jitter', () => {
  const input = createInput({});
  input._state.pointer.down = true;
  input._state.pointer.x = 422;
  input._state.pointer.y = 261;
  const intent = input.readInput({ x: 420, y: 260 });
  assert.deepEqual({ moveX: intent.moveX, moveY: intent.moveY }, { moveX: 0, moveY: 0 });
});
