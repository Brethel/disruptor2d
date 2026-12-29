# YouTube Playables evidence

Canonical Playables requirements/evidence matrix. **No platform evidence yet** (pre-G0-YT).

## Status

- G0-YT (end Day 2) gates platform feasibility. No YouTube-ready/certification claim before evidence.
- Official English requirements/SDK/Test Suite review required; map MUST/SHOULD/MAY to tests and owner.
- Actual WASM build must be validated under current official Test Suite CSP config.
- Missing portal/device/access evidence => CONDITIONAL/NOT RUN, not PASS.

## Requirements / evidence matrix (TBD)

| Requirement (source) | Level | Owner | Test / evidence | Status |
|---|---|---|---|---|
| _TBD: review current official English Playables requirements_ | MUST/SHOULD/MAY | Platform engineer | _TBD_ | NOT STARTED |

## Device / environment matrix (target)

| Target | Status | Evidence |
|---|---|---|
| Chromium (desktop) | NOT RUN | — |
| Firefox (desktop) | NOT RUN | — |
| WebKit (desktop Safari) | NOT RUN | — |
| Desktop Edge | NOT RUN | — |
| Android Chrome/WebView (physical) | NOT RUN | — |
| iOS Safari/WKWebView (physical) | NOT RUN | — |
| YouTube app Android + iOS (portal preview) | NOT RUN | — |
| Official Playables Test Suite | NOT RUN | — |
| Headless (seeded replay) | NOT RUN | — |

## Notes

- Browser automation/emulation is a proxy, not real YouTube app/device evidence.
- Record device/OS/browser/app version, build hash, test case, result, artifact, blocker.
- No analytics/external reporting in the YouTube game build.