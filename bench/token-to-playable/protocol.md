# TTP Pilot Protocol (DRAFT / PREREGISTERED)

**Status:** DRAFT — preregistration only. NOT RUN.
**Date drafted:** 2026-12-29 (draft; execution date TBD).
**Owner:** TTP01 preregistration.
**Related gates:** G2-TTP (AGENTS.md §6/§7.2), decision matrix §9.1.

## 1. Research question

Given the same bounded game specification and acceptance suite, how much agent effort is needed to produce a playable, valid game?

This evaluates the whole development experience (prompt → install → implementation → debug → validation → accepted playable). It is not a language/runtime microbenchmark.

## 2. Hypotheses (predeclared, non-binding targets)

Proposed G2-TTP continuation thresholds for Arm C (Phaser 4 + Disruptor2D adapter package) vs Arm B (idiomatic Phaser 4), conditional on quality gates:

- `H-token`: >=30% lower total metered input+output tokens, including failed attempts/retries and all relevant agent/tool context.
- `H-cost`: >=30% lower actual inference cost (when reported by provider or reconciled to pinned pricing/cache categories). Required for a provisional TTP win only when measurable.
- `H-time`: >=30% lower elapsed time to an accepted playable.
- `H-intervention`: >=50% fewer human interventions where baseline has enough events to measure; if baseline is zero require zero (percent reduction N/A).
- `H-quality`: equal or better acceptance success rate and compliance on declared applicable automated deployment checks; mandatory correctness/safety checks cannot be traded for savings.

Decision rule (predeclared): provisional TTP win requires H-token, H-time, and H-quality. H-cost required if measurable. H-intervention required if measurable per protocol. If primary success, cost, or intervention evidence is incomplete => INCONCLUSIVE (not a definitive win). No statistical significance claim from the small pilot.

## 3. Arms

| Arm | ID | Description | Labeling |
|---|---|---|---|
| A | `vanilla-ts` | Vanilla TypeScript + standards-based browser APIs; no game framework. | Baseline (vanilla). |
| B | `phaser4` | Pinned Phaser 4 with ordinary documented APIs. | Primary baseline. |
| C | `phaser4-disruptor2d` | Same pinned Phaser 4 plus pinned Disruptor2D consumer package and docs. | **Adapter-based** (must be labeled in all reports). |

### 3.1 Fairness controls

- Same bounded spec, same visible rubric, same hidden acceptance tests, same evaluator.
- Equivalent mechanics/presentation quality/input methods/build-deployment requirements/assets/permitted libraries (except differentiating framework).
- Common empty project or equally minimal build scaffold; document differences, install steps, cold-start overhead.
- No arm receives a finished implementation of evaluated mechanics.
- Separate matched-scaffold sensitivity run MAY be performed later (labeled, not pooled into primary pilot).
- All arms may access normal version-matched documentation via the same retrieval mechanism/tool budgets. Do not force Phaser to read a monolithic source tree.
- Record dependency versions and relevant preinstalled assets/tools. No arm changes after observing results.
- Disruptor2D package revision frozen after G1 and before C runs. If T07 correctness fixes/release changes affect consumer interfaces/docs/starter/behavior: retain original run results as revision-specific and repeat affected evaluation on release candidate within approved budget, or mark release-candidate TTP INCONCLUSIVE. Record runtime benchmark revision separately.

## 4. Task specification (pilot)

**Game:** compact arcade spec, not identical to the Disruptor2D starter demo.

**Working title:** `Skyfall Dodge` (placeholder; final spec text frozen before runs).

**Core mechanics (all arms):**
- Player moves left/right (and/or accelerates within bounds) to avoid falling hazards.
- Hazards spawn on a deterministic schedule driven by a seeded PRNG / fixture input.
- Collision between player and hazard ends run (or decrements lives if lives variant chosen; pick one at freeze).
- Score increases over time/survived hazards (deterministic formula in spec).
- Touch and mouse/keyboard input supported.
- Pause/resume.
- Restart after game over.
- Optional persistent progress (best score) behind a versioned save interface; if included, required for all arms and covered by acceptance tests.
- Visible loading/ready state; no blocking runtime errors.

**Determinism / fixtures:** deterministic gameplay fixture inputs (spawn schedule/seed) provided. Hidden acceptance tests may replay fixture inputs.

**Platform/deployment checks (when evaluating YouTube target):** explicit YouTube SDK lifecycle/packaging requirements included for all arms; use local SDK conformance mocks/analyzer consistently. Actual YouTube certification is not an agent task.

**Out of scope:** multiplayer, backend services, account systems, analytics, real ad SDK integration, non-declared mechanics, visual polish beyond rubric minimum.

## 5. Acceptance and evaluation

### 5.1 Freeze and secrecy

- Independent evaluator locks visible spec/rubric, allowed assets, and hidden black-box acceptance tests before candidate development.
- Publish hashes of locked spec/rubric/hidden tests before runs; reveal hidden tests after freeze.
- Held-out assertions remain secret during runs.
- All arms receive the same actionable test feedback policy (predeclared).

### 5.2 Acceptance criteria (pass/fail)

A run is accepted only when:
- Functional playable build is produced.
- Declared mechanics and input/game-state behavior pass.
- No blocking runtime errors in declared test flow.
- Same applicable bundle/deployment checks pass for the target.
- UI/playability meets shared binary rubric minimum (section 6 / `rubric.md`).

Acceptance is determined by evaluator-runnable checks, not agent claims. No particular architecture/internals required.

### 5.3 Failure handling

- Failures/timeouts/budget exhaustion remain in denominator.
- Stop conditions: accepted artifact, exhausted budget, or fatal blocker.
- No agent rewrites task or acceptance scripts.

## 6. UI/playability rubric

See `rubric.md`. Binary checklist scored by independent evaluator. No TTP win if C has lower quality by rubric.

## 7. Run plan

### 7.1 Design

- Pilot minimum: 3 independent fresh sessions per arm = 9 runs.
- One pinned model/harness/configuration for the pilot.
- Randomized/interleaved arm order.
- Reproducible seeds if model/harness permit (recorded).

### 7.2 Environment controls

- Isolated worktrees/containers per run.
- Empty conversation/context at start.
- Equivalent hardware/network class (recorded).
- Identical tool permissions/model settings.
- Documented cold/warm cache policy; record account/pricing tier and caching behavior.
- No shared agent memory/Bubo or previous attempts across arms (unless separately labeled sensitivity study).

### 7.3 Human intervention policy

- Humans may answer only the same predeclared clarification policy.
- Log every discretionary intervention (timestamp, arm, run, reason, text/action).
- Human-driven retries count in attempts/denominator.

## 8. Budgets (predeclared; require maintainer approval before live run)

Budgets are equal per arm/run. Values below are **draft defaults** to be confirmed by maintainer; do not treat as approved spend.

| Budget | Draft default | Notes |
|---|---:|---|
| Max wall-clock per run | 60 min | Includes build/test/tool latency. |
| Max agent-active time per run | 45 min | If measurable. |
| Max model calls per run | 120 | All model/subagent calls. |
| Max tool calls per run | 250 | Record actual. |
| Max retries after same failure class | 2 | Then record evidence and escalate/change approach. |
| Max total metered tokens per run | 2,000,000 | Hard cap; stop on cap. |
| Max inference spend per run | USD 10.00 (est.) | Maintainer approval required. |
| Max total pilot spend | USD 120.00 (est.) | Hard ceiling; no external spending without approval. |
| Max human interventions per run | 2 | Clarifications under policy; otherwise counted as failure pressure. |

If budget is missing/unapproved: mark NOT RUN. No live model calls.

## 9. Metering and run record

Collect per run (schema in `plan.json` / run record):

- Provider/harness-reported billable input tokens (cached vs uncached separated).
- Output tokens (reasoning tokens separated if exposed; do not double-count).
- Cache write/read tokens.
- Subagent/model calls, retries, tool/context messages actually sent.
- Tool counts, files/bytes retrieved, persistent context size.
- Provider-reported cost; or calculated from versioned per-category listed tariff (label estimated). No invented totals.
- Wall clock, active agent time (if available), time to first runnable build, time to accepted playable.
- Pass/fail, acceptance outcome, failure cause.
- Human interventions (count + log).
- Source/package hashes, dependency versions, model/harness/config IDs.
- Compliance results, bundle size, attempts, artifact paths.
- Redaction note: sensitive prompt content redacted before publication; retain enough non-sensitive reproducible evidence.

**Counting rule:** every attempt from initial prompt/install through accepted tests counts. Include human-driven retries, context compaction calls, implementation, debugging, validation. Tool-output tokens count when fed to a model, not independently again.

**Exclusions (disclose separately):** upstream engine development cost, ordinary human salary. Estimate separately any engine development/maintenance effort, prebuilt scaffolding, amortization assumptions.

## 10. Aggregation and reporting

Report per arm:
- Success count / total runs.
- All attempted tokens/cost/time (all runs, including failures).
- Median and range across attempts.
- Median metrics for accepted runs (clearly labeled conditional on acceptance).
- Effective expenditure per success = total all-run tokens/cost / accepted builds. Zero successes => undefined/infinite (not zero).

Time handling:
- Time-to-acceptance failures are right-censored at cap or labeled early terminal failure.
- Never treat faster failures as speed wins.

Primary metrics (predeclared):
- Primary token metric: `total metered tokens across all attempts / accepted builds`.
- Primary cost metric: analogous (if measurable).
- Primary time metric: median accepted-build time, alongside success rates and cap-aware total time per accepted build.

Quality/safety:
- No TTP win if C has lower acceptance success rate, worse applicable compliance, or lower quality by rubric.
- Mandatory correctness/safety checks cannot be traded for savings.

Comparability:
- If no baseline success, do not calculate percentage improvements; report observed success disparity and INCONCLUSIVE numeric targets.
- Use paired task/model strata or report separately; do not pool incompatible runs.
- Report both ratios vs Phaser (B) and vanilla (A); do not cherry-pick.
- Publish per-run data, comparisons, variability, missing metrics, failure causes.

## 11. Integrity / anti-gaming

- No agent rewrites task or acceptance scripts.
- No arm changes after observing results.
- No shared memory across arms.
- Hidden tests hashed before runs.
- Review all unsuccessful attempts, raw usage, and artifact validations.
- Raw logs/artifacts retained (redacted as needed).

## 12. Scope control and stop rules

- Execute the nine-run pilot only within approved time and spend.
- If blocked: deliver harness, preregistration, and partial results as preliminary/NOT RUN/INCONCLUSIVE.
- More samples/genres/models/real-player studies/longitudinal maintenance require subsequent approval.
- Do not defer G1 runtime correctness or omit certification checks to manufacture a lower TTP number.

## 13. Required outputs (when run)

- `plan.json` (frozen copy used for run) + hash.
- Per-run JSON records matching `acceptance.template.json` / run schema.
- Raw provider usage exports (redacted).
- Acceptance test logs and evaluator rubric scores.
- Aggregate report with decision: WIN / LOSE / INCONCLUSIVE / NOT RUN (per §9.1 matrix).

## 14. Current status

- Preregistration: DRAFTED.
- Spec hash: PENDING (spec not frozen).
- Hidden acceptance tests: NOT CREATED / NOT FROZEN.
- Maintainer approval for inference spend: NOT RECORDED.
- Runs executed: NONE (NOT RUN).
