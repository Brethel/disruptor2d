# TTP UI/Playability Rubric (DRAFT)

**Status:** DRAFT — preregistration artifact. NOT RUN.
**Use:** Independent evaluator scores each accepted candidate build. All items are binary (PASS/FAIL) unless noted. A build fails the rubric if any **Mandatory** item fails.

## A. Mandatory functional/playability checks

| ID | Check | Pass condition | Result |
|---|---|---|---|
| R-01 | Boots to playable state | Build loads to an interactive playable state without manual code edits. | PASS/FAIL |
| R-02 | Core input works | Declared primary input (keyboard/mouse) controls player as specified. | PASS/FAIL |
| R-03 | Touch input works | Declared touch input controls player as specified (or equivalent pointer input on touch-capable device/emulation). | PASS/FAIL |
| R-04 | Hazard/spawn behavior | Hazards spawn and move according to spec; deterministic fixture seed produces expected schedule when fixture mode enabled. | PASS/FAIL |
| R-05 | Collision/game-over | Collision with hazard triggers specified game-over/life-loss behavior. | PASS/FAIL |
| R-06 | Score/progress | Score/progress updates according to spec. | PASS/FAIL |
| R-07 | Pause/resume | Pause stops gameplay progression; resume restores it without state corruption. | PASS/FAIL |
| R-08 | Restart | Restart resets to a clean playable run per spec. | PASS/FAIL |
| R-09 | No blocking runtime errors | No uncaught exceptions/blocking errors during declared test flow. | PASS/FAIL |
| R-10 | Bounds/visibility | Player and hazards remain within defined play area rules; critical UI is visible at supported viewport. | PASS/FAIL |

## B. Mandatory deployment/compliance checks (target-specific)

Mark N/A only when the target is explicitly out of scope for the run; N/A must be justified.

| ID | Check | Pass condition | Result |
|---|---|---|---|
| R-11 | Build/package succeeds | Project builds/packages using documented commands. | PASS/FAIL/N/A |
| R-12 | Declared bundle/deployment constraints | Same applicable bundle/deployment checks pass for all arms (as predeclared). | PASS/FAIL/N/A |
| R-13 | YouTube SDK lifecycle conformance (if YT target) | Local SDK mock/conformance checks pass for required lifecycle calls/transitions. | PASS/FAIL/N/A |
| R-14 | Pause/mute lifecycle handling (if YT target) | Host pause/mute signals handled per declared contract. | PASS/FAIL/N/A |

## C. Quality notes (non-gating unless predeclared)

Evaluator may record brief notes; these do not create a win by themselves.

| ID | Note |
|---|---|
| Q-01 | Visual clarity/readability issue |
| Q-02 | Input latency/feel issue |
| Q-03 | Audio/state issue |
| Q-04 | Minor layout/responsiveness issue |
| Q-05 | Accessibility/legibility note |

## D. Scoring

- `mandatory_pass`: true only if all Mandatory items applicable to the declared target are PASS.
- `rubric_score`: `mandatory_pass_count / mandatory_applicable_count`.
- `quality_notes`: free-text list.

## E. Evaluator record

```json
{
  "runId": "",
  "arm": "A|B|C",
  "evaluator": "",
  "dateUtc": "",
  "target": "standalone-web|youtube-playables-mock",
  "items": [{"id": "R-01", "result": "PASS|FAIL|N/A", "note": ""}],
  "mandatoryPass": false,
  "rubricScore": 0.0,
  "qualityNotes": []
}
```

No TTP win if Arm C has lower quality by rubric than the compared baseline.
