import { performance } from 'node:perf_hooks';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { SurvivorSession } from '../../examples/arcade/src/survivor-session.js';
import { createWorld } from '../../examples/arcade/src/simulation.js';
import { createWasmWorld } from '../../packages/wasm/simulation-wasm.js';

function mockHost() { return { isAudioEnabled: () => true, async loadData() { return null; }, async saveData() {} }; }

async function runScenario(name, createSimulationWorld) {
  const session = await new SurvivorSession({ host: mockHost(), createSimulationWorld }).start();
  const samples = [];
  const moves = [{ moveX: 1, moveY: -0.5 }, { moveX: -1, moveY: -1 }, { moveX: 1, moveY: 0.2 }, { moveX: -0.2, moveY: 1 }, { moveX: 1, moveY: -1 }];
  for (let frame = 0; frame < 60 * 60; frame++) {
    const input = moves[Math.floor(frame / 360) % moves.length];
    const t0 = performance.now();
    session.update(1 / 60, input);
    samples.push(performance.now() - t0);
  }
  const snap = session.snapshot();
  const sum = samples.reduce((a,b)=>a+b,0);
  const sorted = [...samples].sort((a,b)=>a-b);
  return {
    name, backend: name === 'wasm' ? 'blood-wasm' : 'js-baseline',
    frames: samples.length, score: snap.score, kills: snap.kills, hp: snap.hp,
    finished: snap.finished, enemies: snap.enemies.length, bullets: snap.bullets.length,
    avgMsPerFrame: Number((sum / samples.length).toFixed(6)),
    medianMsPerFrame: Number(sorted[Math.floor(sorted.length/2)].toFixed(6)),
    p95MsPerFrame: Number(sorted[Math.floor(sorted.length*0.95)].toFixed(6)),
  };
}

const js = await runScenario('js', createWorld);
const wasm = await runScenario('wasm', createWasmWorld);
const meta = {
  date: new Date().toISOString(), node: process.version,
  platform: `${os.platform()} ${os.release()} ${os.arch()}`, cpu: os.cpus()[0]?.model,
  commit: (() => { try { return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim(); } catch { return null; } })(),
};
console.log(JSON.stringify({ meta, scenario: 'Swarm Protocol scripted 60s', results: [js, wasm] }, null, 2));
