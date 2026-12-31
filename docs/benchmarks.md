# Benchmarks

## Current (preliminary, local)

`npm run bench:sim` — JS baseline vs Blood/WASM, same workload, identical checksum/overlaps (grid broadphase).

| Bodies | Steps | JS median | Blood/WASM median | Ratio |
|---:|---:|---:|---:|---:|
| 120 | 3000 | 0.02458 ms/step | 0.00279 ms/step | 8.81x |
| 1,200 | 500 | 0.8830 ms/step | 0.2045 ms/step | 4.32x |

Artifacts: `bench/runtime/results/` (JSON with metadata). Scripts: `bench:sim`, `bench:session`, `bench:survivor`, `bench:browser`.

Caveats: one machine/run, sim-only, AABB grid broadphase, not a production claim.

## G2 target (still to do properly)

- Freeze workload/hardware/commit.
- Compare against Phaser-supported equivalent behavior (replacement goal) and optimized JS baseline.
- Report median/p95/min/max, checksum correctness, memory, bundle/wasm size.
- Separate sim time from render/frame time.

## TTP

Dry-run only (`bench/token-to-playable/`). No live model runs.