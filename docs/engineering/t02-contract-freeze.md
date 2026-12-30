# T02 — Provisional contract freeze (conditional spike slice)

Date: 2026-05-15
Status: **Accepted for the Courier Chaos spike**. This freezes the demo-slice contract so T03/T04 can implement against the same fixtures. It is **not** a public/stable release API, not WASM-parity evidence, and not a Playables compatibility claim.

## Scope

- **In scope:** fixed-step 2D AABB simulation for `examples/arcade/` (Courier Chaos): body creation/removal, velocity/position, overlap detection, deterministic replay for the supported scope.
- **Out of scope:** gravity, rotation, collision response, restitution/friction, circles/polygons, joints, CCD, spatial broadphase guarantees beyond correctness, networking, audio, rendering, official YouTube Playables SDK.

## Units and time

- Coordinates are world units; the demo maps **1 world unit = 1 Phaser pixel**.
- Time is seconds.
- Fixed step `dt` defaults to `1/60` and must be `> 0` and `<= 0.1`.
- `step(n = 1)` advances `n` fixed steps. `n` must be an integer `1..8` per call (caller may accumulate frame time and call multiple times).

## Body contract

```js
addBody({
  x, y,                 // finite numbers, center position
  vx = 0, vy = 0,       // finite numbers, world units/second
  width, height,        // finite positive full AABB dimensions
  type = "dynamic"      // "dynamic" | "static"
}) => handle
```

- `dynamic` bodies integrate velocity during `step()`.
- `static` bodies do not move via velocity; `setVelocity` on a static body is `D2D_UNSUPPORTED_FEATURE`.
- `setPosition(handle, x, y)` and `setVelocity(handle, vx, vy)` require finite numbers and a valid handle.
- `readPosition(handle, out?) => {x,y}` returns center position; if `out` is provided it is mutated and returned.

## Handles and lifecycle

- Handles are opaque positive integers returned by `addBody`.
- Removed handles are invalid. **Removed slots are reused** for new bodies (updated during survivor churn fix; avoids capacity exhaustion). Careful handle-reuse policy (generation counters) remains a future hardening item.
- Invalid/stale/non-integer handle => `D2D_INVALID_HANDLE`.

## Overlap semantics

- `onOverlap(listener)` registers one listener `(aHandle, bHandle) => void`.
- Overlaps are checked after each fixed-step integration.
- A pair is reported when two active bodies overlap on AABB bounds and at least one body is dynamic.
- Pair order is normalized to `(minHandle, maxHandle)`.
- Overlaps are reported each step while overlapping (no enter/exit event in MVP).
- No collision response/impulse is applied.

## Diagnostics and capabilities

Errors are structured:

```js
{ code: "D2D_*", message: string, action: string, details?: object }
```

Current codes:
- `D2D_BAD_CONFIG` — invalid config/value.
- `D2D_CAPACITY_EXCEEDED` — world body capacity exhausted.
- `D2D_INVALID_HANDLE` — unknown/removed handle.
- `D2D_UNSUPPORTED_FEATURE` — operation not supported for body/type/backend.
- `D2D_WASM_LOAD_FAILED` — reserved for T04 loader/backend failures.

`capabilities()` returns a versioned manifest with backend/features/limits. The JS baseline reports `backend: "js-baseline"`.

## Backend rule

- The typed-array JS baseline is the **reference behavior** for this slice until a Blood/WASM backend passes the same fixtures.
- Future WASM adapter must expose the same API and diagnostics.
- Default demo backend remains JS until parity evidence exists.
- No performance or “WASM ready” claim without measured parity + benchmark evidence.

## Mock host seam (deferred YT)

Local-only interface (`examples/arcade/src/mock-playables-host.js`):
- `firstFrameReady()`, `gameReady()`
- `isAudioEnabled()`
- `onPause(cb)`, `onResume(cb)`, `onAudioEnabledChange(cb)`
- `loadData()`, `saveData(data)`

Rules: no YouTube SDK, no network calls, no cross-session persistence, no Playables compliance claim.

## Acceptance fixtures (T02 gate)

Required to pass for JS baseline now and for WASM later:
1. Fixed-step movement: `x += vx*dt`, `y += vy*dt`.
2. AABB overlap callback fires for overlapping dynamic/static pair.
3. Invalid config/capacity/stale handle produce stable `D2D_*` diagnostics.
4. Same inputs produce same positions (deterministic replay).
5. Courier Chaos smoke path: move, collect parcel, bot hit/loss, restart/reset works without stale-handle errors.

## Next

- T03: implement Blood core for this contract.
- T04: wire WASM backend + loader behind same API; run parity tests.
- T05: keep demo playable; add headless smoke/parity harness.
- AX02: validate JSON schemas and add machine-readable fixtures.
