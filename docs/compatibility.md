# Compatibility (draft)

## Supported now (slice)
- 2D AABB bodies (dynamic/static), fixed-step.
- Overlap callbacks, minimal solid separation, layer/mask filtering.
- queryPoint/queryAABB/raycast, reset/inspectBody/destroy.
- Deterministic same-build replay fixtures.

## Not supported / not guaranteed
- Full Phaser API compatibility (goal, not delivered).
- Rotation, manifold/impulse physics, circles/polygons, joints, CCD.
- Cross-platform bit-exact determinism.
- YouTube Playables certification/approval.
