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
  backend: 'js-baseline',
  features: Object.freeze({ fixedStep2D: true, bodies: true, aabbOverlap: true, overlapCallbacks: true }),
  limits: Object.freeze({ maxBodies: 16384, maxStepsPerCall: MAX_STEPS_PER_CALL, maxOverlapPairs: Number.POSITIVE_INFINITY }),
});

function badConfig(message, details = {}) {
  return new DisruptorDiagnostic('D2D_BAD_CONFIG', message, 'Use finite positions and positive body dimensions.', details);
}

function finite(value, field) {
  if (!Number.isFinite(value)) throw badConfig(`${field} must be a finite number.`, { field, value });
}

export function createWorld({ capacity = manifest.limits.maxBodies, fixedDt = DEFAULT_DT } = {}) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > manifest.limits.maxBodies) {
    throw badConfig(`capacity must be an integer from 1 to ${manifest.limits.maxBodies}.`, { capacity });
  }
  if (!Number.isFinite(fixedDt) || fixedDt <= 0 || fixedDt > 0.1) {
    throw badConfig('fixedDt must be greater than 0 and no more than 0.1 seconds.', { fixedDt });
  }

  const x = new Float64Array(capacity);
  const y = new Float64Array(capacity);
  const vx = new Float64Array(capacity);
  const vy = new Float64Array(capacity);
  const halfWidth = new Float64Array(capacity);
  const halfHeight = new Float64Array(capacity);
  const active = new Uint8Array(capacity);
  const dynamic = new Uint8Array(capacity);
  const solid = new Uint8Array(capacity);
  const generation = new Uint16Array(capacity);
  let allocated = 0;
  let activeCount = 0;
  let overlapListener = null;
  const freeSlots = [];
  const makeHandle = (slot) => ((generation[slot] << 16) | (slot + 1)) >>> 0;
  const parseHandle = (handle) => {
    if (!Number.isInteger(handle) || handle < 1) return null;
    const slot = (handle & 0xffff) - 1;
    const gen = (handle >>> 16) & 0xffff;
    if (slot < 0 || slot >= allocated || active[slot] !== 1 || generation[slot] !== gen) return null;
    return slot;
  };

  function slotFor(handle) {
    const slot = parseHandle(handle);
    if (slot === null) {
      throw new DisruptorDiagnostic('D2D_INVALID_HANDLE', 'Body handle is invalid, stale, or has been removed.', 'Use a handle returned by addBody and do not use it after removeBody.', { handle });
    }
    return slot;
  }

  function resolveSolids() {
    for (let i = 0; i < allocated; i++) {
      if (!active[i] || !solid[i]) continue;
      for (let j = i + 1; j < allocated; j++) {
        if (!active[j] || !solid[j] || (!dynamic[i] && !dynamic[j])) continue;
        const dx = x[i] - x[j]; const adx = Math.abs(dx);
        const dy = y[i] - y[j]; const ady = Math.abs(dy);
        const ox = (halfWidth[i] + halfWidth[j]) - adx;
        const oy = (halfHeight[i] + halfHeight[j]) - ady;
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) {
          const sx = dx < 0 ? -1 : 1;
          if (dynamic[i] && !dynamic[j]) { x[i] += sx * ox; vx[i] = 0; }
          else if (!dynamic[i] && dynamic[j]) { x[j] -= sx * ox; vx[j] = 0; }
          else { const h = ox * 0.5; x[i] += sx * h; x[j] -= sx * h; vx[i] = 0; vx[j] = 0; }
        } else {
          const sy = dy < 0 ? -1 : 1;
          if (dynamic[i] && !dynamic[j]) { y[i] += sy * oy; vy[i] = 0; }
          else if (!dynamic[i] && dynamic[j]) { y[j] -= sy * oy; vy[j] = 0; }
          else { const h = oy * 0.5; y[i] += sy * h; y[j] -= sy * h; vy[i] = 0; vy[j] = 0; }
        }
      }
    }
  }

  const world = {
    fixedDt,

    addBody(definition) {
      const { x: px, y: py, vx: speedX = 0, vy: speedY = 0, width, height, type = 'dynamic', solid: isSolid = false } = definition ?? {};
      finite(px, 'x');
      finite(py, 'y');
      finite(speedX, 'vx');
      finite(speedY, 'vy');
      finite(width, 'width');
      finite(height, 'height');
      if (width <= 0 || height <= 0) throw badConfig('width and height must be positive full AABB dimensions.', { width, height });
      if (type !== 'dynamic' && type !== 'static') throw badConfig('type must be "dynamic" or "static".', { type });
      const slot = freeSlots.length > 0 ? freeSlots.pop() : allocated++;
      if (slot >= capacity) {
        throw new DisruptorDiagnostic('D2D_CAPACITY_EXCEEDED', 'World body capacity is exhausted.', 'Create a world with a larger capacity or remove unused bodies.', { capacity });
      }

      x[slot] = px;
      y[slot] = py;
      vx[slot] = speedX;
      vy[slot] = speedY;
      halfWidth[slot] = width / 2;
      halfHeight[slot] = height / 2;
      active[slot] = 1;
      dynamic[slot] = type === 'dynamic' ? 1 : 0;
      solid[slot] = isSolid ? 1 : 0;
      activeCount++;
      return makeHandle(slot);
    },

    removeBody(handle) {
      const slot = slotFor(handle);
      active[slot] = 0;
      generation[slot] = (generation[slot] + 1) & 0xffff;
      activeCount--;
      freeSlots.push(slot);
    },

    setVelocity(handle, speedX, speedY) {
      finite(speedX, 'vx');
      finite(speedY, 'vy');
      const slot = slotFor(handle);
      if (!dynamic[slot]) throw new DisruptorDiagnostic('D2D_UNSUPPORTED_FEATURE', 'Static bodies cannot be assigned velocity.', 'Use a dynamic body for movement.', { handle });
      vx[slot] = speedX;
      vy[slot] = speedY;
    },

    setPosition(handle, px, py) {
      finite(px, 'x');
      finite(py, 'y');
      const slot = slotFor(handle);
      x[slot] = px;
      y[slot] = py;
    },

    readPosition(handle, out) {
      const slot = slotFor(handle);
      const target = out ?? { x: 0, y: 0 };
      target.x = x[slot];
      target.y = y[slot];
      return target;
    },

    onOverlap(listener) {
      if (typeof listener !== 'function') throw badConfig('overlap listener must be a function.');
      overlapListener = listener;
    },

    step(steps = 1) {
      if (!Number.isInteger(steps) || steps < 1 || steps > MAX_STEPS_PER_CALL) {
        throw badConfig(`steps must be an integer from 1 to ${MAX_STEPS_PER_CALL}.`, { steps });
      }
      for (let step = 0; step < steps; step++) {
        for (let i = 0; i < allocated; i++) {
          if (active[i] && dynamic[i]) {
            x[i] += vx[i] * fixedDt;
            y[i] += vy[i] * fixedDt;
          }
        }
        resolveSolids();
        if (!overlapListener) continue;
        for (let i = 0; i < allocated; i++) {
          if (!active[i]) continue;
          for (let j = i + 1; j < allocated; j++) {
            if (!active[j] || (!dynamic[i] && !dynamic[j])) continue;
            if (Math.abs(x[i] - x[j]) < halfWidth[i] + halfWidth[j] && Math.abs(y[i] - y[j]) < halfHeight[i] + halfHeight[j]) {
              overlapListener(makeHandle(i), makeHandle(j));
            }
          }
        }
      }
    },

    capabilities() { return manifest; },
    get activeBodyCount() { return activeCount; },
    reset() {
      x.fill(0); y.fill(0); vx.fill(0); vy.fill(0); halfWidth.fill(0); halfHeight.fill(0); active.fill(0); dynamic.fill(0); solid.fill(0); generation.fill(0);
      allocated = 0; activeCount = 0; overlapListener = null; freeSlots.length = 0;
    },
    inspectBody(handle) {
      const slot = slotFor(handle);
      return { handle, x: x[slot], y: y[slot], vx: vx[slot], vy: vy[slot], width: halfWidth[slot]*2, height: halfHeight[slot]*2, type: dynamic[slot]===1?'dynamic':'static', solid: solid[slot]===1 };
    },
  };

  return world;
}
