# AX01 — Agent-consumable contract scout (G0-AX)

Owner: AX engineer agent
Goal: draft the minimal agent-consumable contract/package shape and G0-AX feasibility evidence (no production core).

## Constraints
- Minimize consumer-agent context by design, not by hiding caveats/tests.
- Do not invent APIs as implemented; mark drafts as DRAFT.
- No production core implementation.

## Deliverables (write to these files only)
- `docs/engineering/g0-ax.md` (evidence/recommendation)
- `docs/agent/contracts/capabilities.schema.json` (DRAFT schema)
- `docs/agent/contracts/diagnostic.schema.json` (DRAFT schema)
- `docs/agent/consumer-contract.md` (DRAFT compact contract)

Do NOT edit `docs/status.md` or existing stub API/QUICKSTART except if necessary (prefer new files).

## Required evidence
1. Draft minimal typed JS/TS API surface (createWorld/step/addBody/read positions/events/reset) with units/defaults/unsupported cases — as DRAFT spec.
2. Draft structured diagnostic/error model (stable `D2D_*` codes, fields, next-step).
3. Draft versioned capability manifest + diagnostic JSON schema fixtures.
4. Draft compact consumer entry point (AGENTS.md template / quickstart outline) that fits small context.
5. Define G0-AX probe criteria and what can/cannot be executed now (before T01/G1).
6. G0-AX recommendation: PASS / FAIL / CONDITIONAL.

Be explicit about what is draft vs verified.