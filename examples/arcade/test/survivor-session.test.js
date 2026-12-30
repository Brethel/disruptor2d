import test from 'node:test';
import assert from 'node:assert/strict';
import { SurvivorSession } from '../src/survivor-session.js';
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
  await test(`survivor (${name}): runs without crash and produces activity`, async () => {
    const session = await new SurvivorSession({ host: mockHost(), createSimulationWorld }).start();
    for (let i = 0; i < 60 * 10; i++) session.update(1 / 60, { moveX: 1, moveY: 0 });
    const snap = session.snapshot();
    assert.ok(snap.kills >= 0);
    assert.ok(snap.score >= 0);
    assert.ok(snap.enemies.length > 0);
    assert.ok(snap.hp <= 5);
  });

  await test(`survivor (${name}): restart resets state`, async () => {
    const host = mockHost();
    const session = await new SurvivorSession({ host, createSimulationWorld }).start();
    for (let i = 0; i < 60 * 5; i++) session.update(1 / 60, { moveX: 1, moveY: 0.2 });
    const restarted = await session.restart();
    const snap = restarted.snapshot();
    assert.equal(snap.score, 0);
    assert.equal(snap.kills, 0);
    assert.equal(snap.hp, 5);
    assert.equal(snap.finished, false);
  });

  await test(`survivor (${name}): long run does not exhaust capacity`, async () => {
    const session = await new SurvivorSession({ host: mockHost(), createSimulationWorld }).start();
    for (let i = 0; i < 60 * 60; i++) session.update(1 / 60, { moveX: (i % 20 < 10 ? 1 : -1), moveY: (i % 30 < 15 ? 0.5 : -0.5) });
    const snap = session.snapshot();
    assert.ok(snap.kills > 0);
    assert.ok(snap.enemies.length <= 220);
    assert.ok(snap.bullets.length <= 120);
  });
}

await runBackend('js', createWorld);
await runBackend('wasm', createWasmWorld);
