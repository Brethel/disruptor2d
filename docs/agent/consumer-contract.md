# Disruptor2D consumer contract (DRAFT)

Status: **DRAFT / NOT FROZEN.** `examples/arcade/src/simulation.js` now provides a small typed-array JavaScript baseline for the guinea-pig game. It is not the Blood/WASM core, not a published package, and not evidence of backend parity. T02 still must review and freeze the public contract before it becomes a production API.

## Current prototype surface

```js
const world = createWorld({ capacity: 32, fixedDt: 1 / 60 });
const player = world.addBody({ x: 100, y: 100, width: 26, height: 26 });
const parcel = world.addBody({ x: 180, y: 100, width: 20, height: 20, type: 'static' });

world.onOverlap((firstHandle, secondHandle) => {
  // Handles are stable integers for this world's lifetime.
});
world.setVelocity(player, 120, 0);
world.step(); // one fixed step; optionally step(1..8)
world.readPosition(player, reusableOutputObject);
world.removeBody(parcel);
world.capabilities();
```

### Prototype behavior and limits

- Units are caller-defined; the demo uses pixels and seconds.
- `width`/`height` are full AABB dimensions, not half-extents.
- Bodies are `dynamic` by default or `static`; only dynamic bodies integrate velocity.
- Overlap callbacks fire for every overlapping non-static/static pair on each fixed step. There is no collision response or pair-start event yet.
- `capacity` is 1–128; handles are integers and removed slots are not reused. One `step()` call accepts 1–8 steps.
- `readPosition(handle, out)` can reuse `out` to avoid a result allocation.
- Current draft diagnostic codes include `D2D_BAD_CONFIG`, `D2D_CAPACITY_EXCEEDED`, `D2D_INVALID_HANDLE`, and `D2D_UNSUPPORTED_FEATURE`.
- Unsupported today: gravity, rotation, shape types beyond AABB, collision resolution, joints, CCD, and WASM backend.

## Mock platform seam

`examples/arcade/src/mock-playables-host.js` is intentionally a local stub. It exposes readiness notifications, pause/resume, audio-enabled state, and an in-memory `loadData`/`saveData` pair. It does not load YouTube’s SDK, persist data across page reloads, or make network calls. Its existence does not establish Playables compatibility.

## Capability manifest

`world.capabilities()` returns the current draft manifest. The schema draft is `contracts/capabilities.schema.json`; the diagnostic schema draft is `contracts/diagnostic.schema.json`. Automated JSON Schema validation is not wired yet.

## Next contract gates

1. T02 freezes handle/body/unit/fixed-step/overlap/error semantics and marks this JS baseline as the reference contract.
2. T03 implements Blood core behavior against the same fixtures.
3. T04 connects the JS API to WASM and verifies memory ownership, loading, and matching behavior.
4. AX02 adds schema validation and headless/replay consumer tests.

Until these gates pass, describe the API as a prototype only.