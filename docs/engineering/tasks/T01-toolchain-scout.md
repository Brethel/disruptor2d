# T01 — Toolchain scout (G0)

Owner: toolchain scout agent
Goal: produce G0 evidence (pass/fail/conditional) without starting production core.

## Constraints (from docs/AGENTS.md)
- Do not invent compiler flags, language syntax, API signatures, benchmark results or passing tests.
- Pin/verify Blood compiler revision, supported targets/APIs, and licenses before implementation.
- If gate fails, document evidence and stop downstream dependent work.
- No destructive operations. No external account changes. No credentials.

## Deliverables (write to these files only)
- `docs/engineering/g0-toolchain.md` — main evidence report.
- Optionally small probe files under `docs/engineering/probes/` (clearly labeled).

Do NOT edit `docs/status.md` (orchestrator will consolidate).

## Required evidence
1. **Compiler provenance**: locate the actual Blood compiler repository, license, pinned revision/tag/commit, supported targets (esp. WASM), supported export/ABI/memory model. Record URLs and what was verified vs assumed.
2. **Toolchain install/availability**: check what is installed locally (`blood`, `cargo`, `rustc`, `wasm-*`, `node`, `npm`, `python3`, etc.). Record exact versions.
3. **WASM feasibility probe**: if toolchain is available, build the smallest possible WASM module and run it in Node (and browser harness if feasible). Record exact commands, outputs, export/memory behavior. If not available, record blocker precisely.
4. **Numeric/memory/ABI notes**: document observed/declared numeric types, linear memory layout model, export conventions, JS-callable entry points.
5. **G0 recommendation**: PASS / FAIL / CONDITIONAL with explicit blockers and next action.

## Format
Use clear headings, command blocks, and an evidence table. Mark anything unverified as UNVERIFIED. Keep it factual.