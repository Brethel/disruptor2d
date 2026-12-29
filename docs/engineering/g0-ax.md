# G0-AX / TTP01 Evidence (shared file)

This file is shared. **Do not overwrite AX01 content.** Each section is owned by its task.

## TTP01 — Token-to-Playable preregistration (DRAFT)

**Status:** DRAFT COMPLETE (preregistration artifacts authored). **NOT RUN.**
**Date:** 2026-12-29
**Owner role:** TTP01 preregistration agent (docs/bench only)

### Scope executed

- Drafted preregistered TTP protocol, plan schema, rubric, and acceptance record template.
- No live model calls. No inference spend. No benchmark runs. No fabricated results.

### Deliverables

- `bench/token-to-playable/README.md` — DRAFT index/status and dry-run usage.
- `bench/token-to-playable/protocol.md` — preregistered pilot protocol (arms, fairness, task, budgets, metering, reporting, decision rules).
- `bench/token-to-playable/plan.json` — machine-readable dry-run plan/config (`dryRunOnly: true`, `liveRunsAuthorized: false`).
- `bench/token-to-playable/rubric.md` — binary UI/playability/compliance rubric.
- `bench/token-to-playable/acceptance.template.json` — per-run record template (null/NOT_RUN result fields).

### Key preregistration decisions (draft defaults; maintainer confirmation required)

- Arms: A=`vanilla-ts`, B=`phaser4` (primary baseline), C=`phaser4-disruptor2d` (adapter-based, labeled).
- Pilot size: 3 independent fresh sessions/arm (9 runs), one pinned model/harness/config, randomized/interleaved order.
- Task: compact arcade "Skyfall Dodge" (draft name) — not identical to Disruptor2D starter demo; deterministic fixtures; same spec/rubric/hidden tests for all arms.
- Draft per-run budgets (not approved): 60 min wall-clock, 45 min agent-active, 120 model calls, 250 tool calls, 2,000,000 metered tokens, USD 10 est. spend/run; total pilot ceiling USD 120 est.; max 2 retries per same failure class. Missing/unapproved budget => NOT RUN.
- Primary metrics: total metered tokens (all attempts) / accepted builds; analogous cost; median accepted-build time plus success rate and cap-aware total time per accepted build.
- Decision rule: provisional TTP win requires token + time + quality gates; cost/intervention required when measurable; incomplete primary evidence => INCONCLUSIVE.

### Explicit gaps / NOT RUN

- Maintainer approval for inference spend/budget: NOT RECORDED.
- Spec frozen/hash published: NO (TBD).
- Hidden acceptance tests created/frozen/hashed: NO (TBD).
- Pinned model/harness/config/account tier: NO (TBD).
- Live pilot runs: NOT RUN.
- Results/aggregates: NOT RUN.
- G2-TTP status: NOT RUN / PREREGISTERED ONLY.

### Risks / notes

- Small pilot (n=3/arm) cannot establish statistical significance; protocol labels results as provisional/decision signal only.
- Hidden-test secrecy and identical feedback policy must be enforced at execution.
- If T07/release changes affect consumer package/docs/starter/behavior, original runs remain revision-specific; release-candidate evaluation must be repeated or marked INCONCLUSIVE.
- No TTP win claim may be made without recorded evidence meeting preregistered quality gates.

## AX01 — Agent-consumable contract feasibility (DRAFT)

**Status:** DRAFT COMPLETE (contract artifacts authored). **Executable probe NOT RUN (blocked by G0).**
**Date:** 2026-05-15
**Owner role:** orchestrator (manual fallback after stalled `hc` scout agents)

### Scope executed

- Drafted minimal stable JS/TS API contract, diagnostics model, capability manifest schema, diagnostic schema, and quickstart/contract outline.
- No production core/bindings implemented. No executable probe run (no toolchain/core).

### Deliverables

- `docs/engineering/g0-ax.md` — this section (AX01 evidence).
- `docs/agent/contracts/capabilities.schema.json` — DRAFT capability manifest schema.
- `docs/agent/contracts/diagnostic.schema.json` — DRAFT structured diagnostic schema (`D2D_*`).
- `docs/agent/consumer-contract.md` — DRAFT minimal API/units/diagnostics/quickstart/probe criteria.

### Draft contract (summary)

- Minimal API: `createWorld(config)`, `world.step(n)`, `world.addBody(def)`, `world.removeBody(id)`, `world.getPosition(id)`, `world.getEvents()`, `world.reset()`, `world.capabilities()`.
- Supported MVP intent: fixed-step 2D, bodies, AABB, collision/trigger events, deterministic replay for supported scope.
- Unsupported by default (must be explicit in capabilities): circles/joints/CCD/broad Phaser parity.
- Diagnostics: stable `D2D_*` codes (`D2D_BAD_CONFIG`, `D2D_UNSUPPORTED_FEATURE`, `D2D_CAPACITY_EXCEEDED`, `D2D_INVALID_HANDLE`, `D2D_WASM_LOAD_FAILED`) with `severity/message/action/details`.
- Same contract for WASM backend and JS fallback.

### G0-AX probe criteria (what must be proven)

1. Consumer agent can discover contract in small context (`docs/agent/QUICKSTART.md` + `consumer-contract.md` + schemas).
2. Capability/diagnostic JSON fixtures validate against schemas.
3. Narrow executable probe (post-T01/G1 stub): create world, add 2 bodies, step N times, read positions, observe one collision event.
4. Bad input returns structured `D2D_*` diagnostic (not throw-only opaque error).
5. Headless deterministic replay feasible (same seed/config => same positions/events).

### Evidence / gaps

- Schemas authored (draft): YES.
- Schema validation executed: NOT RUN (no fixture runner wired yet).
- Executable probe: **BLOCKED** by G0 (no Blood toolchain/WASM probe) and no core implementation.
- Headless/replay: NOT VERIFIED (design intent only).
- TTP preregistration/budget approval: prereg drafted; maintainer approved **dry-run only** (2026-05-15).

### G0-AX recommendation

**CONDITIONAL / DRAFT-READY, NOT PASSED.**

- Contract artifacts exist and are small/discoverable.
- Gate cannot PASS until executable probe runs against a real or mock-backed implementation that honors the frozen contract, and schemas/fixtures are validated.
- Next: freeze contract at T02 (after G0 decision), then run AX01 probe against mock ABI / headless harness.
