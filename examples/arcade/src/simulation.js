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
  const layer = new Uint32Array(capacity);
  const mask = new Uint32Array(capacity);
  const generation = new Uint16Array(capacity);
  const blockedDown = new Uint8Array(capacity);
  const blockedUp = new Uint8Array(capacity);
  const blockedLeft = new Uint8Array(capacity);
  const blockedRight = new Uint8Array(capacity);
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

  const CELL = 64;
  const grid = new Map();
  function gridKey(cx, cy) { return ((cx & 0xffff) << 16) | (cy & 0xffff); }
  function visitPairs(fn) {
    grid.clear();
    for (let i = 0; i < allocated; i++) {
      if (!active[i]) continue;
      const cx = Math.floor(x[i] / CELL);
      const cy = Math.floor(y[i] / CELL);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const list = grid.get(gridKey(cx + ox, cy + oy));
          if (list) for (let l = 0; l < list.length; l++) fn(i, list[l]);
        }
      }
      const k = gridKey(cx, cy);
      const list = grid.get(k);
      if (list) list.push(i); else grid.set(k, [i]);
    }
  }

  function resolveSolids() {
    blockedDown.fill(0); blockedUp.fill(0); blockedLeft.fill(0); blockedRight.fill(0);
    visitPairs((i, j) => {
      const a = i < j ? i : j; const b = i < j ? j : i;
      if (!active[a] || !active[b] || !solid[a] || !solid[b] || (!dynamic[a] && !dynamic[b])) return;
      if ((layer[a] & mask[b]) === 0 || (layer[b] & mask[a]) === 0) return;
      const dx = x[a] - x[b]; const adx = Math.abs(dx);
      const dy = y[a] - y[b]; const ady = Math.abs(dy);
      const ox = (halfWidth[a] + halfWidth[b]) - adx;
      const oy = (halfHeight[a] + halfHeight[b]) - ady;
      if (ox <= 0 || oy <= 0) return;
      if (ox < oy) {
        const sx = dx < 0 ? -1 : 1;
        if (dynamic[a] && !dynamic[b]) { x[a] += sx * ox; vx[a] = 0; if(sx>0) blockedLeft[a]=1; else blockedRight[a]=1; }
        else if (!dynamic[a] && dynamic[b]) { x[b] -= sx * ox; vx[b] = 0; if(sx>0) blockedRight[b]=1; else blockedLeft[b]=1; }
        else { const h2 = ox * 0.5; x[a] += sx * h2; x[b] -= sx * h2; vx[a] = 0; vx[b] = 0; if(sx>0){blockedLeft[a]=1;blockedRight[b]=1;} else {blockedRight[a]=1;blockedLeft[b]=1;} }
      } else {
        const sy = dy < 0 ? -1 : 1;
        if (dynamic[a] && !dynamic[b]) { y[a] += sy * oy; vy[a] = 0; if(sy>0) blockedUp[a]=1; else blockedDown[a]=1; }
        else if (!dynamic[a] && dynamic[b]) { y[b] -= sy * oy; vy[b] = 0; if(sy>0) blockedDown[b]=1; else blockedUp[b]=1; }
        else { const h2 = oy * 0.5; y[a] += sy * h2; y[b] -= sy * h2; vy[a] = 0; vy[b] = 0; if(sy>0){blockedUp[a]=1;blockedDown[b]=1;} else {blockedDown[a]=1;blockedUp[b]=1;} }
      }
    });
  }

  const world = {
    fixedDt,

    addBody(definition) {
      const { x: px, y: py, vx: speedX = 0, vy: speedY = 0, width, height, type = 'dynamic', solid: isSolid = false, layer: layerBits = 1, mask: maskBits = 0xffffffff } = definition ?? {};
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
      layer[slot] = layerBits >>> 0;
      mask[slot] = maskBits >>> 0;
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
        const seen = new Set();
        visitPairs((i, j) => {
          const a = i < j ? i : j; const b = i < j ? j : i;
          const key = a * 65536 + b;
          if (seen.has(key)) return;
          if (!active[a] || !active[b] || (!dynamic[a] && !dynamic[b])) return;
          if ((layer[a] & mask[b]) === 0 || (layer[b] & mask[a]) === 0) return;
          if (Math.abs(x[a] - x[b]) < halfWidth[a] + halfWidth[b] && Math.abs(y[a] - y[b]) < halfHeight[a] + halfHeight[b]) {
            seen.add(key);
            overlapListener(makeHandle(a), makeHandle(b));
          }
        });
      }
    },

    capabilities() { return manifest; },
    get activeBodyCount() { return activeCount; },
    reset() {
      x.fill(0); y.fill(0); vx.fill(0); vy.fill(0); halfWidth.fill(0); halfHeight.fill(0); active.fill(0); dynamic.fill(0); solid.fill(0); layer.fill(0); mask.fill(0); generation.fill(0);
      allocated = 0; activeCount = 0; overlapListener = null; freeSlots.length = 0;
    },
    inspectBody(handle) {
      const slot = slotFor(handle);
      return { handle, x: x[slot], y: y[slot], vx: vx[slot], vy: vy[slot], width: halfWidth[slot]*2, height: halfHeight[slot]*2, type: dynamic[slot]===1?'dynamic':'static', solid: solid[slot]===1, layer: layer[slot]>>>0, mask: mask[slot]>>>0, blocked:{down:!!blockedDown[slot],up:!!blockedUp[slot],left:!!blockedLeft[slot],right:!!blockedRight[slot]} };
    },
    setSolid(handle, value = true) { const slot = slotFor(handle); solid[slot] = value ? 1 : 0; },
    queryPoint(px, py) {
      finite(px, 'x'); finite(py, 'y');
      const out = [];
      for (let i = 0; i < allocated; i++) {
        if (!active[i]) continue;
        if (Math.abs(px - x[i]) <= halfWidth[i] && Math.abs(py - y[i]) <= halfHeight[i]) out.push(makeHandle(i));
      }
      return out;
    },
    queryAABB(minX, minY, maxX, maxY) {
      finite(minX,'minX'); finite(minY,'minY'); finite(maxX,'maxX'); finite(maxY,'maxY');
      const out = [];
      for (let i = 0; i < allocated; i++) {
        if (!active[i]) continue;
        if (x[i] - halfWidth[i] <= maxX && x[i] + halfWidth[i] >= minX && y[i] - halfHeight[i] <= maxY && y[i] + halfHeight[i] >= minY) out.push(makeHandle(i));
      }
      return out;
    },
    raycast(ox, oy, dx, dy, maxDist = Infinity) {
      finite(ox,'ox'); finite(oy,'oy'); finite(dx,'dx'); finite(dy,'dy'); finite(maxDist,'maxDist');
      let best = null;
      for (let i = 0; i < allocated; i++) {
        if (!active[i]) continue;
        const minX = x[i]-halfWidth[i], maxX = x[i]+halfWidth[i], minY = y[i]-halfHeight[i], maxY = y[i]+halfHeight[i];
        let tmin = -Infinity, tmax = Infinity;
        if (dx !== 0) { const t1=(minX-ox)/dx, t2=(maxX-ox)/dx; tmin=Math.max(tmin, Math.min(t1,t2)); tmax=Math.min(tmax, Math.max(t1,t2)); }
        else if (ox < minX || ox > maxX) continue;
        if (dy !== 0) { const t1=(minY-oy)/dy, t2=(maxY-oy)/dy; tmin=Math.max(tmin, Math.min(t1,t2)); tmax=Math.min(tmax, Math.max(t1,t2)); }
        else if (oy < minY || oy > maxY) continue;
        if (tmax >= tmin && tmin >= 0 && tmin <= maxDist) {
          if (!best || tmin < best.t) best = { handle: makeHandle(i), t: tmin, x: ox + dx*tmin, y: oy + dy*tmin };
        }
      }
      return best;
    },
  };

  return world;
}
