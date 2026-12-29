# Compatibility contract

Canonical compatibility reference. **No compatibility contract is frozen yet** (pre-T02).

## Status

- T02 defines the minimal ABI/platform/backend/consumer contracts, device/workload contract, and compatibility fixtures.
- G1 requires all declared MVP compatibility fixtures to pass.

## MVP scope (target)

Supported (must be explicit and tested when implemented):
- Fixed-step 2D simulation
- Body creation/destruction/handles
- AABB / overlap checks and simple resolution
- Events/queries needed by the demo
- Deterministic seeded replay for supported scope

Unsupported (must be listed, not hidden):
- Broad Phaser physics parity
- Complex joints/constraints/CCD beyond declared scope
- Any browser/platform capability not evidenced

## Fixtures

TBD at T02. Fixtures will live alongside core/bindings tests and be referenced here.