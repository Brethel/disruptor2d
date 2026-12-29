# Architecture

Canonical architecture reference for Disruptor2D.

> Status: **draft stub (pre-production)**. G0 passed, T02 slice contract exists, and the demo now uses a plain Canvas 2D/DOM shell with a Blood/WASM core. The authoritative plan is `docs/AGENTS.md`.

## Current shape (demo)

```text
Game shell (Canvas 2D + DOM)
  |
  v
Game session (framework-agnostic JS)
  |
  v
Stable JS API (draft) -> WASM adapter
  |
  v
Blood module (WASM) <-> linear memory
```

## Principles (from AGENTS.md)

- Blood owns deterministic numeric simulation: world/step, bodies, AABB/overlap checks, simple resolution, events/queries.
- JS/TS owns rendering, input, audio, DOM, asset loading, platform SDK integration (currently plain Canvas 2D + DOM, no Phaser runtime dependency).
- No Blood calls into browser APIs inside the hot step; data moves via linear memory/buffers.
- Zero per-frame allocations in the steady-state hot path (post-G1 target).
- Public JS/TS API is frozen; Blood/WASM internals may evolve behind it.

## Components (planned)

| Component | Location | Responsibility | Status |
|---|---|---|---|
| Core simulation | `core/` | Bodies, fixed-step, AABB/collision/events | not started |
| WASM package/bindings | `packages/wasm/` | Build artifacts, ABI, TS loader/bindings | not started |
| Demo shell | `examples/arcade/` | Plain Canvas 2D/DOM guinea-pig game using Blood/WASM by default + local host stub | in progress; JS baseline reference kept |
| Platform adapters | `packages/platform/` | web/YouTube/headless adapters | not started |
| Bench/runtime | `bench/runtime/` | Workloads, JS baseline, runner, raw results | not started |
| Token-to-playable | `bench/token-to-playable/` | Locked specs/harness/runs | not started |

## Decisions

See `docs/decisions/` for ADRs. No ADRs yet.