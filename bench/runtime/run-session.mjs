import { performance } from 'node:perf_hooks';
import { GameSession } from '../../examples/arcade/src/game-session.js';
import { createWorld } from '../../examples/arcade/src/simulation.js';
import { createWasmWorld } from '../../packages/wasm/simulation-wasm.js';

function mockHost() { return { isAudioEnabled: () => true, async loadData() { return null; }, async saveData() {} }; }

async function runScenario(name, createSimulationWorld) {
  const session = await new GameSession({ host: mockHost(), createSimulationWorld }).start();
  const samples = [];
  // scripted scenario: sweep around map for 45s of game time
  const moves = [
    { moveX: 1, moveY: -0.5 },
    { moveX: -1, moveY: -1 },
    { moveX: 1, moveY: 0.2 },
    { moveX: -0.2, moveY: 1 },
    { moveX: 1, moveY: -1 },
  ];
  let t = 0;
  for (let frame = 0; frame < 60 * 30; frame++) {
    const input = moves[Math.floor(frame / 360) % moves.length];
    const t0 = performance.now();
    session.update(1 / 60, input);
    samples.push(performance.now() - t0);
    t++;
    if (session.snapshot().finished) break;
  }
  const snap = session.snapshot();
  const sum = samples.reduce((a,b)=>a+b,0);
  const sorted = [...samples].sort((a,b)=>a-b);
  return {
    name,
    backend: snap ? (name === 'wasm' ? 'blood-wasm' : 'js-baseline') : null,
    frames: samples.length,
    score: snap.score,
    lives: snap.lives,
    finished: snap.finished,
    remaining: snap.remaining,
    avgMsPerFrame: Number((sum / samples.length).toFixed(6)),
    medianMsPerFrame: Number(sorted[Math.floor(sorted.length/2)].toFixed(6)),
    p95MsPerFrame: Number(sorted[Math.floor(sorted.length*0.95)].toFixed(6)),
  };
}

const js = await runScenario('js', createWorld);
const wasm = await runScenario('wasm', createWasmWorld);
console.log(JSON.stringify({ scenario: 'Courier Chaos scripted 30s/3600 frames max', results: [js, wasm] }, null, 2));
