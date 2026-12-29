# Phaser 4 integration scout (parallel to T01)

Owner: integration scout agent
Goal: inspect Phaser 4 integration options for a thin adapter; no unverified API commitment.

## Constraints
- Do not invent Phaser APIs. Verify against actual Phaser 4 source/docs.
- Do not start production core implementation.
- No external account changes.

## Deliverables (write to this file only)
- `docs/engineering/phaser-integration-scout.md`

Do NOT edit `docs/status.md`.

## Required evidence
1. Identify actual Phaser 4 repo/package/version/licensing relevant to arcade physics integration.
2. Inspect how arcade physics bodies/world/step are composed in Phaser 4 (relevant APIs, extension points, what a "thin adapter" can realistically hook into).
3. Propose 1-2 minimal adapter shapes (interface-level only), with risks/unknowns.
4. List what must be confirmed at T02 (frozen API surface).
5. Recommendation: safest minimal integration path for MVP.

Be factual; cite files/URLs/versions inspected. Mark assumptions as UNVERIFIED.