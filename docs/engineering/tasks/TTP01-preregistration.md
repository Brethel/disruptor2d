# TTP01 — Token-to-Playable preregistration (draft)

Owner: TTP evaluator agent
Goal: draft the preregistered TTP protocol/schema/plan (no live model runs).

## Constraints
- No live model calls. Dry-run only. No paid inference without explicit maintainer approval.
- Do not fabricate results. Do not leak hidden acceptance tests into agent-facing prompts (but preregister them in controlled location per plan).
- Preregister before any run; version everything.

## Deliverables (write to these files only)
- `docs/engineering/ttp01-preregistration.md` (main protocol/evidence)
- `bench/token-to-playable/plan.template.json` (DRAFT schema/plan template)
- `bench/token-to-playable/tasks/README.md` (DRAFT task-pack index rules)

Do NOT edit `docs/status.md`.

## Required content
1. Preregistered protocol: models/runners, budgets, caps, stop rules, contamination controls, run schema (per AGENTS §7.2).
2. Define minimal task set T1-T3 specs (as preregistered task definitions) + scoring rubric references.
3. Define acceptance-test handling (held-out from agent under test; stored/versioned; how).
4. Define the two-axis decision matrix inputs and report format.
5. Explicit "NOT RUN" / approval-needed checklist (maintainer must approve inference spend, provider/model caps).
6. Recommendation: ready-for-review draft / blockers.

Factual, DRAFT-marked. No live runs.