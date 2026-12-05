# NNN. {{FEATURE_NAME}}: tasks

Status: Draft
Plan: plan.md · Done: 0 / {{N}} · Now: T1

> 🧭 GUIDANCE: Written by `plan-feature`, approved with plan.md at G2, then built one task at a
> time by `build-feature`, which stops after each for ACCEPT or REJECT. A task touches fewer than
> 5 files, takes 15–45 minutes and has checks that pass or fail on their own. Foundations
> first, then one vertical slice at a time; a task's tests are written with it or before it.
> Task status: todo · doing · review · accepted · blocked. Delete every GUIDANCE line.

## Phase 1: {{PHASE_NAME}}

### T1. {{TITLE}}

Status: todo · Estimate: {{30 min}} · Depends on: {{none | T-n}}
Covers: {{AC-1, BR-1}} · Tests: {{TP-1}}
Files: `{{path}}`, `{{path}}`

{{ONE_OR_TWO_SENTENCES: what the task does}}

- [ ] {{a check that passes or fails on its own}}
- [ ] {{a check}}

### Checkpoint 1

> 🧭 GUIDANCE: At the end of a phase: run the app through what's built so far. `verify-feature`
> reads these.

- [ ] {{e.g. create a book, then the list shows it}}

## Task log

_Newest first: `YYYY-MM-DD · T1 accepted · <commit sha> · <deviation from the plan, or none>`.
Fixes and gates add lines here too (`fix`, `G4`, `verify`, `drift check`, `review`, `pr written`);
a gate's pass counts only above the last `accepted` or `fix` line._

## Rejection log

_Newest first: `YYYY-MM-DD · T1 rejected · <the spec, plan or constitution line it broke> · <the fix asked for>`._

## Drift log

_Written by `check-drift`. Code that went past or against the spec, newest first:
`YYYY-MM-DD · <what, path:line> · <code wrong | spec incomplete | plan gap | task wrong> ·
<route: T-n | DEC-n, plan amended | reverted sha> · <open | closed YYYY-MM-DD>`._
