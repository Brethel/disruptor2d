import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../../examples/arcade/src/simulation.js';
import { createWasmWorld } from './simulation-wasm.js';

async function runScenario(factory) {
  const world = await factory({ fixedDt: 1 / 60, capacity: 16 });
  const a = world.addBody({ x: 0, y: 0, vx: 60, width: 10, height: 10 });
  const b = world.addBody({ x: 10, y: 0, width: 10, height: 10, type: 'static' });
  const overlaps = [];
  world.onOverlap((x, y) => overlaps.push([x, y]));
  world.step(1);
  return { pos: world.readPosition(a), overlaps, active: world.activeBodyCount, cap: world.capabilities().backend };
}

test('WASM adapter matches JS baseline for movement + overlap', async () => {
  const js = await runScenario(createWorld);
  const wasm = await runScenario(createWasmWorld);
  assert.deepEqual({ pos: wasm.pos, overlaps: wasm.overlaps, active: wasm.active }, { pos: js.pos, overlaps: js.overlaps, active: js.active });
  assert.equal(wasm.cap, 'blood-wasm');
});

test('WASM adapter is deterministic', async () => {
  const run = async () => {
    const world = await createWasmWorld({ fixedDt: 1 / 60 });
    const body = world.addBody({ x: 12, y: 9, vx: 7, vy: -3, width: 4, height: 4 });
    world.step(6);
    return world.readPosition(body);
  };
  assert.deepEqual(await run(), await run());
});

test('WASM adapter reports invalid handles', async () => {
  const world = await createWasmWorld({ capacity: 2 });
  const body = world.addBody({ x: 0, y: 0, width: 1, height: 1 });
  world.removeBody(body);
  assert.throws(() => world.readPosition(body), (e) => e.code === 'D2D_INVALID_HANDLE');
});
