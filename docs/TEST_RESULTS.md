# Test results

## Local application — fill in after running tests

Date: TBD  
Tester: TBD  
Device / OS: TBD  
Commit/version: TBD  
Node / Expo versions: TBD

| ID | Test | Actual result / evidence | Result |
|---|---|---|---|
| T01 | Valid server login | TBD | Not tested |
| T02 | Wrong password / missing token | TBD | Not tested |
| T03 | Menu, cart and empty cart | TBD | Not tested |
| T04 | Submit one burger | TBD | Not tested |
| T05 | Rapid Send Order presses | TBD | Not tested |
| T06 | Kitchen food order | TBD | Not tested |
| T07 | Bartender drink-only order | TBD | Not tested |
| T08 | Mixed station order | TBD | Not tested |
| T09 | Checkout ready burger | TBD | Not tested |
| T10 | Checkout before ready | TBD | Not tested |
| T11 | Recipe deduction | TBD | Not tested |
| T12 | Repeat paid checkout API | TBD | Not tested |
| T13 | View receipt repeatedly | TBD | Not tested |
| T14 | Receive stock +5 | TBD | Not tested |
| T15 | Waste 2 units | TBD | Not tested |
| T16 | Manual adjustment -1 | TBD | Not tested |
| T17 | Invalid or negative stock adjustment | TBD | Not tested |
| T18 | Low-stock threshold and zero | TBD | Not tested |
| T19 | Server manager-endpoint access | TBD | Not tested |
| T20 | Sales report before/after paid order | TBD | Not tested |
| T21 | Forecast known input (21,7,3,5,8) | TBD | Not tested |
| T22 | Forecast coverage and receiving | TBD | Not tested |
| T23 | Forecast minimum zero and rounding | TBD | Not tested |
| T24 | Invalid forecast period | TBD | Not tested |
| T25 | Restart app and backend | TBD | Not tested |
| T26 | Network failure during submission | TBD | Not tested |
| T27 | Automatic queue refresh | TBD | Not tested |
| T28 | TypeScript check | TBD | Not tested |
| T29 | Security and clean Git staging | TBD | Not tested |
| T30 | Final end-to-end demo | TBD | Not tested |

## Isolated starter test check (not local application evidence)

On December 2, 2026, the supplied ZIP’s unchanged `forecast.js` and `forecast.test.js` were extracted and run using `node --test forecast.test.js` in an isolated environment. Both tests passed: minimum zero and target rounding. 2 tests, 2 passed, 0 failed. Repeat `npm test` on the actual project before marking T23 passed.

## Individual test record template

- Test ID / date / tester:
- Device and commit:
- Steps and starting values:
- Expected result:
- Actual result:
- Pass / Fail / Not tested:
- Screenshot or issue link:
- Fix and retest:

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F test evidence

Automated check runs are recorded in [PHASE_F_AUTOMATED_TESTS.md](PHASE_F_AUTOMATED_TESTS.md). The script does not validate device navigation or live API behavior.

| ID | Manual verification | Actual outcome | Date/evidence |
|---|---|---|---|
| F03 | Both manager screens open | Not tested here | Pending |
| F04 | Advanced forecast scenarios | Not tested here | Pending |
| F05 | Invalid parameters rejected | Not tested here | Pending |
| F06 | Non-manager access rejected | Not tested here | Pending |
| F07 | Warning/critical alerts | Not tested here | Pending |
| F08 | Deduplication and acknowledgment | Not tested here | Pending |
| F09 | No automatic charge or stock deduction | Not tested here | Pending |
| F10 | Normal checkout resolves active tab | Not tested here | Pending |
| F11 | Restore thresholds | Not tested here | Pending |
| F12 | Regression tests | Not tested here | Pending |

Update with actual observations, dates and screenshots; preserve earlier evidence.
