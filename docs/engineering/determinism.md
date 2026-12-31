# Determinism contract (draft)

## Guarantee (current)

- **Same build + same inputs + same step sequence => same result** for the supported AABB sim.
- Verified by replay fixtures (`packages/wasm/fixtures/*.json`) and parity tests (JS vs Blood/WASM, identical checksum/overlaps/positions).

## Not guaranteed

- Cross-platform bit-exact determinism (different JS engines, CPUs, compiler builds).
- Determinism after API/ABI/algorithm changes (versioned fixtures must be updated).
- Outcomes when overlap buffer overflows (`D2D_CAPACITY_EXCEEDED`).

## Canonical replay input

```json
{
  "version": 1,
  "config": { "fixedDt": 0.016666666666666666, "capacity": 16 },
  "bodies": [/* BodyDef in creation order */],
  "commands": [
    { "setVelocity": [1, 60, 0], "step": 10 }
  ],
  "expected": { "steps": 10, "overlaps": 1, "checksum": 11, "positions": [] }
}
```

Rules:
- Bodies created in order; handles are creation-order IDs in replay results.
- Commands execute in order. `step` is fixed-step count.
- `expected` is the golden outcome (checksum + overlaps + positions).

## Result

`runReplay()` returns `{ version, steps, bodies, checksum, overlaps, positions, events }`.
`assertReplay()` compares expected fields.

## Event ordering

- Overlaps emitted during `step()`, after integration + solid resolution.
- Pair order: normalized `(minHandle, maxHandle)` per emitted pair.
- Broadphase may affect discovery order internally, but emitted pair should be normalized; golden fixtures should assert checksum/overlaps/positions first. Event-sequence golden tests may be added once ordering is fully specified.
