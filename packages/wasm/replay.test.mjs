import test from 'node:test';
import assert from 'node:assert/strict';
import { runReplay, assertReplay } from './replay.js';

test('replay is deterministic and checks expected outcome', async () => {
  const fixture = {
    config: { fixedDt: 1 / 60, capacity: 16 },
    bodies: [
      { x: 0, y: 0, vx: 60, width: 10, height: 10, type: 'dynamic' },
      { x: 10, y: 0, width: 10, height: 10, type: 'static' },
    ],
    commands: [{ step: 1 }],
    expected: {
      steps: 1,
      overlaps: 1,
      positions: [{ x: 1, y: 0 }, { x: 10, y: 0 }],
    },
  };
  const a = await runReplay(fixture);
  const b = await runReplay(fixture);
  assert.deepEqual(a, b);
  assertReplay(a, fixture.expected);
});

test('assertReplay reports mismatch', async () => {
  const result = await runReplay({ config: { fixedDt: 1/60, capacity: 4 }, bodies: [{ x: 0, y: 0, vx: 1, width: 1, height: 1 }], commands: [{ step: 1 }] });
  assert.throws(() => assertReplay(result, { checksum: -1 }), /Replay mismatch/);
});
