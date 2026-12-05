---
name: build-feature
description: Builds a feature from its approved tasks.md one task at a time. For each task it writes the code and its tests, audits itself against the spec, plan and constitution, then stops at gate G3 for ACCEPT or REJECT; an accepted task is committed and logged, a rejected one goes back with the reason. Stops for the spec when the code proves it wrong. Use to build or resume a feature ("build 003", "continue the checkout slice").
argument-hint: "[NNN | slice number]"
---

Recommended: smart · medium; smart · high for auth, payments, permissions, uploads or
migrations. On the deep tier, hand each task to the `implementer` agent, if your agent can run it, and audit
what it returns.

## 1. Find the feature

An argument → that feature folder (a slice number → its roadmap Spec link). None → the roadmap's
**Now**. A slice whose spec is an older single file → `/pantoo:write-spec NN` makes its folder
first. A one-off change too small for a feature (a copy fix, a version bump) → build it against
the constitution with no folder; anything that changes behaviour needs a spec.

Gates: the constitution says `Locked` (G0); `plan.md` and `tasks.md` say `Approved` (G2), else
`/pantoo:plan-feature NNN`. Then, skipping what doesn't apply:

- `git fetch --quiet`; behind the base branch → say pull first.
- On the base branch → offer the branch the constitution's Git section names (recommended).
- Uncommitted changes in files a task touches → ask to commit or stash them first.

## 2. Pick the task

A task in `review` → go straight to G3 (step 5): it's waiting for a decision. Else the first
`doing`, else the first `todo` whose dependencies are all `accepted`. A `doing` task with a
Rejection log line newer than its last `accepted` line was sent back (G3, tests, verify, drift or
review): the fix that line asks for is the work, starting with a test that fails on it. Say where you are: "T4 of 9,
phase 2: the rating endpoint". Never redo an accepted task.

Read for it: the constitution; the task; the ACs and BRs it covers and the test-plan rows it names;
the plan's parts for its files; `known-issues.md` for the area (don't copy a listed mistake;
don't fix an `intentional` one). UI: `DESIGN.md` and `context/ui/`, reusing registry components
and never inventing a token; user text follows `context/copy.md`. Automation: the workflow's entry
in `context/automations.md`, updated in the same task when its steps change. More than about
three files to locate → a sub-agent map first, if your agent has one.

## 3. Build it

Set the task `doing`. Build only its files and its checks.

- **Tests first, from the plan:** write the task's test-plan rows as tests with the plan's
  expected values, each named for what it covers ("BR-2: rejects a rating above 5"), watch
  them fail, then write the code until they pass. Prototype: tests are optional. A guard test
  you add: break what it guards once and watch it fail, then restore.
- **Deviations:** a file the task doesn't list, a pattern the plan didn't name, a value with no
  source. Small and inside the plan's intent (an import, a helper) → note it for the report.
  Anything else → stop and ask.
- **The spec is wrong** (the data model can't hold, an AC contradicts the surface, a case nobody
  wrote) → stop before coding around it: `/pantoo:write-spec NNN` updates it, `plan-feature`
  amends, then resume. Never hack the code to fit.
- A migration is done when it's applied and the live schema confirmed. Replacing code includes
  deleting the old: no callers left.

## 4. Audit it

Run the checks through the `verifier` agent if your agent has one (typecheck, lint, the tests),
else run them and keep only the failures. Then audit the task in three layers:

1. **Spec compliance (blocks):** each AC and BR the task covers, and where the code meets it.
   Anything built that the task doesn't cover → remove it.
2. **Tests (blocks):** the task's test-plan rows exist, run and pass. Each expected value still
   matches the plan; an expected value changed to fit the code is a failure.
3. **Quality (doesn't block):** the constitution's boundaries, `standards.md`, the triggered
   `security.md` rules. Note what falls short.

Fix layer 1 and 2 failures; after two tries, report them as failing.

## 5. Gate G3

Set the task `review` and report: files changed, each AC or BR → where it's met, the test output
(the summary lines), deviations from the plan, quality notes. Ask: ACCEPT, or REJECT with the
reason. **Prototype:** build every task in the phase first, then one report and one decision.

- **ACCEPT:** tick its checks; status `accepted`; commit it as the constitution's Git section
  says, naming the task (`T4`), with no AI attribution: the ACCEPT is the yes to commit. Add the
  Task log line with the short sha and deviations; recount `Done` (accepted tasks) and set `Now`.
- **REJECT:** add the Rejection log line, quoting the spec, plan or constitution line broken and
  the fix asked for; status `doing`; fix it and audit again. The reason is the spec → step 3's
  spec rule. The same task rejected twice → offer `/pantoo:diagnose-problem` or a re-plan.

Then the next task. At the end of a phase, run its Checkpoint end to end and tick what passes; a
failure becomes a rejection of the task responsible, or a new task through `plan-feature`. A
finished phase is the place to stop: `/clear`, then `/pantoo:build-feature NNN` resumes.

## 6. Close

All tasks accepted:

- **Prototype:** offer to mark the slice `done` in the roadmap, moving **Now** and **Next**.
- **Alpha:** the slice stays `doing`; `verify-feature` is next.
- **Beta or GA:** the slice stays `doing`; the test gate is next.
- A UI feature that added a component → suggest `/pantoo:capture-ui`.
- Adjacent problems noticed along the way go in the summary, not the diff.

```
Built feature NNN <name>: <n> tasks accepted, <what works now in one line>.
Next: /clear, then <Prototype: /pantoo:plan-roadmap | Alpha: /pantoo:verify-feature NNN | Beta or GA: /pantoo:write-tests NNN>.
Heads-up: <only if real: a failing check, a rejected task, a spec update pending>
Files: context/specs/NNN-slug/tasks.md, context/roadmap.md
```
