import { createWasmWorld } from './simulation-wasm.js';

function checksumWorld(world, count) {
  let sum = 0;
  const pos = { x: 0, y: 0 };
  for (let h = 1; h <= count; h++) {
    try { world.readPosition(h, pos); sum += Math.abs(pos.x) + Math.abs(pos.y); } catch {}
  }
  return Number(sum.toFixed(6));
}

export async function runReplay(fixture) {
  const world = await createWasmWorld(fixture.config);
  const handles = [];
  for (const def of fixture.bodies ?? []) handles.push(world.addBody(def));
  const events = [];
  world.onOverlap((a, b) => events.push({ type: 'overlap', a, b, step: events._step ?? 0 }));

  let step = 0;
  for (const cmd of fixture.commands ?? []) {
    if (cmd.setVelocity) {
      const [handle, vx, vy] = cmd.setVelocity;
      world.setVelocity(handle, vx, vy);
    }
    if (cmd.removeBody) world.removeBody(cmd.removeBody);
    const n = cmd.step ?? 1;
    for (let i = 0; i < n; i++) {
      events._step = step;
      world.step(1);
      step++;
    }
  }

  const count = handles.length;
  const positions = handles.map((h) => {
    try { return world.readPosition(h); } catch { return null; }
  });
  const normalizedEvents = events.map(({ type, a, b, step: s }) => ({ type, a, b, step: s }))
    .sort((e1, e2) => e1.step - e2.step || e1.a - e2.a || e1.b - e2.b);
  const result = {
    version: 1,
    steps: step,
    bodies: count,
    checksum: checksumWorld(world, count),
    overlaps: normalizedEvents.filter(e => e.type === 'overlap').length,
    positions,
    events: normalizedEvents,
  };
  return result;
}

export function assertReplay(result, expected) {
  const mismatches = [];
  if (expected.checksum !== undefined && result.checksum !== expected.checksum) mismatches.push(`checksum ${result.checksum} != ${expected.checksum}`);
  if (expected.overlaps !== undefined && result.overlaps !== expected.overlaps) mismatches.push(`overlaps ${result.overlaps} != ${expected.overlaps}`);
  if (expected.steps !== undefined && result.steps !== expected.steps) mismatches.push(`steps ${result.steps} != ${expected.steps}`);
  if (expected.positions) {
    for (let i = 0; i < expected.positions.length; i++) {
      const r = result.positions[i]; const e = expected.positions[i];
      if (JSON.stringify(r) !== JSON.stringify(e)) mismatches.push(`position[${i}] ${JSON.stringify(r)} != ${JSON.stringify(e)}`);
    }
  }
  if (mismatches.length) {
    const err = new Error(`Replay mismatch: ${mismatches.join('; ')}`);
    err.mismatches = mismatches;
    err.result = result;
    throw err;
  }
  return result;
}
