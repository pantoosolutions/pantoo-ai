---
name: verify-feature
description: Runs the real app against a feature's acceptance criteria, business rules, abuse cases and phase checkpoints and reports each as met, missing, not live or blocked, with the evidence, in context/reviews/. Never edits code. Use after build-feature, before marking a slice done.
argument-hint: "[NNN | slice number or name]"
---

Recommended: smart · medium.

Green tests and code that "should work" are not evidence. Pass only what you watched happen.

## 1. Load the contract

- The argument, else the roadmap's **Now** (a slice number → its roadmap Spec link). From the
  feature folder: `spec.md` → each `AC-n` under each `US-n`, each `BR-n`, each abuse case and each
  NFR you can watch; `plan.md` → Surface implementation (routes, screens, commands). Each item is
  a behaviour to exercise; each surface must exist. Add one check per `plan.md` Value sourcing row
  that varies the input most likely to break it (timezone, locale, currency, tenant). An abuse
  case is exercised as the abuse itself: the other user's ID, the replayed request, the two
  requests at once.
- **Checkpoints:** every Checkpoint in `tasks.md`, a `CP-n` row each, run together end to end on
  one running app and across phases: a later phase's flow over the data an earlier one created.
- The latest `context/reviews/<YYYY-MM-DD>-<NNN>-tests.md` → what's owed to `verify-feature`:
  each item an extra row.
- An older single-file spec (`specs/NNN-name.md`): the `AC-n` list in `## Requirements`, the
  surfaces and Value sourcing in `## Design`.
- No spec: from `git diff` against the base branch and the slice's Notes, write two to five
  behaviours a person could watch, and say they're inferred.
- A behaviour-preserving change (refactor, rename, dedupe; the spec or the developer says nothing
  should change) → read [references/refactor-mode.md](references/refactor-mode.md) and follow it
  instead of steps 2 and 3.
- Calibrate to the roadmap's Principle: under UI-first with mock data, the mocks are the plan, not
  a defect; under tracer bullet, the whole path must be real.
- A previous report for this slice in `context/reviews/` → re-check its failures first.

## 2. Run the app

Use the project's own commands: `context/constitution.md` → Commands, then `package.json`
scripts, `Makefile`, `docker-compose`. In a monorepo, run the affected app. Can't tell how, or it needs seed data or
credentials you don't have → ask.

No sub-agents → run what this section sends to `verifier` yourself and keep only the failures.

First, through the `verifier` agent: the project's build and its full test suite. Then every name
the diff references but doesn't define (a token, CSS variable, env var, route, import) resolves:
grep for its definition in the built or generated output, not in the source it's generated from.

Start it in the background, then for each behaviour:

- **UI:** a Playwright script that drives the flow and prints what it found as text, run through
  the `verifier` agent. Take one targeted screenshot only to judge something visual. Scripts go in
  the project's e2e folder if it has one, otherwise outside the repo. Playwright missing → ask
  before adding it (a dependency is Ask first); once agreed, set it up with
  [references/browser-checks.md](references/browser-checks.md).
- **Mobile screen:** the e2e tool the constitution → Testing names (Maestro, Detox, XCUITest,
  Espresso) on a simulator or emulator, through the `verifier` agent; Playwright only for the
  project's web build. None named → ask before adding one, as for Playwright.
- **Automation:** for each workflow or agent the change touches, run every case in
  `context/automations.md` → Tests, the way its Run with line says. Record the output and every
  tool it called. A case fails when Must hold isn't true, a Must not happened, it called a tool its
  entry doesn't list, or it went past an approval point without one. No safe way to run it (real
  sends, real charges) → blocked; never fire a live side effect to get evidence.
- **API:** send the request; record the status and the key fields of the body.
- **CLI or job:** run it; record the exit code and the output that matters.
- **Data:** query the live schema or rows, not the migration file.

Watch the server and console logs throughout. Record each check as you run it: the command or URL,
and what came back. That ledger is the evidence.

The change adds or edits text users read → proofread those strings, following
[../review-change/references/proofread.md](../review-change/references/proofread.md). A finding
changes an AC's verdict only when the AC is about that text.

## 3. Verdict per row and surface

- **met**: passed, and you can cite its ledger line.
- **missing**: specced but never built (no route, no file).
- **not live**: built but failing at runtime, such as a migration written but not applied.
- **blocked**: couldn't be exercised (no credentials, the app won't start). Say what's needed.

No ledger line → not met. The app never started → every item is blocked and the verdict is
BLOCKED. PASS needs every row met, every surface present, and the build and full suite run;
anything missing or not live is FAIL, and a check not run goes under Failing or owed.

- A test this slice added counts as evidence only after you've read it: it asserts the spec item itself,
  and a missing value or a skipped element fails it (no `?? 0` default, no silent skip). Otherwise
  exercise the behaviour directly.
- Every count, name and value in the Evidence column is copied from ledger output, never restated
  from memory.

## 4. Report

Stop every process you started. Change no code and no tests. Write
`context/reviews/<YYYY-MM-DD>-<NNN>-verify.md` (an older spec or none: the slice number), in
the shape of [references/report.md](references/report.md).

With a feature folder:

- PASS or FAIL → a Task log line in `tasks.md`: `YYYY-MM-DD · verify <PASS|FAIL> · <report file>`.
- Missing → `build-feature` only builds open tasks: set the task that covers the item back to
  `doing`, with a Rejection log line quoting it, `Done` and `Now` in the header, and a `done`
  roadmap row back to `doing`. No task covers it →
  `/pantoo:plan-feature NNN` first.

PASS, and verify is the tier's last step (Alpha) → offer to mark the slice `done` and move **Now**
and **Next**. At Beta and GA the tier's next step follows: `check-drift`, then for GA
`review-change` and `write-docs`.

```
Verify feature NNN: <PASS, N of N rows met | FAIL, M of N failed | BLOCKED: what's needed>.
Next: <PASS below Beta: mark done | PASS at Beta or GA: /clear, then /pantoo:check-drift NNN | FAIL: /pantoo:diagnose-problem NNN <first failure> | missing: /pantoo:build-feature NNN, or /pantoo:plan-feature NNN when no task covers it>.
Heads-up: <only if real>
File: context/reviews/<file>
```
