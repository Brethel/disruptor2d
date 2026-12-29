# G0 — Toolchain viability (T01 scout)

Date: 2026-05-15
Owner: orchestrator (manual fallback after stalled `hc` scout agents)
Status: **PASS (minimal probe)** — Blood/WASM path viable for continued spike. Not a stability/certification claim.

## Scope / constraints

- Evidence-only. No production core implementation started.
- No compiler flags/syntax/API/benchmark results invented.
- Maintainer guidance (recorded in `docs/status.md`): "scout decides; prefer the latest most stable available Blood compiler/toolchain, then propose an exact pinned revision/tag/commit for G0 evidence."

## 1) Local toolchain availability (verified)

```text
# Install (pinned)
$ curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26 --repo anomalyco/blood
Installed blood 0.0.26 to /Users/brethel/.blood/toolchains/v0.0.26

$ export PATH="$HOME/.blood/bin:$PATH"
$ blood --version
blood 0.0.26 (#26b18274, store vintage #33f2e756)

$ rustc --version
rustc 1.100.1 (20ddd0171 2026-11-25) (Homebrew)

$ node --version
v26.15.1

$ npm --version
11.21.3

$ python3 --version
Python 3.9.6

$ wasm-ld --version
Homebrew LLD 23.1.8

$ which wasmtime wasm-tools
wasmtime: NOT FOUND
wasm-tools: NOT FOUND
```

## 2) Blood compiler provenance (verified)

| Field | Evidence | Status |
|---|---|---|
| Canonical repo | https://github.com/anomalyco/blood (`anomalyco/blood`) | VERIFIED |
| License | MIT (GitHub API + installed LICENSE) | VERIFIED |
| Latest release (non-prerelease) | `v0.0.26` (published 2026-12-28T19:13:20Z, prerelease=false) | VERIFIED |
| v0.0.26 tag commit | `5e39bf1df33b6f948a10ad29dc8060682bf0233d` | VERIFIED |
| Installed binary | `blood 0.0.26 (#26b18274, store vintage #33f2e756)` | VERIFIED (local) |
| Install command | `curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26 --repo anomalyco/blood` | VERIFIED |
| Stability warning | Release notes: "Early pre-alpha; no backward compatibility before 1.0..." | VERIFIED (risk) |

Pin note: release tag is v0.0.26 (`5e39bf1d...`) but installed binary reports internal build `#26b18274`. Record both; reconcile before release.

## 3) WASM target/support (declared by docs; probe executed)

From `docs/targets.md` (v0.0.26): `wasm32-unknown` = `wasm32-unknown-unknown`, outputs `exe/cdylib/ir`, "Tested in CI (`ui-preview`); needs `wasm-ld`". macOS: `brew install llvm lld` or set `BLOOD_WASM_LD`.

Probe used: `--target wasm32-unknown-unknown --emit cdylib` with `wasm-ld` (Homebrew LLD 23.1.8).

## 4) Minimal WASM probe (PASS)

Source: `docs/engineering/probes/g0-wasm/` (`package.blood`, `main.blood`)

Exported functions (Blood):
- `@export("d2d_add") pub fn add(a: i32, b: i32) -> i32`
- `@export("d2d_step_x") pub fn step_x(x: f64, vx: f64, dt: f64) -> f64` (tiny fixed-step position update)
- `@export("d2d_probe_root") pub fn probe_root() -> u32`

Build command:

```text
$ cd docs/engineering/probes/g0-wasm
$ export PATH="$HOME/.blood/bin:$PATH"
$ blood build probe.main.probe_root --target wasm32-unknown-unknown --emit cdylib -o probe.wasm
ok: built probe.main -> probe.wasm
```

Artifact:

```text
$ ls -lh probe.wasm && shasum -a 256 probe.wasm
2.5K probe.wasm
85b5e06325710542dfe5d738e6d62bd56addb4aa49307298ae6e80a7264a41f2  probe.wasm
```

WASM module inspection (Node/WebAssembly.Module):

```json
IMPORTS: []
EXPORTS: ["memory"(memory), "__wasm_call_ctors"(function), "blood_alloc"(function), "blood_free"(function), "__blood_last_trap_ptr"(function), "d2d_add"(function), "d2d_probe_root"(function), "d2d_step_x"(function)]
```

## 5) Node execution (same artifact) — PASS

Command/output (`docs/engineering/probes/g0-wasm/node-run.txt`):

```text
d2d_add(2,3)= 5
d2d_step_x(10.5, 2.0, 0.016)= 10.532
d2d_probe_root()= 1
alloc_ptr_nonzero= true
i32_at_ptr= 67305985          # wrote bytes [1,2,3,4] into linear memory
memory_bytes= 1114112
```

Demonstrates: JS-callable exports, f64 numeric behavior, exported linear memory, `blood_alloc`/write/read/`blood_free` memory exchange.

## 6) Browser execution (same artifact) — PASS

Harness: `docs/engineering/probes/g0-wasm/browser-harness-standalone.html` (self-contained, embeds same `probe.wasm` bytes as base64).

Command:

```text
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' --headless=new --disable-gpu --no-sandbox \
  --virtual-time-budget=5000 --dump-dom "file://$(pwd)/browser-harness-standalone.html"
```

Result (`browser-run.txt` / DOM):

```json
{"ok":true,"add":5,"step":10.532,"root":1,"ptrNonZero":true,"i32":67305985,"memoryBytes":1114112,"exportCount":8}
```

Same artifact SHA256 as above. Runs in headless Chrome.

## 7) G0 recommendation

**G0 = PASS (minimal viability probe).**

Pass criteria met:
- pinned compiler/toolchain version + install/bootstrap recorded ✅
- tiny simulation compiles to working WASM with JS-callable exports and memory exchange ✅
- same artifact loads and executes in browser and Node harnesses ✅
- build/probe commands documented and runnable (see probe dir) ✅

Caveats / not proven:
- Blood is pre-alpha (no compat guarantee before 1.0); pin is reproducibility only.
- Probe is scalar/memory smoke, not the full game physics core or ABI.
- ABI/export naming conventions for the real Disruptor2D API are not frozen (T02).
- Numeric/determinism behavior beyond this tiny case unverified.
- `wasmtime`/`wasm-tools` not installed; no standalone WASI/runtime inspection beyond Node/Chrome.
- YouTube Playables CSP/WASM constraints not validated with this artifact (G0-YT still conditional).

Next: proceed to T02 (freeze minimal ABI/platform/backend/consumer contracts) only after G0-YT/G0-AX decisions are recorded per AGENTS; keep production core behind the frozen contract.