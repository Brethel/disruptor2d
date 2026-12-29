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

function buf(ptr, len, bytes) { return { ptr: ptr >>> 0, len, bytes }; }
function alloc(e, bytesLen, align = 8) { return e.blood_alloc(bytesLen, align) >>> 0; }
function f64(e, b) { return new Float64Array(e.memory.buffer, b.ptr, b.len); }
function u8(e, b) { return new Uint8Array(e.memory.buffer, b.ptr, b.len); }
function u32(e, b) { return new Uint32Array(e.memory.buffer, b.ptr, b.len); }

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

  // Source of truth lives in WASM linear memory.
  const x = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const y = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const vx = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const vy = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const hw = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const hh = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const active = buf(alloc(e, capacity, 1), capacity, capacity);
  const dynamic = buf(alloc(e, capacity, 1), capacity, capacity);
  const outA = buf(alloc(e, 64 * 4, 4), 64, 64 * 4);
  const outB = buf(alloc(e, 64 * 4, 4), 64, 64 * 4);
  // zero memory
  f64(e, x).fill(0); f64(e, y).fill(0); f64(e, vx).fill(0); f64(e, vy).fill(0);
  f64(e, hw).fill(0); f64(e, hh).fill(0); u8(e, active).fill(0); u8(e, dynamic).fill(0);

  let allocated = 0;
  let activeCount = 0;
  let overlapListener = null;

  function slotFor(handle) {
    const slot = handle - 1;
    if (!Number.isInteger(handle) || slot < 0 || slot >= allocated || u8(e, active)[slot] !== 1) {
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
      f64(e, x)[slot] = px; f64(e, y)[slot] = py; f64(e, vx)[slot] = speedX; f64(e, vy)[slot] = speedY;
      f64(e, hw)[slot] = width / 2; f64(e, hh)[slot] = height / 2;
      u8(e, active)[slot] = 1; u8(e, dynamic)[slot] = type === 'dynamic' ? 1 : 0;
      activeCount++;
      return slot + 1;
    },
    removeBody(handle) { const slot = slotFor(handle); u8(e, active)[slot] = 0; activeCount--; },
    setVelocity(handle, speedX, speedY) {
      finite(speedX, 'vx'); finite(speedY, 'vy');
      const slot = slotFor(handle);
      if (u8(e, dynamic)[slot] !== 1) throw new DisruptorDiagnostic('D2D_UNSUPPORTED_FEATURE', 'Static bodies cannot be assigned velocity.', 'Use a dynamic body for movement.', { handle });
      f64(e, vx)[slot] = speedX; f64(e, vy)[slot] = speedY;
    },
    setPosition(handle, px, py) { finite(px, 'x'); finite(py, 'y'); const slot = slotFor(handle); f64(e, x)[slot] = px; f64(e, y)[slot] = py; },
    readPosition(handle, out) { const slot = slotFor(handle); const target = out ?? { x: 0, y: 0 }; target.x = f64(e, x)[slot]; target.y = f64(e, y)[slot]; return target; },
    onOverlap(listener) { if (typeof listener !== 'function') throw badConfig('overlap listener must be a function.'); overlapListener = listener; },
    step(steps = 1) {
      if (!Number.isInteger(steps) || steps < 1 || steps > MAX_STEPS_PER_CALL) throw badConfig(`steps must be an integer from 1 to ${MAX_STEPS_PER_CALL}.`, { steps });
      const count = allocated;
      for (let s = 0; s < steps; s++) {
        e.d2d_step(x.ptr, x.len, y.ptr, y.len, vx.ptr, vx.len, vy.ptr, vy.len, active.ptr, active.len, dynamic.ptr, dynamic.len, count, fixedDt, 1);
        if (overlapListener) {
          const n = e.d2d_detect_overlaps(x.ptr, x.len, y.ptr, y.len, hw.ptr, hw.len, hh.ptr, hh.len, active.ptr, active.len, dynamic.ptr, dynamic.len, count, outA.ptr, outA.len, outB.ptr, outB.len, outA.len);
          const oa = u32(e, outA); const ob = u32(e, outB);
          for (let i = 0; i < n && i < outA.len; i++) overlapListener(oa[i], ob[i]);
        }
      }
    },
    capabilities() { return manifest; },
    get activeBodyCount() { return activeCount; },
  };
}
