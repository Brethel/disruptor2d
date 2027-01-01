import { coreWasmBytes } from './core-bytes.js';

const DEFAULT_DT = 1 / 60;
const MAX_STEPS_PER_CALL = 8;

export class DisruptorDiagnostic extends Error {
  constructor(code, message, action, details = {}) {
    super(message);
    this.name = 'DisruptorDiagnostic';
    this.code = code; this.action = action; this.details = details;
  }
}

const MAX_OVERLAP_PAIRS = 2_000_000;
const manifest = Object.freeze({
  schemaVersion: '0.1.0',
  apiVersion: '0.1.0-draft',
  backend: 'blood-wasm',
  features: Object.freeze({ fixedStep2D: true, bodies: true, aabbOverlap: true, overlapCallbacks: true }),
  limits: Object.freeze({ maxBodies: 16384, maxStepsPerCall: MAX_STEPS_PER_CALL, maxOverlapPairs: MAX_OVERLAP_PAIRS }),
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
function u8(e, b) { return new Uint8Array(e.memory.buffer, b.ptr, b.len); }
function u32(e, b) { return new Uint32Array(e.memory.buffer, b.ptr, b.len); }
function f64(e, b) { return new Float64Array(e.memory.buffer, b.ptr, b.len); }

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
  // Source of truth lives in WASM linear memory; mutations go through Blood exports.
  const x = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const y = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const vx = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const vy = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const hw = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const hh = buf(alloc(e, capacity * 8, 8), capacity, capacity * 8);
  const active = buf(alloc(e, capacity, 1), capacity, capacity);
  const dynamic = buf(alloc(e, capacity, 1), capacity, capacity);
  const solid = buf(alloc(e, capacity, 1), capacity, capacity);
  const layer = buf(alloc(e, capacity * 4, 4), capacity, capacity * 4);
  const mask = buf(alloc(e, capacity * 4, 4), capacity, capacity * 4);
  const maxPairs = Math.min(MAX_OVERLAP_PAIRS, Math.max(1024, capacity * capacity));
  const outA = buf(alloc(e, maxPairs * 4, 4), maxPairs, maxPairs * 4);
  const outB = buf(alloc(e, maxPairs * 4, 4), maxPairs, maxPairs * 4);
  const cellCount = Math.max(1024, capacity * 4);
  const cellSize = 64;
  const gridHead = buf(alloc(e, cellCount * 4, 4), cellCount, cellCount * 4);
  const gridNext = buf(alloc(e, capacity * 4, 4), capacity, capacity * 4);
  f64(e,x).fill(0); f64(e,y).fill(0); f64(e,vx).fill(0); f64(e,vy).fill(0); f64(e,hw).fill(0); f64(e,hh).fill(0); u8(e,active).fill(0); u8(e,dynamic).fill(0); u8(e,solid).fill(0); u32(e,layer).fill(0); u32(e,mask).fill(0); u32(e,layer).fill(0); u32(e,mask).fill(0);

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
    if (slot < 0 || slot >= allocated || e.d2d_is_active(active.ptr, active.len, slot) !== 1 || generation[slot] !== gen) return null;
    return slot;
  };

  function slotFor(handle) {
    const slot = parseHandle(handle);
    if (slot === null) {
      throw new DisruptorDiagnostic('D2D_INVALID_HANDLE', 'Body handle is invalid, stale, or has been removed.', 'Use a handle returned by addBody and do not use it after removeBody.', { handle });
    }
    return slot;
  }

  return {
    fixedDt,
    addBody(definition) {
      const { x: px, y: py, vx: speedX = 0, vy: speedY = 0, width, height, type = 'dynamic', solid: isSolid = false, layer: layerBits = 1, mask: maskBits = 0xffffffff } = definition ?? {};
      finite(px, 'x'); finite(py, 'y'); finite(speedX, 'vx'); finite(speedY, 'vy'); finite(width, 'width'); finite(height, 'height');
      if (width <= 0 || height <= 0) throw badConfig('width and height must be positive full AABB dimensions.', { width, height });
      if (type !== 'dynamic' && type !== 'static') throw badConfig('type must be "dynamic" or "static".', { type });
      const slot = freeSlots.length > 0 ? freeSlots.pop() : allocated++;
      if (slot >= capacity) throw new DisruptorDiagnostic('D2D_CAPACITY_EXCEEDED', 'World body capacity is exhausted.', 'Create a world with a larger capacity or remove unused bodies.', { capacity });
      e.d2d_write_body(x.ptr,x.len,y.ptr,y.len,vx.ptr,vx.len,vy.ptr,vy.len,hw.ptr,hw.len,hh.ptr,hh.len,active.ptr,active.len,dynamic.ptr,dynamic.len,solid.ptr,solid.len,layer.ptr,layer.len,mask.ptr,mask.len,slot,px,py,speedX,speedY,width,height,type === 'dynamic' ? 1 : 0, isSolid ? 1 : 0, layerBits >>> 0, maskBits >>> 0);
      activeCount++;
      return makeHandle(slot);
    },
    removeBody(handle) { const slot = slotFor(handle); e.d2d_remove(active.ptr, active.len, slot); generation[slot] = (generation[slot] + 1) & 0xffff; activeCount--; freeSlots.push(slot); },
    setVelocity(handle, speedX, speedY) {
      finite(speedX, 'vx'); finite(speedY, 'vy');
      const slot = slotFor(handle);
      if (e.d2d_is_dynamic(dynamic.ptr, dynamic.len, slot) !== 1) throw new DisruptorDiagnostic('D2D_UNSUPPORTED_FEATURE', 'Static bodies cannot be assigned velocity.', 'Use a dynamic body for movement.', { handle });
      e.d2d_set_velocity(vx.ptr, vx.len, vy.ptr, vy.len, slot, speedX, speedY);
    },
    setPosition(handle, px, py) { finite(px, 'x'); finite(py, 'y'); const slot = slotFor(handle); e.d2d_set_position(x.ptr, x.len, y.ptr, y.len, slot, px, py); },
    readPosition(handle, out) {
      const slot = slotFor(handle);
      const target = out ?? { x: 0, y: 0 };
      target.x = e.d2d_read_x(x.ptr, x.len, slot);
      target.y = e.d2d_read_y(y.ptr, y.len, slot);
      return target;
    },
    onOverlap(listener) { if (typeof listener !== 'function') throw badConfig('overlap listener must be a function.'); overlapListener = listener; },
    step(steps = 1) {
      if (!Number.isInteger(steps) || steps < 1 || steps > MAX_STEPS_PER_CALL) throw badConfig(`steps must be an integer from 1 to ${MAX_STEPS_PER_CALL}.`, { steps });
      const count = allocated;
      for (let s = 0; s < steps; s++) {
        e.d2d_step(x.ptr,x.len,y.ptr,y.len,vx.ptr,vx.len,vy.ptr,vy.len,active.ptr,active.len,dynamic.ptr,dynamic.len,count,fixedDt,1);
        e.d2d_resolve_solids(x.ptr,x.len,y.ptr,y.len,vx.ptr,vx.len,vy.ptr,vy.len,hw.ptr,hw.len,hh.ptr,hh.len,active.ptr,active.len,dynamic.ptr,dynamic.len,solid.ptr,solid.len,layer.ptr,layer.len,mask.ptr,mask.len,count);
        blockedDown.fill(0,0,count); blockedUp.fill(0,0,count); blockedLeft.fill(0,0,count); blockedRight.fill(0,0,count);
        const xs=f64(e,x), ys=f64(e,y), hws=f64(e,hw), hhs=f64(e,hh), act=u8(e,active), dyn=u8(e,dynamic), sol=u8(e,solid), lay=u32(e,layer), msk=u32(e,mask);
        for(let i=0;i<count;i++){ if(!act[i]||!sol[i]) continue; for(let j=i+1;j<count;j++){ if(!act[j]||!sol[j]||(!dyn[i]&&!dyn[j])) continue; if(((lay[i]&msk[j])===0)||((lay[j]&msk[i])===0)) continue; const dx=xs[i]-xs[j], adx=Math.abs(dx); const dy=ys[i]-ys[j], ady=Math.abs(dy); const ox=(hws[i]+hws[j])-adx, oy=(hhs[i]+hhs[j])-ady; if(ox<=0||oy<=0) continue; if(ox<oy){ const sx=dx<0?-1:1; if(dyn[i]&&!dyn[j]){ if(sx>0) blockedLeft[i]=1; else blockedRight[i]=1; } else if(!dyn[i]&&dyn[j]){ if(sx>0) blockedRight[j]=1; else blockedLeft[j]=1; } else { if(sx>0){blockedLeft[i]=1;blockedRight[j]=1;} else {blockedRight[i]=1;blockedLeft[j]=1;} } } else { const sy=dy<0?-1:1; if(dyn[i]&&!dyn[j]){ if(sy>0) blockedUp[i]=1; else blockedDown[i]=1; } else if(!dyn[i]&&dyn[j]){ if(sy>0) blockedDown[j]=1; else blockedUp[j]=1; } else { if(sy>0){blockedUp[i]=1;blockedDown[j]=1;} else {blockedDown[i]=1;blockedUp[j]=1;} } } } }
        if (overlapListener) {
          const n = e.d2d_detect_overlaps(x.ptr,x.len,y.ptr,y.len,hw.ptr,hw.len,hh.ptr,hh.len,active.ptr,active.len,dynamic.ptr,dynamic.len,layer.ptr,layer.len,mask.ptr,mask.len,count,outA.ptr,outA.len,outB.ptr,outB.len,outA.len,gridHead.ptr,gridHead.len,gridNext.ptr,gridNext.len,cellCount,cellSize);
          if (n > outA.len) {
            throw new DisruptorDiagnostic('D2D_CAPACITY_EXCEEDED', 'Overlap pair buffer overflow.', 'Increase maxOverlapPairs or reduce body density.', { overlapPairs: n, maxOverlapPairs: outA.len });
          }
          const oa = u32(e,outA); const ob = u32(e,outB);
          for (let i = 0; i < n; i++) overlapListener(makeHandle(oa[i] - 1), makeHandle(ob[i] - 1));
        }
      }
    },
    capabilities() {
      return { ...manifest, limits: { ...manifest.limits, maxBodies: capacity, maxOverlapPairs: maxPairs } };
    },
    reset() {
      f64(e,x).fill(0); f64(e,y).fill(0); f64(e,vx).fill(0); f64(e,vy).fill(0); f64(e,hw).fill(0); f64(e,hh).fill(0); u8(e,active).fill(0); u8(e,dynamic).fill(0); u8(e,solid).fill(0); u32(e,layer).fill(0); u32(e,mask).fill(0); u32(e,layer).fill(0); u32(e,mask).fill(0);
      allocated = 0; activeCount = 0; overlapListener = null; freeSlots.length = 0;
    },
    inspectBody(handle) {
      const slot = slotFor(handle);
      return {
        handle,
        x: e.d2d_read_x(x.ptr, x.len, slot),
        y: e.d2d_read_y(y.ptr, y.len, slot),
        vx: f64(e, vx)[slot],
        vy: f64(e, vy)[slot],
        width: f64(e, hw)[slot] * 2,
        height: f64(e, hh)[slot] * 2,
        type: e.d2d_is_dynamic(dynamic.ptr, dynamic.len, slot) === 1 ? 'dynamic' : 'static',
        solid: u8(e, solid)[slot] === 1,
        layer: u32(e, layer)[slot] >>> 0,
        mask: u32(e, mask)[slot] >>> 0,
        blocked: { down:!!blockedDown[slot], up:!!blockedUp[slot], left:!!blockedLeft[slot], right:!!blockedRight[slot] },
      };
    },
    setSolid(handle, value = true) { const slot = slotFor(handle); u8(e, solid)[slot] = value ? 1 : 0; },
    queryPoint(px, py) {
      finite(px, 'x'); finite(py, 'y');
      const out = [];
      const xs = f64(e, x), ys = f64(e, y), hws = f64(e, hw), hhs = f64(e, hh), act = u8(e, active);
      for (let i = 0; i < allocated; i++) {
        if (act[i] !== 1) continue;
        if (Math.abs(px - xs[i]) <= hws[i] && Math.abs(py - ys[i]) <= hhs[i]) out.push(makeHandle(i));
      }
      return out;
    },
    queryAABB(minX, minY, maxX, maxY) {
      finite(minX,'minX'); finite(minY,'minY'); finite(maxX,'maxX'); finite(maxY,'maxY');
      const out = [];
      const xs=f64(e,x), ys=f64(e,y), hws=f64(e,hw), hhs=f64(e,hh), act=u8(e,active);
      for (let i=0;i<allocated;i++) {
        if (act[i]!==1) continue;
        if (xs[i]-hws[i] <= maxX && xs[i]+hws[i] >= minX && ys[i]-hhs[i] <= maxY && ys[i]+hhs[i] >= minY) out.push(makeHandle(i));
      }
      return out;
    },
    raycast(ox, oy, dx, dy, maxDist = Infinity) {
      finite(ox,'ox'); finite(oy,'oy'); finite(dx,'dx'); finite(dy,'dy'); finite(maxDist,'maxDist');
      let best=null;
      const xs=f64(e,x), ys=f64(e,y), hws=f64(e,hw), hhs=f64(e,hh), act=u8(e,active);
      for (let i=0;i<allocated;i++) {
        if (act[i]!==1) continue;
        const minX=xs[i]-hws[i], maxX=xs[i]+hws[i], minY=ys[i]-hhs[i], maxY=ys[i]+hhs[i];
        let tmin=-Infinity, tmax=Infinity;
        if (dx!==0){ const t1=(minX-ox)/dx, t2=(maxX-ox)/dx; tmin=Math.max(tmin,Math.min(t1,t2)); tmax=Math.min(tmax,Math.max(t1,t2)); }
        else if (ox < minX || ox > maxX) continue;
        if (dy!==0){ const t1=(minY-oy)/dy, t2=(maxY-oy)/dy; tmin=Math.max(tmin,Math.min(t1,t2)); tmax=Math.min(tmax,Math.max(t1,t2)); }
        else if (oy < minY || oy > maxY) continue;
        if (tmax>=tmin && tmin>=0 && tmin<=maxDist) { if (!best || tmin < best.t) best={ handle: makeHandle(i), t:tmin, x:ox+dx*tmin, y:oy+dy*tmin }; }
      }
      return best;
    },
    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      for (const b of [x, y, vx, vy, hw, hh, active, dynamic, solid, layer, mask, outA, outB, gridHead, gridNext]) e.blood_free(b.ptr, b.bytes);
    },
    get activeBodyCount() { return activeCount; },
  };
}
