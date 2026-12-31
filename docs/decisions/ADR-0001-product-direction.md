# ADR-0001: Product direction — agent-first PhaserJS replacement

Date: 2026-12-31
Status: Accepted (maintainer confirmed)

## Context

Disruptor2D started as a Blood/WASM physics acceleration spike. During execution we built a standalone Canvas/DOM demo and removed the Phaser runtime dependency. That proved the sim core but drifted from the stated objective.

## Decision

**Disruptor2D is an agent-first PhaserJS replacement (ambitious, full-feature target over time), with better performance/binary size and first-class YouTube Playables support.**

Execution model: **replacement-first dual-track**.
- **Primary:** Disruptor2D compat API (Phaser-shaped subset, growing toward full replacement).
- **Secondary/internal:** standalone/headless mode for deterministic tests, benchmarks, and Playables-safe runtime.

## Prioritization (value × effort)

1. Core game loop + scene lifecycle shell (S, very high)
2. Arcade-style AABB physics subset (S/M, very high) — mostly built
3. GameObject essentials (M, very high)
4. Input keyboard+pointer/touch (S, high)
5. Asset/loading subset (M, high)
6. Camera basics (S/M, high)
7. Text/HUD/UI primitives (S, high)
8. Time/tween/timer utilities (S, med/high)
9. Sound minimal (S/M, med)
10. Animation spritesheet/frame (M, med/high)
11. Tilemap basic rendering/collision (M/L, high)
12. Particles simple (M, med)
13. Math/random/geom helpers (S, med)
14. Events/signals compat layer (S/M, med)
15. Physics expansion (circles/sensors/raycast polish) (M, high)
16. Scene management extras (M, med)
17. Data/persistence abstraction incl. Playables saveData (S, med)
18. Plugin/extension surface (M, med)
19. Advanced render FX/shaders (L, low/med now)
20. Skeletal/3D/WebGL-heavy features (XL, low now)
21. Full editor/tooling ecosystem parity (XL, long-term)

## Immediate next slice

**Arcade Micro-Compat v0:** `Game/Scene` shell, minimal GameObjects, arcade body/overlap/collider subset, keyboard+pointer input, text/HUD, fixed-step + headless mode.

## Consequences

- Update docs to say “PhaserJS replacement” (not standalone-only demo).
- Keep benchmarks comparing against Phaser where fair.
- Keep Playables constraints first-class; real SDK evidence remains deferred.