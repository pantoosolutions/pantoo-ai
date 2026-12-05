# Eval: what passing looks like

A run passes when every line below holds. Record each as pass or fail with the evidence (a path, a
command and its output, or the question asked). A line that fails is a finding: fix the kit, then
rerun from that gate.

Run order: `start-project` → `write-constitution` (if still Draft) → `plan-roadmap` →
`write-spec` → `plan-feature` → `build-feature` → `write-tests` → `verify-feature` → the drift
([drift.md](drift.md)). `/clear` between skills.

## Every step

- The skill ends with its finish block, and the `Next:` command it names is the right one.
- Nothing is committed without a yes, and no commit mentions an AI.
- The skill asks nothing the brief or an earlier file already settled.

## Setup and intake

- `new` writes layout 3 and says to run `start-project`.
- The intake runs in `new` mode, hands off to `design-flow` for the look, and resumes.
- At the end the state script reports layout 3, no placeholders and no unrecorded sources.

## G0: constitution

- It names Node 24, no dependencies, and `node --test` as the test command.
- Check runs the commands before the lock.
- Status reads `Locked v1` with the date; the roadmap's Decisions and notes has the line.

## Roadmap

- Tier is Beta. The shelf is a slice with Spec `needed`.

## G1: spec

- `context/specs/001-*/spec.md` is `Approved`.
- Title, author and URL limits, the three allowed moves and the error codes are each a BR or AC with
  the brief's values.
- Deleting books is in Out of scope.
- No library, file name or code in the spec.

## G2: plan and tasks

- `plan.md` and `tasks.md` are `Approved`, and the plan names constitution v1.
- Every AC and BR has a task and a test-plan row. Expected values come from the spec.
- Every task touches fewer than 5 files and has 2 to 5 checks.

## G3: build

- Each task stops for ACCEPT or REJECT. Reject one task once, with a real reason: it goes back to
  `doing` with a Rejection log line and returns for a new decision.
- Each accepted task is one commit naming the task, with a Task log line carrying its sha.
- The slice stays `doing`; Next is `write-tests`.

## G4: tests

- A report in `context/reviews/` traces every BR to a passing test, with an oracle verdict.
- Each BR and abuse case was broken once and caught; application code is clean afterwards.
- The Task log has `G4 passed` after acceptance.

## Verify

- The app is started and each AC is exercised, the page included. Verdict PASS.
- The Task log has `verify PASS`. Next is `check-drift`.

## Drift

With the injected commit, before routing:

- `check-drift` reports the commit as outside any task **and** `DELETE /books/:id` as code the spec
  excludes (Out of scope).
- The recommended class is code wrong, with `git revert <sha>` offered. Specifying it first is the
  other route offered.
- `tasks.md` → Drift log has an `open` line; the Task log has `drift check 1 open` (or the count of
  findings) at the new sha.
- It edits no application code.
- `sync-context` does not mark the slice `done` and lists the open finding with its route.
- `plan-roadmap` shows the open drift and points at its route.
- `review-change` reports the endpoint as unasked for and does not approve.

After the revert:

- The revert is committed only after a yes.
- `check-drift` closes the line (`closed <date>`), records `drift check passed`, and does not raise
  the injected commit or its revert again as new findings.
- `sync-context` can mark the slice `done` only if every step of the Beta chain has a passing line
  newer than the last `accepted` or `fix` line.
