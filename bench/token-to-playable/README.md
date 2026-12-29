# Token-to-Playable (TTP) benchmark (DRAFT)

**Status: DRAFT / PREREGISTERED PLAN ONLY — NOT RUN.**
No live model runs were executed. No results, token totals, costs, timings, or success rates are reported or inferred. This directory contains preregistration artifacts for the G2-TTP pilot described in `docs/AGENTS.md` §7.2.

## Purpose

Measure agent effort (tokens, cost, time, interventions) required to produce a playable, valid game from the same bounded specification across comparison arms. This is a development-experience evaluation, not a language microbenchmark and not a certification claim.

## Arms (preregistered)

| Arm | Label | Description |
|---|---|---|
| A | `vanilla-ts` | Vanilla TypeScript + standards-based browser APIs (no game framework). |
| B | `phaser4` | Pinned Phaser 4 using ordinary documented APIs. |
| C | `phaser4-disruptor2d` | Same pinned Phaser 4 plus pinned Disruptor2D consumer package and documentation. **Adapter-based arm; label as adapter-based in every report.** |

Comparisons are reported separately: C vs B (primary) and C vs A (separate). No cherry-picked ratio.

## Fairness / constraints (summary)

- Equivalent mechanics, presentation quality, input methods, build/deployment requirements, assets, and permitted libraries (except the differentiating framework).
- Common minimal scaffold or equally minimal scaffold; differences/install/cold-start overhead documented.
- No arm receives a finished implementation of the evaluated mechanics.
- All arms may access normal version-matched documentation via the same retrieval mechanism/tool budgets.
- Dependency versions and relevant preinstalled assets/tools recorded; arms not changed after observing results.
- No agent rewrites the task or acceptance scripts. No shared agent memory/Bubo or previous attempts across arms.
- Disruptor2D package revision frozen after G1 and before C runs.

## Pilot scope (preregistered target)

- Minimum: 3 independent fresh sessions per arm (9 runs), one pinned model/harness/configuration.
- Randomized/interleaved arm order; reproducible seeds where model/harness permit.
- Compact arcade spec not identical to the Disruptor2D starter demo (see `protocol.md`).
- Hidden acceptance tests locked before candidate development; hashes published and tests revealed after freeze.
- Execute only within maintainer-approved time and spend. If blocked: deliver harness/preregistration/partial results as NOT RUN/INCONCLUSIVE.

## Artifacts

- `protocol.md` — preregistered protocol (task, arms, budgets, metering, stopping, reporting).
- `plan.json` — machine-readable dry-run plan/config (no live run settings enabled).
- `rubric.md` — binary/structured UI-playability and compliance rubric.
- `acceptance.template.json` — acceptance/test-record schema template (no secret held-out assertions).

## How to use (dry-run only)

```sh
npm run bench:ttp -- --plan=bench/token-to-playable/plan.json --dry-run
```

Dry-run validates plan structure, locked spec/test hash fields, and budget fields. It MUST NOT make model calls or spend inference budget.

Any live run requires explicit maintainer authorization and a separate execution flag. Default/ordinary CI must not make live model calls.

## Evidence / status

- Preregistration drafted: YES (this directory).
- Maintainer budget/spend approval: NOT RECORDED.
- Live runs: NOT RUN.
- Results: NOT RUN (no data).

See `docs/engineering/g0-ax.md` (TTP01 section) for task evidence.
