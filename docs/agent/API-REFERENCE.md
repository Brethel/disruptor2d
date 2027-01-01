# Disruptor2D API reference (current spike)

Status: draft, in-repo. Not a frozen/stable public contract.

## Import

```js
import { createWasmWorld } from 'disruptor2d';
```

## Create world

```js
const world = await createWasmWorld({
  capacity: 512,   // max bodies (<= 16384)
  fixedDt: 1 / 60, // seconds, >0 and <=0.1
});
```

## Bodies

```js
const h = world.addBody({
  x, y,            // center position (world units / pixels in demo)
  vx: 0, vy: 0,    // velocity (units/sec)
  width, height,   // full AABB size
  type: 'dynamic' | 'static',
  solid: false,    // if true, participates in AABB separation
});

world.setVelocity(h, vx, vy);
world.setPosition(h, x, y);
const pos = world.readPosition(h);   // {x,y}
const info = world.inspectBody(h);    // {handle,x,y,vx,vy,width,height,type,solid}
world.removeBody(h);
```

Handles are generation-encoded IDs. Stale handles throw `D2D_INVALID_HANDLE`.

## Simulation

```js
world.onOverlap((a, b) => { /* handleA, handleB */ });
world.step(1); // fixed steps (1..8 per call)
```

Per step: integrate dynamic bodies -> resolve solid overlaps (min-axis separation, velocity zeroed on resolved axis) -> emit overlap callbacks.

## Queries

```js
world.queryPoint(x, y);                 // handles
world.queryAABB(minX, minY, maxX, maxY);
world.raycast(ox, oy, dx, dy, maxDist); // nearest hit or null
```

## Utilities

```js
world.activeBodyCount; // number
world.capabilities();  // {backend,features,limits:{maxBodies,maxStepsPerCall,maxOverlapPairs}}
world.reset();         // clear world state
world.destroy();       // free wasm buffers
```

## Diagnostics

Errors throw `DisruptorDiagnostic` with `{ code, message, action, details }`.

Codes: `D2D_BAD_CONFIG`, `D2D_INVALID_HANDLE`, `D2D_CAPACITY_EXCEEDED`, `D2D_UNSUPPORTED_FEATURE`, `D2D_WASM_LOAD_FAILED`.

## Limits (current)

- AABB only. No rotation, no gravity engine in core, no collision manifold/impulse.
- Minimal solid separation is supported (`solid:true`) with layer/mask filtering.
- Overlap callbacks fire for active pairs where at least one body is dynamic and masks allow.
- Query helpers: `queryPoint`, `queryAABB`, `raycast`.
- `maxOverlapPairs` is capped per world; overflow throws `D2D_CAPACITY_EXCEEDED`.
- Determinism: same build + same inputs expected; cross-platform bit-exact not guaranteed.
