# Disruptor2D consumer contract (DRAFT)

Status: **DRAFT / UNVERIFIED (AX01).** No production implementation exists. This defines the intended minimal stable JS/TS surface to freeze at T02/G1.

## Design goals

- Small, discoverable, agent-consumable API (few calls to make something playable).
- Stable JS/TS API; WASM internals may change behind it.
- Explicit units/defaults/limits/capabilities. Unsupported behavior is a structured diagnostic, not a silent no-op.
- Same contract for WASM backend and JS fallback.

## Minimal API (draft)

```ts
// DRAFT — names/signatures may change at T02 freeze.
type Backend = "wasm" | "js-fallback";

interface WorldConfig {
  dt: number;              // fixed step seconds, e.g. 1/60
  gravityX?: number;       // default 0 (world units/s^2)
  gravityY?: number;       // default 0
  maxBodies: number;
}

interface BodyDef {
  x: number; y: number;   // world units
  vx?: number; vy?: number;
  width: number; height: number; // AABB half? TBD at T02 (must be explicit)
  type: "dynamic" | "static";
}

interface World {
  step(n?: number): StepResult;          // default 1 fixed step
  addBody(def: BodyDef): BodyHandle;     // or D2D_* diagnostic
  removeBody(id: BodyHandle): void;
  getPosition(id: BodyHandle): { x: number; y: number };
  getEvents(): readonly SimEvent[];      // collisions/triggers; drained/queried per contract
  reset(config?: Partial<WorldConfig>): void;
  capabilities(): CapabilityManifest;
}

function createWorld(config: WorldConfig): Promise<World> | World; // TBD (async if WASM load)
```

## Units / defaults (TBD at T02)

- Coordinates: world units (mapping to pixels defined by adapter; document explicitly).
- Time: fixed `dt` seconds per step.
- Shapes (MVP): AABB only. Circles/joints/CCD unsupported unless declared in capabilities.

## Diagnostics (D2D_*)

Errors/unsupported cases return/throw structured diagnostics (see `contracts/diagnostic.schema.json`):

- `D2D_BAD_CONFIG` — invalid config/units/range; action: show valid range.
- `D2D_UNSUPPORTED_FEATURE` — feature not in capabilities; action: check `capabilities()`.
- `D2D_CAPACITY_EXCEEDED` — maxBodies/maxEvents exceeded; action: reduce count or raise declared limit.
- `D2D_INVALID_HANDLE` — unknown/destroyed body id.
- `D2D_WASM_LOAD_FAILED` — backend unavailable; action: check asset path/CSP/backend support.

## Capability manifest

Machine-readable `capabilities()` result validated by `contracts/capabilities.schema.json`. Agents must check capabilities before using optional features.

## G0-AX probe criteria (feasibility)

PASS/CONDITIONAL when:
- A consumer agent can discover entry point (`docs/agent/QUICKSTART.md`) and contract in small context.
- Schemas validate sample capability/diagnostic fixtures.
- A narrow executable probe (post-T01) can: create world, add 2 bodies, step, read positions, observe one collision event, and get a structured diagnostic on bad input.
- Headless deterministic replay path is feasible (same seed/config => same positions/events).

Current status: schemas/contract drafted; executable probe BLOCKED on G0 toolchain/core.

## Quickstart outline (consumer)

1. Install pinned package.
2. `createWorld({ dt: 1/60, gravityY: 0, maxBodies: 256 })`.
3. `addBody(...)` for player/enemy.
4. Game loop: accumulate dt, call `step()` fixed times, `getPosition()` for render sync.
5. Read `getEvents()` for collisions.
6. On error, read `code`/`action` from diagnostic.