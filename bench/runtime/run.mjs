import { performance } from 'node:perf_hooks';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { createWorld } from '../../examples/arcade/src/simulation.js';
import { createWasmWorld } from '../../packages/wasm/simulation-wasm.js';

function makeRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / sorted.length;
  const median = sorted[Math.floor(sorted.length / 2)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  return { mean, median, p95, min, max, sum };
}

async function runCase(name, factory, { bodies = 200, staticBodies = 40, steps = 2000, dt = 1 / 60, seed = 42 } = {}) {
  const rng = makeRng(seed);
  const world = await factory({ capacity: bodies + staticBodies + 8, fixedDt: dt });
  const handles = [];
  for (let i = 0; i < bodies; i++) {
    handles.push(world.addBody({
      x: rng() * 800 + 20, y: rng() * 480 + 20,
      vx: (rng() - 0.5) * 220, vy: (rng() - 0.5) * 220,
      width: 10 + rng() * 18, height: 10 + rng() * 18,
    }));
  }
  for (let i = 0; i < staticBodies; i++) {
    handles.push(world.addBody({ x: rng() * 800 + 20, y: rng() * 480 + 20, width: 16, height: 16, type: 'static' }));
  }
  let overlaps = 0;
  world.onOverlap(() => { overlaps++; });

  // warmup
  for (let i = 0; i < 100; i++) world.step(1);

  const samples = [];
  let checksum = 0;
  for (let i = 0; i < steps; i++) {
    const t0 = performance.now();
    world.step(1);
    const t1 = performance.now();
    samples.push(t1 - t0);
  }
  const pos = { x: 0, y: 0 };
  for (let i = 0; i < Math.min(handles.length, 64); i++) {
    world.readPosition(handles[i], pos);
    checksum += Math.abs(pos.x) + Math.abs(pos.y);
  }
  const s = stats(samples);
  return {
    name,
    backend: world.capabilities().backend,
    bodies: bodies + staticBodies,
    steps,
    overlaps,
    checksum: Number(checksum.toFixed(6)),
    stepMs: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Number(v.toFixed(6))])),
  };
}

const config = { bodies: 900, staticBodies: 300, steps: 500, dt: 1 / 60, seed: 42 };
const js = await runCase('js-baseline', createWorld, config);
const wasm = await runCase('blood-wasm', createWasmWorld, config);
const ratio = js.stepMs.median / wasm.stepMs.median;
const meta = {
  date: new Date().toISOString(),
  node: process.version,
  platform: `${os.platform()} ${os.release()} ${os.arch()}`,
  cpu: os.cpus()[0]?.model,
  commit: (() => { try { return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim(); } catch { return null; } })(),
};
console.log(JSON.stringify({ meta, config, results: [js, wasm], comparison: { medianRatioJsOverWasm: Number(ratio.toFixed(4)), faster: ratio > 1 ? 'blood-wasm' : 'js-baseline' } }, null, 2));
