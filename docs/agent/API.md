# Agent-facing API

> **Status: draft (working spike).** Current low-level API: `API-REFERENCE.md`.

## Direction

Primary product direction is **agent-first PhaserJS replacement** (ADR-0001). The current `createWasmWorld()` API is the sim substrate; a Phaser-shaped compat layer will be built over it.

## Current guarantees

- Typed JS API, structured `D2D_*` diagnostics.
- Deterministic same-build replay (`runReplay`/fixtures).
- AABB sim: dynamic/static, solids, layer/mask, overlap, queryPoint/AABB/raycast, reset/inspect/destroy.

## Not guaranteed yet

- Full Phaser API compatibility.
- Cross-platform bit-exact determinism.
- Stable published package versioning.