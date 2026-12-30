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

test('WASM adapter stress: many steps stay stable', async () => {
  const world = await createWasmWorld({ fixedDt: 1 / 60, capacity: 32 });
  const a = world.addBody({ x: 0, y: 0, vx: 10, vy: 0, width: 2, height: 2 });
  const b = world.addBody({ x: 1000, y: 0, width: 2, height: 2, type: 'static' });
  let overlaps = 0;
  world.onOverlap(() => { overlaps++; });
  for (let i = 0; i < 2000; i++) world.step(1);
  const pos = world.readPosition(a);
  assert.ok(Math.abs(pos.x - (10 * 2000 / 60)) < 1e-9);
  assert.equal(pos.y, 0);
  assert.equal(overlaps, 0);
  assert.equal(world.readPosition(b).x, 1000);
});

test('WASM adapter parity: 1200 bodies match JS', async () => {
  const config = { bodies: 900, staticBodies: 300, steps: 50, dt: 1 / 60, seed: 42 };
  const makeRng = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 0x100000000; }; };
  async function run(factory) {
    const rng = makeRng(config.seed);
    const world = await factory({ capacity: config.bodies + config.staticBodies + 8, fixedDt: config.dt });
    for (let i = 0; i < config.bodies; i++) world.addBody({ x: rng() * 800 + 20, y: rng() * 480 + 20, vx: (rng() - 0.5) * 220, vy: (rng() - 0.5) * 220, width: 10 + rng() * 18, height: 10 + rng() * 18 });
    for (let i = 0; i < config.staticBodies; i++) world.addBody({ x: rng() * 800 + 20, y: rng() * 480 + 20, width: 16, height: 16, type: 'static' });
    let overlaps = 0; world.onOverlap(() => { overlaps++; });
    for (let i = 0; i < config.steps; i++) world.step(1);
    let checksum = 0; const pos = { x: 0, y: 0 };
    for (let h = 1; h <= Math.min(config.bodies + config.staticBodies, 64); h++) { world.readPosition(h, pos); checksum += Math.abs(pos.x) + Math.abs(pos.y); }
    return { overlaps, checksum: Number(checksum.toFixed(6)) };
  }
  const js = await run(createWorld);
  const wasm = await run(createWasmWorld);
  assert.deepEqual(wasm, js);
});

test('WASM adapter rejects stale handles after slot reuse', async () => {
  const world = await createWasmWorld({ capacity: 1 });
  const a = world.addBody({ x: 0, y: 0, width: 1, height: 1 });
  world.removeBody(a);
  const b = world.addBody({ x: 1, y: 0, width: 1, height: 1 });
  assert.notEqual(a, b);
  assert.throws(() => world.readPosition(a), (e) => e.code === 'D2D_INVALID_HANDLE');
  assert.deepEqual(world.readPosition(b), { x: 1, y: 0 });
});
