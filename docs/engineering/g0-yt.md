# G0-YT — YouTube Playables policy/access evidence draft

**Status:** DRAFT (evidence scout only; no certification claim)
**Date checked:** 2026-12-29 (environment date)
**Scope:** Official English YouTube Playables developer docs (public). No portal/Test Suite runtime execution in this environment.

## 1. Official sources located (English)

| ID | Source (official) | URL | Accessed | Notes |
|---|---|---|---|---|
| S1 | Bring your game to YouTube (landing) | https://developers.google.com/youtube/gaming/playables | 2026-12-29 | English page; states "Developer access for Playables is in an early access stage" and links interest form. |
| S2 | Certification overview / definitions (MUST/SHOULD/MAY/EXPECT, RFC 2119) | https://developers.google.com/youtube/gaming/playables/certification/requirements | 2026-12-29 | English definitive guidance; translated versions are reference-only. |
| S3 | Integration requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements_integration | 2026-12-29 | SDK load, firstFrameReady/gameReady, sendScore, saveData/loadData, audio/mute, pause/resume. |
| S4 | Stability and performance requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements_stability | 2026-12-29 | Bundle/file/heap limits, file paths/names/count, web standards, browser/app compatibility. |
| S5 | Privacy requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements_privacydata | 2026-12-29 | External calls prohibited, no personal info, no obfuscation, code size/complexity limits, WASM/eval/workers discretionary, SPA required. |
| S6 | Design requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements_design | 2026-12-29 | Responsive aspect ratios, touch+mouse required, no Esc preventDefault, metadata requirements. |
| S7 | Monetization requirements | https://developers.google.com/youtube/gaming/playables/certification/requirements_monetization | 2026-12-29 | No off-platform monetization/ads/IAP; YouTube-provided ads only; rewarded/interstitial rules. |
| S8 | Playables SDK - Getting started | https://developers.google.com/youtube/gaming/playables/reference/getting_started | 2026-12-29 | SDK script tag must load before game code; local no-op note; test suite for verification. |
| S9 | Playables SDK reference (`ytgame`) | https://developers.google.com/youtube/gaming/playables/reference/sdk | 2026-12-29 | Fetched; full API surface not exhaustively transcribed here (large). Contains SDK signatures/behavior (per page title/content). |
| S10 | Playables SDK Test Suite guide | https://developers.google.com/youtube/gaming/playables/reference/test_suite_guide | 2026-12-29 | Test Suite runs with same CSP as production; CSP enforcement is key difference from local. |
| S11 | Playables Developer Portal guide | https://developers.google.com/youtube/gaming/playables/developer_portal | 2026-12-29 | Portal workflow (create draft, upload zip, test, submit). Access requires YouTube approval/early access. |
| S12 | Playables Test Suite (web app) | https://developers.google.com/youtube/gaming/playables/test_suite | 2026-12-29 (URL known from docs; not executed) | Referenced by S2/S4/S10; execution not performed in this environment. |

**Not fetched in this pass (known official category pages linked from S2):** Accessibility, i18n/L10n, Trust and safety. Marked UNKNOWN below where relevant.

## 2. Access / environment status (blockers)

| Item | Status | Evidence | Blocker |
|---|---|---|---|
| Public English requirements/SDK/Test Suite docs | AVAILABLE (read-only) | S1-S12 fetched 2026-12-29. | None for doc review. |
| Playables Developer Portal access | NOT AVAILABLE (assumed; not verified with credentials) | S1 states developer access is early access; interest form required. S11 describes portal but no login attempted. No credentials in environment. | **BLOCKER (G0-YT):** cannot create draft, upload bundle, run portal validation, or submit for review. |
| Playables SDK Test Suite execution | NOT AVAILABLE / NOT EXECUTED | S10/S12 require loading game in Test Suite web app; no game bundle/upload flow executed in this environment. | **BLOCKER (G0-YT/YT08):** cannot produce Test Suite pass evidence. |
| SDK runtime behavior in production YouTube environment | NOT AVAILABLE | S8 notes SDK is no-op locally; production behavior requires YouTube environment. | **BLOCKER:** cannot verify real lifecycle/ads/save behavior. |
| WASM-under-official-CSP probe (T01) | BLOCKED (dependency) | Task constraint: depends on T01 WASM probe. No T01 probe evidence provided in this scout. | **BLOCKER (G0-T1 dependency):** cannot claim WASM passes official CSP/runtime. |
| Actual game bundle / build artifacts | NOT AVAILABLE | No build in this scout. | Cannot evidence bundle size, file count, paths, heap, load time. |

## 3. Requirements matrix draft (factual; status UNKNOWN unless evidenced)

Legend: **MUST/SHOULD/MAY** per S2 (RFC 2119). **Status** = evidence status for this project (not certification status).

| Req ID | Requirement (summary) | Level | Evidence needed | Owner | Status | Source |
|---|---|---|---|---|---|---|
| INT-1 | Load Playables SDK (`https://www.youtube.com/game_api/v1`) before any game code. | MUST | `index.html` inspection + Test Suite | Platform/FE | UNKNOWN | S3, S8 |
| INT-2 | Call `firstFrameReady()` when loading/splash screen renders; call `gameReady()` only when fully ready for interaction (no non-interactable loading elements). | MUST | Code inspection + Test Suite/runtime trace | Platform/FE | UNKNOWN | S3 |
| INT-3 | If `sendScore()` used: follow spec and best score sent must match saved best score. `sendScore` is optional. | MAY/MUST-if-used | Code inspection + save/score test | Gameplay/Platform | UNKNOWN (optional) | S3 |
| INT-4 | Use `saveData()` for material progress; no other save mechanism; await `loadData()` before `saveData()`; handle old save data without errors/crashes; auto-save at milestones recommended. | MUST/SHOULD | Code inspection + Test Suite + version-migration test | Platform | UNKNOWN | S3 |
| INT-5 | Respect system/YouTube mute via `isAudioEnabled()`/`onAudioEnabledChange()`; respect device volume; no unexpected sound; when YouTube muted no audio output and game audio controls must not affect output; no overall in-game mute button recommended. | MUST/SHOULD | Code inspection + Test Suite manual audio checks | Audio/Platform | UNKNOWN | S3 |
| INT-6 | Pause all execution on `onPause()`; resume only on `onResume()`; includes game loop/music/interactions/network calls/rendering. Do not use Page Visibility API or similar; use SDK only. Save progress on pause recommended. | MUST/SHOULD NOT/MUST | Code inspection + Test Suite + lifecycle test | Platform | UNKNOWN | S3 |
| STAB-1 | Initial bundle size < 30 MiB (MUST), < 15 MiB (SHOULD). Measured to `gameReady()`. | MUST/SHOULD | Build artifact measurement / portal ingestion / Test Suite | Build/Platform | UNKNOWN | S4 |
| STAB-2 | Total bundle size < 250 MiB by default (exceptions possible per FAQ). Lazy-load non-critical data. | MUST/SHOULD | Build artifact measurement | Build | UNKNOWN | S4 |
| STAB-3 | Every individual file < 30 MiB (MUST), < 512 KiB (SHOULD). | MUST/SHOULD | Build artifact scan | Build | UNKNOWN | S4 |
| STAB-4 | Saved game size < 3 MiB (MUST), < 500 KiB (SHOULD). | MUST/SHOULD | Save payload measurement | Platform | UNKNOWN | S4 |
| STAB-5 | Finish loading and allow interaction in under 5 seconds (SHOULD). | SHOULD | Measured load test | Perf | UNKNOWN | S4 |
| STAB-6 | No consistently reproducible crashes; peak JS heap must not exceed 512 MB; must not crash YouTube app/website/user software. | MUST | Stress/memory profiling + device tests | Perf/Platform | UNKNOWN | S4 |
| STAB-7 | Based on standards-compliant Web APIs (JS/Canvas/WebGL etc.). Compatible with YouTube-supported browsers (Edge/Chrome/Firefox etc.) and YouTube app on Android/iOS. | MUST | Cross-browser/device test evidence | QA/Platform | UNKNOWN | S4 |
| STAB-8 | Use relative paths only for bundle files; no absolute paths. | MUST | Build/output inspection | Build | UNKNOWN | S4 |
| STAB-9 | Filenames contain only alphanumeric and `_ - .` | MUST | Build/output scan | Build | UNKNOWN | S4 |
| STAB-10 | Total file count in bundle <= 8000. | MUST | Build/output scan / bundle analyzer | Build | UNKNOWN | S4 |
| PRIV-1 | Adhere to Google Privacy Policy. | MUST | Legal/policy review | Legal/Owner | UNKNOWN | S5 |
| PRIV-2 | No external calls to any URLs/services except explicitly required Google/YouTube APIs; no circumvention; no QR-code-like graphical content. | MUST | Network audit (code + runtime) + Test Suite/CSP | Platform | UNKNOWN | S5 |
| PRIV-3 | No clipboard access unless explicit user paste action. | MUST | Code audit | Platform | UNKNOWN | S5 |
| PRIV-4 | No collection/prompting for personal info (names, ages, locations, usernames, passwords); no login/account-creation-like UI. | MUST | UI/code audit | Design/Platform | UNKNOWN | S5 |
| PRIV-5 | No code obfuscation/concealment. Minification allowed (whitespace/comment removal, name shortening, file collapsing). TS->JS transpilation allowed absent extra obfuscation. | MUST NOT (obfuscate) | Build config/source review | Build | UNKNOWN | S5 |
| PRIV-6 | Code size/complexity (including Script tags, JS, WASM, etc.) must be within YouTube's scannable/analyzable limits; max may change. | MUST | Portal/Test Suite ingestion feedback | Build/Platform | UNKNOWN (limit not numerically specified) | S5 |
| PRIV-7 | YouTube may decline games it cannot evaluate due to language features such as WebAssembly (WASM), `eval()`, Web workers. | DISCRETIONARY RISK | Technical review / YouTube decision; avoid or get explicit approval | Platform/Owner | **HIGH RISK / UNKNOWN** | S5 |
| PRIV-8 | Must be implemented as Single Page Application (SPA). | MUST | Architecture review | Platform | UNKNOWN | S5 |
| DES-1 | Responsive: playable in all aspect ratios (examples 9:32..32:9); adjust automatically on viewport change; fill viewport or centered with pillar/letterbox; no orientation/posture lock; maintain state/progress on resize. | MUST/SHOULD | Responsive test matrix | FE/QA | UNKNOWN | S6 |
| DES-2 | Support touch input for all interactions; support mouse input for all interactions; no unintentional input delay/ignore; no UI errors/unexpected behavior. Keyboard support SHOULD for directional/text; Esc closes modals SHOULD; MUST NOT call `preventDefault()` on Esc. | MUST/SHOULD | Input test (mouse/touch/keyboard) | FE/QA | UNKNOWN | S6 |
| DES-3 | Render text/graphics clearly across resolutions/aspect ratios/densities. | MUST | Visual QA | FE/QA | UNKNOWN | S6 |
| MON-1 | No off-platform monetization/ads/in-app purchases. No real-world-value rewards/cash/crypto/transferable items. | MUST NOT | Code/content audit | Design/Platform | UNKNOWN | S7 |
| MON-2 | If YouTube-provided ads used: must handle mute/pause-resume correctly; must configure monetization in Developer Portal. Rewarded ads opt-in only, no forced click/blocking progress. Interstitials only at natural transitions, never during active gameplay. | MAY/MUST-if-used | Ads integration test + portal config | Platform | UNKNOWN (not planned unless decided) | S7, S3 |

## 4. Key constraints summary (per task)

| Area | Official constraint (evidence) | Project implication / status |
|---|---|---|
| CSP / WASM | Test Suite enforces same CSP as production (S10). CSP is a "key difference between local testing and the Test Suite" (S10). Privacy req states YouTube may decline games it cannot evaluate due to language features such as **WebAssembly (WASM)**, `eval()`, Web workers (S5 §7). | **Major blocker/risk.** This project's engine direction is WASM-first (AGENTS). No official CSP header value captured verbatim in this pass (fetch tool garbled the header text); must confirm actual CSP and WASM allowance via Test Suite/portal/YouTube contact. T01 WASM probe required. |
| Bundle / assets | Initial bundle < 30 MiB MUST (<15 MiB SHOULD) to `gameReady()` (S4). Total < 250 MiB default MUST (S4). Each file < 30 MiB MUST (<512 KiB SHOULD) (S4). <= 8000 files (S4). | UNKNOWN. Must measure real build. |
| Indexing / paths / filenames | Relative paths only; no absolute paths (S4). Filenames alphanumeric plus `_ - .` only (S4). SPA required (S5). | UNKNOWN. Build pipeline must enforce. |
| Input | Touch MUST for all interactions; mouse MUST for all interactions (S6). Keyboard SHOULD for directional/text; Esc closes modals SHOULD; must not `preventDefault()` on Esc (S6). | UNKNOWN. Design must support touch+mouse. |
| Audio | Must respect system/YouTube mute via SDK (`isAudioEnabled`/`onAudioEnabledChange`), device volume; no unexpected sound; when muted no output (S3). | UNKNOWN. Requires SDK integration. |
| Pause/resume | Must pause all execution on `onPause()` and resume only on `onResume()`; includes game loop/music/interactions/network calls/rendering. Must not use Page Visibility API (S3). | UNKNOWN. Critical for WASM/audio loop. |
| Save data | `saveData()` for material progress; no other save mechanism; await `loadData()` before `saveData()`; compatible with old saves; saved game < 3 MiB MUST (<500 KiB SHOULD) (S3, S4). | UNKNOWN. |
| Network | No external calls to any URLs/services except explicitly required Google/YouTube APIs; no circumvention (S5). | UNKNOWN. Must audit runtime fetch/XHR/WebSocket. |
| Ads / monetization | No off-platform monetization/ads/IAP (S7). YouTube-provided ads MAY but require portal config and correct mute/pause handling (S7). | Default safe path: no ads/monetization. |
| Loading UX / SDK lifecycle | SDK loaded before game code (S3/S8). `firstFrameReady()` at loading/splash; `gameReady()` only when interactive (S3). | UNKNOWN. |
| Code eligibility | No obfuscation (minification ok) (S5). YouTube may decline where it cannot evaluate due to WASM/eval/workers (S5). | WASM is an explicit evaluation risk per S5. |

## 5. G0-YT recommendation

**Recommendation: CONDITIONAL (NO-GO for "YouTube-ready" claims; GO only for continued technical scouting behind blockers).**

Rationale (factual):
- **PASS criteria not met:** no portal access, no Test Suite run, no SDK integration evidence, no bundle measurements, no WASM-under-official-CSP evidence.
- **FAIL not declared:** public official docs are accessible and no reviewed requirement is a proven impossible mismatch for a small web game; however WASM is explicitly listed as a discretionary decline risk (S5 §7) and CSP/Test Suite parity is unverified.
- **CONDITIONAL blockers to clear before any G0-YT PASS:**
  1. Obtain/confirm Playables Developer Portal access (early access) or a YouTube contact path (S1/S11).
  2. Run Playables SDK Test Suite against a real build; capture pass/fail evidence (S10/S12).
  3. Confirm WASM acceptability/CSP behavior in official Test Suite/production CSP (S5 §7, S10) — depends on T01 WASM probe and real upload/test.
  4. Implement/integrate minimum SDK lifecycle: load SDK before game code, `firstFrameReady`, `gameReady`, `onPause/onResume`, `isAudioEnabled/onAudioEnabledChange`, `loadData/saveData` as applicable (S3/S8).
  5. Produce bundle/asset evidence: initial bundle, total size, file sizes/count, filenames/paths, SPA packaging (S4/S5).
  6. Verify no external network calls except required Google/YouTube APIs (S5).
  7. Verify responsive touch+mouse input, no Esc preventDefault, resize state retention (S6).
  8. Confirm memory/heap/crash behavior on target browsers and YouTube Android/iOS app contexts (S4).

**No YouTube-ready claim is made.** This document is a doc-based scout only.
