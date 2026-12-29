# Architecture

Canonical architecture reference for Disruptor2D.

> Status: **draft stub (pre-T02)**. The minimal G0 Blood-to-WASM viability probe passed, but there is still no frozen ABI or implemented core/adapter. The authoritative plan is `docs/AGENTS.md`; this file will be expanded once T02 interfaces are frozen and real components exist.

## Target shape

```text
Game / Phaser 4
  |
  v
Adapter (TS, thin)  ->  stable JS API (frozen contract)
  |
  v
Blood module (WASM) <-> JS memory (typed views)
```

## Principles (from AGENTS.md)

- Blood owns deterministic numeric simulation: world/step, bodies, AABB/overlap checks, simple resolution, events/queries.
- JS/TS owns rendering, input, audio, DOM, asset loading, platform SDK integration.
- No Blood calls into browser APIs inside the hot step; data moves via linear memory/buffers.
- Zero per-frame allocations in the steady-state hot path (post-G1 target).
- Public JS/TS API is frozen; Blood/WASM internals may evolve behind it.

## Components (planned)

| Component | Location | Responsibility | Status |
|---|---|---|---|
| Core simulation | `core/` | Bodies, fixed-step, AABB/collision/events | not started |
| WASM package/bindings | `packages/wasm/` | Build artifacts, ABI, TS loader/bindings | not started |
| Phaser adapter / demo shell | `examples/arcade/` | Phaser 4 guinea-pig game using temporary JS baseline + local host stub | in progress; no Blood/WASM adapter yet |
| Platform adapters | `packages/platform/` | web/YouTube/headless adapters | not started |
| Bench/runtime | `bench/runtime/` | Workloads, JS baseline, runner, raw results | not started |
| Token-to-playable | `bench/token-to-playable/` | Locked specs/harness/runs | not started |

## Decisions

See `docs/decisions/` for ADRs. No ADRs yet.