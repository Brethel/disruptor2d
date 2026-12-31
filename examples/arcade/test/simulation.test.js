import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, DisruptorDiagnostic } from '../src/simulation.js';

test('fixed-step integration moves a body by velocity times dt', () => {
  const world = createWorld({ fixedDt: 0.05 });
  const body = world.addBody({ x: 10, y: 4, vx: 2, vy: -2, width: 10, height: 10 });
  world.step();
  assert.deepEqual(world.readPosition(body), { x: 10.1, y: 3.9 });
});

test('AABB overlap callback fires for dynamic/static overlap', () => {
  const world = createWorld({ fixedDt: 1 / 60 });
  const mover = world.addBody({ x: 0, y: 0, vx: 60, width: 10, height: 10 });
  const target = world.addBody({ x: 10, y: 0, width: 10, height: 10, type: 'static' });
  const overlaps = [];
  world.onOverlap((a, b) => overlaps.push([a, b]));
  world.step();
  assert.deepEqual(overlaps, [[mover, target]]);
});

test('invalid config, stale handles and capacity have stable diagnostics', () => {
  assert.throws(() => createWorld({ capacity: 20000 }), { code: 'D2D_BAD_CONFIG' });
  const world = createWorld({ capacity: 1 });
  const body = world.addBody({ x: 0, y: 0, width: 1, height: 1 });
  assert.throws(() => world.addBody({ x: 0, y: 0, width: 1, height: 1 }), { code: 'D2D_CAPACITY_EXCEEDED' });
  world.removeBody(body);
  assert.throws(() => world.readPosition(body), (error) => error instanceof DisruptorDiagnostic && error.code === 'D2D_INVALID_HANDLE');
});

test('same initial conditions produce identical positions', () => {
  function replay() {
    const world = createWorld({ fixedDt: 1 / 60 });
    const body = world.addBody({ x: 12, y: 9, vx: 7, vy: -3, width: 4, height: 4 });
    world.step(6);
    return world.readPosition(body);
  }
  assert.deepEqual(replay(), replay());
});

for (const [name, factory] of [['js', createWorld], ['wasm', (cfg) => import('../../../packages/wasm/simulation-wasm.js').then(m => m.createWasmWorld(cfg))]]) {
  test(`solid bodies resolve dynamic-vs-static overlap (${name})`, async () => {
    const world = await factory({ fixedDt: 1 / 60 });
    const floor = world.addBody({ x: 0, y: 20, width: 100, height: 20, type: 'static', solid: true });
    const box = world.addBody({ x: 0, y: 16, vy: 120, width: 10, height: 10, type: 'dynamic', solid: true });
    for (let i = 0; i < 10; i++) world.step(1);
    const pos = world.readPosition(box);
    assert.ok(pos.y <= 5.001); // floor top=10, box half=5 => y<=5
    assert.equal(world.readPosition(floor).y, 20);
  });
}

for (const [name, factory] of [['js', createWorld], ['wasm', (cfg) => import('../../../packages/wasm/simulation-wasm.js').then(m => m.createWasmWorld(cfg))]]) {
  test(`queryAABB/raycast/reset (${name})`, async () => {
    const world = await factory({ fixedDt: 1/60 });
    const a = world.addBody({ x: 10, y: 10, width: 10, height: 10, type: 'static' });
    const b = world.addBody({ x: 50, y: 10, width: 10, height: 10, type: 'static' });
    assert.deepEqual(world.queryAABB(0,0,20,20), [a]);
    const hit = world.raycast(0,10,1,0,100);
    assert.equal(hit.handle, a);
    assert.equal(hit.t, 5);
    world.reset();
    assert.equal(world.activeBodyCount, 0);
    assert.deepEqual(world.queryAABB(0,0,100,100), []);
  });

  test(`layer/mask filters overlap (${name})`, async () => {
    const world = await factory({ fixedDt: 1/60 });
    world.addBody({ x: 0, y: 0, width: 10, height: 10, type: 'dynamic', layer: 1, mask: 2 });
    world.addBody({ x: 0, y: 0, width: 10, height: 10, type: 'static', layer: 4, mask: 4 });
    const hits = [];
    world.onOverlap((a,b)=>hits.push([a,b]));
    world.step(1);
    assert.equal(hits.length, 0);
  });
}
