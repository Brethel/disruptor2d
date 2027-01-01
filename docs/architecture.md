# Architecture

Canonical architecture reference for Disruptor2D.

> Status: **draft (pre-production, active spike)**. G0 passed, T02 slice frozen provisionally, Blood/WASM core + JS adapter + demo are working. Direction: **agent-first PhaserJS replacement** (see `docs/decisions/ADR-0001-product-direction.md`).

## Target shape

```text
Game code (Phaser-shaped compat API, growing)
  |
  v
Disruptor2D compat/runtime adapter
  |
  v
Stable JS API (draft) -> WASM adapter
  |
  v
Blood module (WASM) <-> linear memory
```

Standalone/headless mode (current demo/tests) uses the same core/API without a full Phaser compat layer.

## Principles

- Blood owns deterministic numeric simulation: world/step, bodies, AABB overlap, solid separation, layer/mask filtering, queries.
- JS/TS owns rendering, input, audio, DOM, asset loading, platform SDK integration.
- No Blood calls into browser APIs inside the hot step; data moves via linear memory/buffers.
- Agent-first: explicit typed API, structured diagnostics, deterministic replay, small docs.
- First-class YouTube Playables constraints (later evidence): small bundle, no forbidden network, SDK lifecycle/pause/audio/save integration.

## Components

| Component | Location | Responsibility | Status |
|---|---|---|---|
| Core simulation | `core/` | AABB sim, grid broadphase, solids, layers, overlap/query | working slice |
| WASM package/bindings | `packages/wasm/` | WASM loader/adapter, replay/debug, package entry | working slice |
| Demo shell | `examples/arcade/` | Swarm Protocol (Canvas/DOM), mock host | working |
| Agent docs/contracts | `docs/agent/` | quickstart, API ref, contracts, replay fixtures | draft/active |
| Bench/runtime | `bench/runtime/` | JS vs WASM + scenario benches, saved artifacts | preliminary |
| Compat layer | `packages/phaser-compat/` | Phaser-shaped replacement API (Micro-Compat v0) | started |
| Platform adapters | `packages/` (TBD) | web/YouTube/headless adapters | not started |

## Decisions

See `docs/decisions/ADR-0001-product-direction.md`.