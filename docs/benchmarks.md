# Benchmarks

Canonical benchmark reference. **No benchmark results yet** (pre-G2).

## Runtime benchmark (G2)

Primary proposed continuation target (predeclared representative workload, supported equivalent behavior):
- >= 2x faster median simulation time than Phaser's supported equivalent.
- Optimized JS baseline must also be reported (not hidden).
- A win over Phaser does **not** establish a win over optimized JS.

Required reporting:
- workload definition (fixtures, body counts, seed, warmup, iterations)
- median / p95 / min-max / stddev
- JS baseline, Phaser path, Disruptor2D path
- hardware/OS/browser/runtime versions, commit hash, raw data
- correctness check (same workload passes) and memory notes

Raw results: `bench/runtime/` (to be created by T05/T07).

## Token-to-Playable (G2-TTP)

See `docs/AGENTS.md` §7.2 for the full preregistered protocol. No TTP runs executed.
- Dry-run command (planned): `npm run bench:ttp -- --plan=bench/token-to-playable/plan.json --dry-run`
- Live runs require explicit maintainer authorization and a separate execution flag.
- No live model calls in ordinary CI.

Raw results: `bench/token-to-playable/`.