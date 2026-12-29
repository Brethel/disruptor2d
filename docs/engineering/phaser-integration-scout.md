# Phaser 4 integration scout

Date: 2026-05-15
Owner: orchestrator (manual fallback after stalled `hc` scout agents)
Status: **DRAFT / evidence-limited** (no production core, no adapter implementation)

## Scope

Inspect Phaser 4 integration options for a thin adapter around the planned Disruptor2D stable JS API (per `docs/AGENTS.md` §§1-3, T02/T05). No unverified Phaser API commitment.

## 1) Phaser 4 provenance (verified)

| Field | Evidence | Status |
|---|---|---|
| Canonical repo | https://github.com/phaserjs/phaser (`phaserjs/phaser`) | VERIFIED |
| License | MIT (GitHub + npm) | VERIFIED |
| Package | `phaser` on npm (`https://www.npmjs.com/package/phaser`) | VERIFIED |
| Latest observed version (npm/release) | `4.3.0` (npm published 2026-12-10T16:12:15.656Z; GitHub release `v4.3.0`, 2026-12-10) | VERIFIED |
| Homepage/docs | https://phaser.io/phaser4 ; API docs https://phaser.io/oss/docs/api-documentation/api-documentation | VERIFIED |
| Default branch | `master` (GitHub) | VERIFIED |

Notes: Phaser 4.3.0 release notes mention Matter Physics breaking changes/resting thresholds; this confirms Phaser 4 is active but also that physics internals change across minor releases. Pinning the exact Phaser version for benchmarks/demos is required.

## 2) Arcade physics surface (partially verified)

Verified from Phaser 4.3.0 API docs (class `Phaser.Physics.Arcade.ArcadePhysics`, https://phaser.io/oss/docs/api-documentation/class/physics-arcade-arcadephysics):

- `ArcadePhysics` exposes a `world` property and methods for `overlap` / `collide` / `overlapRect` / `overlapCirc` style queries (API page shows these method families; exact signatures not fully transcribed here).
- Related classes exist: `Phaser.Physics.Arcade.World`, `Phaser.Physics.Arcade.Body`, `Phaser.Physics.Arcade.StaticBody`, `Phaser.Physics.Arcade.Image/Sprite/Group/Factory`.
- Source locations (per API docs): `src/physics/arcade/ArcadePhysics.js`, `src/physics/arcade/World.js`, `src/physics/arcade/Body.js` (UNVERIFIED by source read in this scout; only API-doc referenced paths).

**Not verified in this scout:** exact constructor/config shape for v4.3.0 arcade plugin, exact step/integration hooks, whether a custom physics world/body can be swapped in cleanly, and the minimal API needed for the Disruptor2D demo.

## 3) Integration options (proposal, not committed)

### Option A (recommended for MVP): Disruptor2D owns simulation; Phaser owns rendering/input

- Use Disruptor2D stable JS API as the source of truth for body transforms/events.
- Use Phaser 4 for scene lifecycle, rendering (Sprites/Images/Graphics), input, camera, audio.
- A thin adapter syncs Disruptor2D body positions/angles to Phaser GameObjects each frame (or fixed-step accumulator in game loop).
- Phaser Arcade Physics is **not** used for the simulated bodies in the Disruptor2D path; Phaser Arcade may be used only in the separate baseline/demo comparison path.

Pros: smallest coupling to Phaser physics internals; matches AGENTS rule ("Do not fork Phaser 4 inside this repo; integrate through a thin adapter").
Risks: manual sync code; must avoid per-frame allocations; needs clear ownership of transform units.

### Option B (higher risk): Replace/bridge Arcade body integration

- Attempt to drive Phaser Arcade Bodies using Disruptor2D results, or plug Disruptor2D as a physics backend.

Pros: closer "drop-in" story.
Risks: likely depends on unstable/internal Phaser 4 Arcade internals; version-sensitive; may violate "thin adapter" and T02 freeze goals. **Not recommended for MVP without source-level verification.**

## 4) T02 confirmations required (before implementation)

1. Pin exact Phaser version (recommend `phaser@4.3.0` unless a newer stable is deliberately chosen and recorded).
2. Confirm v4.3.0 Arcade API signatures actually used by baseline (`this.physics.add.*`, collider/overlap callbacks, body properties).
3. Decide coordinate/unit mapping (pixels, meters, dt units) and expose in stable Disruptor2D API.
4. Define adapter surface: `createWorldAdapter()`, `syncBody()`, `step()`, event subscription — no Phaser internals leaked.
5. Confirm baseline comparison uses Phaser Arcade supported equivalent behavior (or explicit limitation note).
6. Confirm bundle/import style for Phaser 4 (ESM/npm) and YouTube Playables build constraints.

## 5) Recommendation

- **MVP path:** Option A. Keep Disruptor2D as simulation engine + stable JS API; Phaser is renderer/input shell.
- **Do not** attempt deep Phaser Arcade internal replacement before T02 confirms hooks on pinned Phaser 4.3.0 source.
- **G0 dependency:** real adapter work still blocked by G0 (Blood/WASM toolchain viability) and T02 interface freeze.

## Sources

- https://github.com/phaserjs/phaser
- https://github.com/phaserjs/phaser/releases/tag/v4.3.0
- https://www.npmjs.com/package/phaser
- https://phaser.io/phaser4
- https://phaser.io/oss/docs/api-documentation/class/physics-arcade-arcadephysics
- https://phaser.io/oss/docs/api-documentation/class/physics-arcade-world
- https://phaser.io/oss/docs/api-documentation/class/physics-arcade-body
