# Status

Project: **Disruptor2D** (Blood/WASM 2D sim core + agent-facing tooling)
Plan source: `docs/AGENTS.md` (v0.3 strategy). Execution pivoted by maintainer decision to a conditional standalone spike (no Phaser runtime dep, no real YouTube integration).
Last updated: 2026-12-31

## Current state

- **Core:** `core/main.blood` compiled to `core/disruptor2d_core.wasm` (Blood v0.0.26). Exports fixed-step AABB sim, grid broadphase overlap detection, solid separation, layer/mask filtering, body write/remove/read/velocity/position ops.
- **JS adapter:** `packages/wasm/` (`createWasmWorld`) owns WASM memory/buffers, generation-safe handles, diagnostics, queryPoint/queryAABB/raycast, reset/inspectBody/destroy. JS baseline (`examples/arcade/src/simulation.js`) kept for parity.
- **Demo:** `examples/arcade/` Swarm Protocol survivor (Canvas/DOM, Blood/WASM default; `?backend=js` baseline). Mock host only; no YouTube SDK/network.
- **Tests:** `npm test` passes (unit + parity + session/replay + golden fixtures). CI workflow runs `npm ci && npm test && npm run build && npm run pack:check`.
- **Benchmarks:** `bench:sim` (JS vs WASM), `bench:session`, `bench:survivor`, browser bench. Saved artifacts in `bench/runtime/results/`.
- **Package shape:** `disruptor2d` exports/types/files present (`private:true`).
- **Not done:** no frozen public API/release, no Playables evidence, no full G1/G2/G3 gate closure.

## Gate/task snapshot

| Area | Status | Evidence / note |
|---|---|---|
| G0 toolchain | PASS (minimal) | `docs/engineering/g0-toolchain.md`, `docs/engineering/probes/g0-wasm/` |
| G0-YT | CONDITIONAL / NOT RUN | `docs/engineering/g0-yt.md`; no portal/Test Suite/device access |
| G0-AX | CONDITIONAL / IN PROGRESS | contracts + replay harness + tests exist; no clean-install consumer smoke / full schema CI |
| T02 contract | PROVISIONAL (slice) | `docs/engineering/t02-contract-freeze.md` (needs update for current API) |
| T03 core | IN PROGRESS (working) | grid broadphase, solids, layers/masks, deterministic fixtures; ABI still slice-level |
| T04 bindings | IN PROGRESS (working) | WASM adapter default; parity tests green; destroy/reset/inspect/query added |
| T05 demo | IN PROGRESS (working) | Swarm Protocol + canvas runtime; no Phaser dep |
| G1 correctness | NOT CLOSED | add edge-case fixtures (solids/layers/query/raycast/reset/stale handles), browser parity |
| G2 performance | PRELIMINARY | local sim benches recorded; no frozen workload/hardware gate report |
| G2-TTP | DRY-RUN ONLY | prereg only |
| G3 release | BLOCKED | needs G1/G2 evidence + maintainer decisions |

## Known decisions / blockers

- Maintainer confirmed: Disruptor2D name, MIT, TTP dry-run only, no YouTube access now.
- Direction (ADR-0001): agent-first PhaserJS replacement, replacement-first dual-track (compat API primary, standalone/headless secondary).
- No publishing/spend/portal actions without maintainer approval.

## Next actions

1. **Arcade Micro-Compat v0 (primary):** define compat matrix + implement `Game/Scene` shell, minimal GameObjects, arcade body/overlap/collider wrapper, keyboard/pointer input.
2. Add G1 browser-parity smoke + full contract fixture coverage (incl. grid/solids/layers/query/raycast).
3. Produce versioned G2 bench artifacts (Disruptor2D vs Phaser equivalent) with size/perf.
4. Keep YouTube Playables constraints in contracts; real SDK evidence when access exists.
