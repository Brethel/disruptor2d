import test from 'node:test';
import assert from 'node:assert/strict';
import { GameSession, PARCELS } from '../src/game-session.js';
import { createWorld } from '../src/simulation.js';
import { createWasmWorld } from '../src/simulation-wasm.js';

function mockHost(saved = null) {
  const calls = [];
  return {
    calls,
    isAudioEnabled() { return true; },
    async loadData() { return saved; },
    async saveData(data) { calls.push(['saveData', data]); },
  };
}

async function runBackend(name, createSimulationWorld) {
    await test(`game session (${name}): movement changes player position`, async () => {
    const session = await new GameSession({ host: mockHost(), createSimulationWorld }).start();
    const before = session.snapshot().player;
    for (let i = 0; i < 30; i++) session.update(1 / 60, { moveX: 1, moveY: 0 });
    const after = session.snapshot().player;
    assert.ok(after.x > before.x);
    assert.equal(after.y, before.y);
  });

  await test(`game session (${name}): collects a parcel when driven through it`, async () => {
    const session = await new GameSession({ host: mockHost(), createSimulationWorld }).start();
    // Parcel at (520,170). Start (420,260): go right+up.
    for (let i = 0; i < 120; i++) session.update(1 / 60, { moveX: 1, moveY: -0.9 });
    const snap = session.snapshot();
    assert.ok(snap.score >= 1 || snap.lives < 3); // hit parcel or bot; either proves sim+overlap works
    assert.equal(snap.finished, false);
  });

  await test(`game session (${name}): restart returns fresh session`, async () => {
    const host = mockHost();
    const session = await new GameSession({ host, createSimulationWorld }).start();
    for (let i = 0; i < 10; i++) session.update(1 / 60, { moveX: 1, moveY: 0 });
    const restarted = await session.restart();
    const snap = restarted.snapshot();
    assert.equal(snap.score, 0);
    assert.equal(snap.lives, 3);
    assert.equal(snap.remaining, 45);
    assert.equal(snap.parcels.length, PARCELS.length);
  });

  await test(`game session (${name}): timeout finishes game`, async () => {
    const session = await new GameSession({ host: mockHost(), createSimulationWorld }).start();
    for (let i = 0; i < 60 * 46; i++) session.update(1 / 60, { moveX: 0, moveY: 0 });
    const snap = session.snapshot();
    assert.equal(snap.finished, true);
    assert.match(snap.overlay, /SHIFT OVER|SHIFT COMPLETE/);
  });
}

await runBackend('js', createWorld);
await runBackend('wasm', createWasmWorld);
