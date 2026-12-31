import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

async function loadCore() {
  const bytes = await fs.readFile(new URL('./disruptor2d_core.wasm', import.meta.url));
  const inst = await WebAssembly.instantiate(await WebAssembly.compile(bytes), {});
  const e = inst.exports;
  e.__wasm_call_ctors();
  return e;
}

function allocF64(e, arr) {
  const ptr = e.blood_alloc(arr.length * 8, 8) >>> 0;
  new Float64Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length };
}
function allocU8(e, arr) {
  const ptr = e.blood_alloc(arr.length, 1) >>> 0;
  new Uint8Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length };
}
function allocU32(e, arr) {
  const ptr = e.blood_alloc(arr.length * 4, 4) >>> 0;
  new Uint32Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length };
}
function allocI32(e, arr) {
  const ptr = e.blood_alloc(arr.length * 4, 4) >>> 0;
  new Int32Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length };
}
function readF64(e, buf) { return Array.from(new Float64Array(e.memory.buffer, buf.ptr, buf.len)); }
function readU32(e, buf) { return Array.from(new Uint32Array(e.memory.buffer, buf.ptr, buf.len)); }

test('Blood core: fixed-step movement matches T02 fixture', async () => {
  const e = await loadCore();
  const x = allocF64(e, [10, 0]); const y = allocF64(e, [4, 0]);
  const vx = allocF64(e, [2, 0]); const vy = allocF64(e, [-2, 0]);
  const active = allocU8(e, [1, 0]); const dynamic = allocU8(e, [1, 0]);
  const rc = e.d2d_step(x.ptr, x.len, y.ptr, y.len, vx.ptr, vx.len, vy.ptr, vy.len, active.ptr, active.len, dynamic.ptr, dynamic.len, 1, 0.05, 1);
  assert.equal(rc, 0);
  assert.deepEqual(readF64(e, x)[0], 10.1);
  assert.deepEqual(readF64(e, y)[0], 3.9);
});

test('Blood core: AABB overlap detected after step', async () => {
  const e = await loadCore();
  const x = allocF64(e, [0, 10]); const y = allocF64(e, [0, 0]);
  const vx = allocF64(e, [60, 0]); const vy = allocF64(e, [0, 0]);
  const hw = allocF64(e, [5, 5]); const hh = allocF64(e, [5, 5]);
  const active = allocU8(e, [1, 1]); const dynamic = allocU8(e, [1, 0]);
  e.d2d_step(x.ptr, x.len, y.ptr, y.len, vx.ptr, vx.len, vy.ptr, vy.len, active.ptr, active.len, dynamic.ptr, dynamic.len, 2, 1 / 60, 1);
  const outA = allocU32(e, [0, 0]); const outB = allocU32(e, [0, 0]);
  const layer = allocU32(e, [1, 1]);
  const mask = allocU32(e, [0xffffffff, 0xffffffff]);
  const head = allocI32(e, [-1, -1, -1, -1, -1, -1, -1, -1]);
  const next = allocI32(e, [-1, -1]);
  const n = e.d2d_detect_overlaps(x.ptr, x.len, y.ptr, y.len, hw.ptr, hw.len, hh.ptr, hh.len, active.ptr, active.len, dynamic.ptr, dynamic.len, layer.ptr, layer.len, mask.ptr, mask.len, 2, outA.ptr, outA.len, outB.ptr, outB.len, 2, head.ptr, head.len, next.ptr, next.len, 8, 64);
  assert.equal(n, 1);
  assert.equal(readU32(e, outA)[0], 1);
  assert.equal(readU32(e, outB)[0], 2);
});

test('Blood core: deterministic replay gives same positions', async () => {
  async function run() {
    const e = await loadCore();
    const x = allocF64(e, [12]); const y = allocF64(e, [9]);
    const vx = allocF64(e, [7]); const vy = allocF64(e, [-3]);
    const active = allocU8(e, [1]); const dynamic = allocU8(e, [1]);
    e.d2d_step(x.ptr, x.len, y.ptr, y.len, vx.ptr, vx.len, vy.ptr, vy.len, active.ptr, active.len, dynamic.ptr, dynamic.len, 1, 1 / 60, 6);
    return [readF64(e, x)[0], readF64(e, y)[0]];
  }
  assert.deepEqual(await run(), await run());
});
