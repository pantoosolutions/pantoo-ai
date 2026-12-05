---
name: write-tests
description: Gate G4 for a built feature. Checks that every acceptance criterion, business rule, abuse case and NFR in scope has a passing test, writes the ones the plan's test plan still owes, audits each assertion's expected value against the spec, and breaks the code once per rule to prove a test catches it. Code that breaks the spec goes back to its task. Also writes tests for a change with no spec. Use after build-feature at Beta or GA, or whenever a change needs tests.
argument-hint: "[NNN | slice number | uncommitted | <path>]"
---

Recommended: Sonnet · medium; Sonnet · high for auth, payments or permissions.

A test is only as good as what it expects: G4 proves the tests check what the spec says, not what
the code does. Writes test files only; its one change to application code is a break, restored.

## 1. Find the feature

An argument → that feature folder (a slice number → its roadmap Spec link). None → the roadmap's
**Now**. `uncommitted` or a path → no feature: go to [No spec](#no-spec).

- Every task in `tasks.md` is `accepted` (G3), else `/pantoo:build-feature NNN` first.
- Uncommitted changes in the feature's files → ask to commit or stash them: step 5 restores
  files with git.
- **Tier** (the slice's `[tier]`, else the roadmap's): **Prototype, Alpha** → G4 is off; say so
  and offer to write the test plan's missing tests with no gate. **Beta** → business rules are in
  scope; ACs are traced and listed, not gated. **GA** → every AC, BR, abuse case and NFR.

Read: the constitution → Testing, `spec.md`, `plan.md` → Test plan, `tasks.md`, `known-issues.md`.

## 2. Framework

The constitution's Testing names the runner, path pattern and command: use them, and read
[references/tools.md](references/tools.md) → the strategy table and the runner's section.

- A placeholder or no command → ask which runner (recommend one already in the repo, else Vitest
  for JS/TS, pytest for Python, `testing` for Go); amend Testing as `write-constitution` step 4
  does. "No runner", by choice → G4 can't pass: ask to add one by amendment (recommended) or to
  waive G4 for this feature, with the reason in the report.
- A tool that isn't installed is a dependency: ask, install, add it to `standards.md` →
  Dependencies (a major one: Stack too, amended as above). Declined → write tests, report the command.

## 3. Coverage

Trace each in-scope spec item → its TP rows → the test for each row: the ID in the test name,
else the test files of the task that names the row. Run the suite through the `verifier` agent if
your agent has one (terse reporter), else run it and keep only the failures.

| Found | Do |
| --- | --- |
| A row with a passing test | audit it (step 4) |
| A row with no test | write it from the row: its Level, Given and Expected |
| A spec item with no row | add the row to plan.md's Test plan, Expected from the spec, with an Amendments line; then write it |
| A failing test | step 6 decides whether the test or the code is wrong |
| Can't be automated (an email arrives, it looks right) | list it as owed to `verify-feature` |
| A test traced to no spec item | keep it; list it as possible drift for `/pantoo:check-drift NNN` |

Writing: extend the file that already covers the source; never rewrite a hand-written test (a
stale one is listed). Mock only boundaries (network, database, clock, randomness, file system).
No assertion with a fallback (`?? 0`, an optional skip): a missing value must fail.

## 4. Oracle audit

Check every assertion in the trace against its row and the spec line behind it. Blind when you
can: a sub-agent that didn't write the code, given the spec, the test plan and the test files but
not the application code, so the code can't suggest the answer. Else inline, spec first.

| Verdict | Means | Do |
| --- | --- | --- |
| Matches | the expected value is the spec's | nothing |
| Fitted | differs from the spec, or was edited after the test first ran (`git log -p` on the test file) | restore the spec's value; now failing → step 6 |
| Weak | asserts presence, truthiness, a call or a snapshot where the spec states a value; catches any error; mocks the unit under test | assert the spec's value |
| Unsourced | no spec line gives the value | a spec question for the developer: `/pantoo:write-spec NNN` |

## 5. Break it once

For each in-scope business rule and abuse case, and at GA each AC that carries logic (a
calculation, a limit, a permission): make the smallest break that violates it on the line it
depends on (flip a comparison, drop a guard or the auth check, change a limit, return early);
run only its tests, and at least one must fail; restore with `git restore <file>` and confirm
`git diff --quiet` on application code.

A break no test catches is a survivor: strengthen the test, then break again. A mutation tool
Testing names (Stryker, mutmut) may run instead, on the feature's files. Never leave a break in
place or commit mid-step; a run cut off → restore first.

## 6. Failures

- The test is wrong (import, selector, setup) → fix it; after two tries, list it as failing.
- The code breaks the spec → never touch the code or weaken the test. Reject the task that owns
  the code: a Rejection log line quoting the AC or BR and naming the test, the task back to
  `doing`, `Done` and `Now` in the header, a `done` roadmap row back to `doing`. G4 fails.

## 7. Gate G4

Write `context/reviews/<YYYY-MM-DD>-<NNN>-tests.md`: a trace table (spec item · TP rows · test
path and name · result · oracle verdict · break caught); tests written or strengthened and rows
added to the plan; what's owed to `verify-feature`, spec questions, possible drift, bugs
(path:line and the expectation). Result: **PASS** (every in-scope item has a passing test, no
Fitted or Weak verdict, no survivor, no bug), **FAIL**, or **WAIVED** with the reason.

Show the summary and ask: accept G4 (recommended on PASS), or hold. Accepted → a Task log line
in `tasks.md`: `YYYY-MM-DD · G4 <passed|waived> · <report file>`. Offer a commit of the tests and
`plan.md` (`test(NNN): …`, no AI attribution), its sha added to that line; never commit unasked.

## No spec

`uncommitted`, or on the base branch → `git diff --name-only --diff-filter=ACMR HEAD` plus
`git ls-files --others --exclude-standard`; a path → those files; else the branch since
`git merge-base <base> HEAD`. Drop what isn't testable code. More than 15 files → ask: logic and
API files first (recommended), all in batches, or a narrower set. Test what the code and its docs
show, by tools.md's strategy table; break each new test's target once; run. No gate and no
report: say the tests aren't traced to a spec. Code that looks wrong is listed, never fixed.

## Finish

User-facing text changed, `context/copy.md` exists and there's no copy check → offer one
([references/copy-guard.md](references/copy-guard.md)); a yes covers its test file.

```
G4 for feature NNN <name>: <PASS | FAIL | WAIVED>, <n> spec items, <t> tests (<w> written, <s> strengthened), <b> breaks caught.
Next: /clear, then <PASS or WAIVED: /pantoo:verify-feature NNN | bug: /pantoo:build-feature NNN | spec question: /pantoo:write-spec NNN | install: <command>>.
Heads-up: <only if real: bugs as path:line and the failed expectation; owed to verify-feature; survivors; possible drift>
Files: context/reviews/<file>, <test files>
```
