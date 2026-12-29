import { coreWasmBytes } from './core-bytes.js';

const DEFAULT_DT = 1 / 60;
const MAX_STEPS_PER_CALL = 8;

export class DisruptorDiagnostic extends Error {
  constructor(code, message, action, details = {}) {
    super(message);
    this.name = 'DisruptorDiagnostic';
    this.code = code;
    this.action = action;
    this.details = details;
  }
}

const manifest = Object.freeze({
  schemaVersion: '0.1.0',
  apiVersion: '0.1.0-draft',
  backend: 'blood-wasm',
  features: Object.freeze({ fixedStep2D: true, bodies: true, aabbOverlap: true, overlapCallbacks: true }),
  limits: Object.freeze({ maxBodies: 128, maxStepsPerCall: MAX_STEPS_PER_CALL }),
});

function badConfig(message, details = {}) {
  return new DisruptorDiagnostic('D2D_BAD_CONFIG', message, 'Use finite positions and positive body dimensions.', details);
}
function finite(value, field) {
  if (!Number.isFinite(value)) throw badConfig(`${field} must be a finite number.`, { field, value });
}

async function loadCore() {
  const bytes = coreWasmBytes();
  const inst = await WebAssembly.instantiate(await WebAssembly.compile(bytes), {});
  const e = inst.exports;
  if (e.__wasm_call_ctors) e.__wasm_call_ctors();
  return e;
}

function allocF64(e, arr) {
  const ptr = e.blood_alloc(arr.length * 8, 8) >>> 0;
  new Float64Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length, bytes: arr.length * 8 };
}
function allocU8(e, arr) {
  const ptr = e.blood_alloc(arr.length, 1) >>> 0;
  new Uint8Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length, bytes: arr.length };
}
function allocU32(e, arr) {
  const ptr = e.blood_alloc(arr.length * 4, 4) >>> 0;
  new Uint32Array(e.memory.buffer, ptr, arr.length).set(arr);
  return { ptr, len: arr.length, bytes: arr.length * 4 };
}
function free(e, buf) { e.blood_free(buf.ptr, buf.bytes); }
function readF64(e, buf) { return new Float64Array(e.memory.buffer.slice(buf.ptr, buf.ptr + buf.bytes)); }
function readU32(e, buf) { return new Uint32Array(e.memory.buffer.slice(buf.ptr, buf.ptr + buf.bytes)); }

export async function createWasmWorld({ capacity = manifest.limits.maxBodies, fixedDt = DEFAULT_DT } = {}) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > manifest.limits.maxBodies) {
    throw badConfig(`capacity must be an integer from 1 to ${manifest.limits.maxBodies}.`, { capacity });
  }
  if (!Number.isFinite(fixedDt) || fixedDt <= 0 || fixedDt > 0.1) {
    throw badConfig('fixedDt must be greater than 0 and no more than 0.1 seconds.', { fixedDt });
  }

  let e;
  try { e = await loadCore(); } catch (cause) {
    throw new DisruptorDiagnostic('D2D_WASM_LOAD_FAILED', 'Failed to load the Blood/WASM core.', 'Check WASM artifact availability and browser/Node WebAssembly support.', { cause: String(cause) });
  }

  const x = new Float64Array(capacity);
  const y = new Float64Array(capacity);
  const vx = new Float64Array(capacity);
  const vy = new Float64Array(capacity);
  const hw = new Float64Array(capacity);
  const hh = new Float64Array(capacity);
  const active = new Uint8Array(capacity);
  const dynamic = new Uint8Array(capacity);
  let allocated = 0;
  let activeCount = 0;
  let overlapListener = null;

  function slotFor(handle) {
    const slot = handle - 1;
    if (!Number.isInteger(handle) || slot < 0 || slot >= allocated || !active[slot]) {
      throw new DisruptorDiagnostic('D2D_INVALID_HANDLE', 'Body handle is invalid or has been removed.', 'Use a handle returned by addBody and do not use it after removeBody.', { handle });
    }
    return slot;
  }

  return {
    fixedDt,
    addBody(definition) {
      const { x: px, y: py, vx: speedX = 0, vy: speedY = 0, width, height, type = 'dynamic' } = definition ?? {};
      finite(px, 'x'); finite(py, 'y'); finite(speedX, 'vx'); finite(speedY, 'vy'); finite(width, 'width'); finite(height, 'height');
      if (width <= 0 || height <= 0) throw badConfig('width and height must be positive full AABB dimensions.', { width, height });
      if (type !== 'dynamic' && type !== 'static') throw badConfig('type must be "dynamic" or "static".', { type });
      if (allocated >= capacity) throw new DisruptorDiagnostic('D2D_CAPACITY_EXCEEDED', 'World body capacity is exhausted.', 'Create a world with a larger capacity or remove unused bodies.', { capacity });
      const slot = allocated++;
      x[slot] = px; y[slot] = py; vx[slot] = speedX; vy[slot] = speedY; hw[slot] = width / 2; hh[slot] = height / 2;
      active[slot] = 1; dynamic[slot] = type === 'dynamic' ? 1 : 0; activeCount++;
      return slot + 1;
    },
    removeBody(handle) { const slot = slotFor(handle); active[slot] = 0; activeCount--; },
    setVelocity(handle, speedX, speedY) {
      finite(speedX, 'vx'); finite(speedY, 'vy');
      const slot = slotFor(handle);
      if (!dynamic[slot]) throw new DisruptorDiagnostic('D2D_UNSUPPORTED_FEATURE', 'Static bodies cannot be assigned velocity.', 'Use a dynamic body for movement.', { handle });
      vx[slot] = speedX; vy[slot] = speedY;
    },
    setPosition(handle, px, py) { finite(px, 'x'); finite(py, 'y'); const slot = slotFor(handle); x[slot] = px; y[slot] = py; },
    readPosition(handle, out) { const slot = slotFor(handle); const target = out ?? { x: 0, y: 0 }; target.x = x[slot]; target.y = y[slot]; return target; },
    onOverlap(listener) { if (typeof listener !== 'function') throw badConfig('overlap listener must be a function.'); overlapListener = listener; },
    step(steps = 1) {
      if (!Number.isInteger(steps) || steps < 1 || steps > MAX_STEPS_PER_CALL) throw badConfig(`steps must be an integer from 1 to ${MAX_STEPS_PER_CALL}.`, { steps });
      const count = allocated;
      const bx = allocF64(e, x.subarray(0, count)); const by = allocF64(e, y.subarray(0, count));
      const bvx = allocF64(e, vx.subarray(0, count)); const bvy = allocF64(e, vy.subarray(0, count));
      const ba = allocU8(e, active.subarray(0, count)); const bd = allocU8(e, dynamic.subarray(0, count));
      const bhw = allocF64(e, hw.subarray(0, count)); const bhh = allocF64(e, hh.subarray(0, count));
      const outA = allocU32(e, new Uint32Array(64)); const outB = allocU32(e, new Uint32Array(64));
      try {
        for (let s = 0; s < steps; s++) {
          e.d2d_step(bx.ptr, bx.len, by.ptr, by.len, bvx.ptr, bvx.len, bvy.ptr, bvy.len, ba.ptr, ba.len, bd.ptr, bd.len, count, fixedDt, 1);
          if (overlapListener) {
            const n = e.d2d_detect_overlaps(bx.ptr, bx.len, by.ptr, by.len, bhw.ptr, bhw.len, bhh.ptr, bhh.len, ba.ptr, ba.len, bd.ptr, bd.len, count, outA.ptr, outA.len, outB.ptr, outB.len, outA.len);
            const oa = readU32(e, outA); const ob = readU32(e, outB);
            for (let i = 0; i < n && i < outA.len; i++) overlapListener(oa[i], ob[i]);
          }
        }
        const nx = readF64(e, bx); const ny = readF64(e, by);
        for (let i = 0; i < count; i++) { x[i] = nx[i]; y[i] = ny[i]; }
      } finally {
        free(e, bx); free(e, by); free(e, bvx); free(e, bvy); free(e, ba); free(e, bd); free(e, bhw); free(e, bhh); free(e, outA); free(e, outB);
      }
    },
    capabilities() { return manifest; },
    get activeBodyCount() { return activeCount; },
  };
}
