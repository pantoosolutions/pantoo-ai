---
name: plan-roadmap
description: Orders a project's work into slices in context/roadmap.md (build order, depth tier, which slices need a spec first) and keeps it current as slices ship. Run bare on a filled roadmap, it says where things stand and what's next. Use after start-project, after a slice ships, or to add one slice.
argument-hint: "[replan | <slice to add>]"
---

Recommended: Opus · high to plan or replan. The bare status readout is fine on Sonnet · low.

## Pick the mode

Read `context/roadmap.md`. No `context/`, or `context/overview.md` still has `{{…}}` placeholders →
stop and point to `/pantoo:start-project`.

| State | Mode |
| --- | --- |
| Roadmap has `{{…}}` placeholders, or a `## Slice detail (from v1 build plan)` section | **plan** |
| Filled, no argument | **status**; offer replan if it finds drift |
| Argument `replan` | **replan** |
| Any other argument | **add** that one slice |

Say the mode in one line and go on.

## Rules for every mode

- The roadmap is shared. Re-read it right before writing and edit cells, rows and lines; never
  rewrite the file. Never delete a row: an out-of-scope slice becomes `dropped`.
- A slice is one page or one cohesive unit, small enough to build and verify in one sitting, and
  builds only on slices before it. Split anything that spans unrelated screens.
- **Spec column:** every slice that changes behaviour gets a feature folder: `needed` until
  `write-spec` creates it, then the link. Blank only for a slice with no behaviour change (copy, a
  version bump, config). A slice that would need two specs is two slices.
- **Notes** is the slice's done-when seed: one line of observable outcomes, about 25 words at
  most ("filter the list, the URL reflects it, empty and error states render"). The reason for the
  slice goes in Decisions and notes, not the cell. `write-spec` grows it into acceptance criteria.
  A slice whose tier differs from the project's starts its Notes with the tier: `[GA] …`.
- No build tasks in the roadmap; they live in the feature folder's `tasks.md`.
- One topic at a time, up to four questions a batch, each with your recommended answer.

## plan

1. Read `context/overview.md` (MVP, scope in and out), `architecture.md`, `security.md` → Project
   mapping (its `todo` rows), `known-issues.md` if present, and `.pantoo.json` (kind, ui).
2. **Principle.** Recommend one with a one-line why for this product, then read only its section
   of [references/approaches.md](references/approaches.md) and slice the way it says: tracer bullet
   (the default for production work), skateboard, UI-first with mock data (prototype grade; say
   so), or journey. Write it as the Principle line.
3. **Gaps the intake skipped.** Ask only those that apply to this product and aren't settled in
   `overview.md`: SEO, analytics and error monitoring, an accessibility target, languages, legal
   (cookie consent, privacy, terms). Each yes becomes a slice or a line in a slice's Notes.
4. **Slices.** Foundations first, as their own slices: scaffold and tooling, data model, the app
   shell and `DESIGN.md` for UI projects, auth when the product needs it. Then feature slices in
   the order the principle sets, then a last phase, `Later`, for deferred nice-to-haves.
   - Existing project: no foundation slices for what exists, and no rows for shipped areas.
     `known-issues.md` blockers and highs become `Phase 0: Fix first`; set those issues to `scheduled`.
   - Security `todo` rows go into the slice they belong to, or one hardening slice.
5. **Depth tier.** Recommend the project default from the risk: throwaway or personal →
   Prototype; internal tool or low risk → Alpha; a real product → Beta; payments, auth with
   personal data, compliance, or a team codebase → GA. The tier sets what runs after
   `build-feature`: Prototype nothing; Alpha `verify-feature`; Beta `write-tests`,
   `verify-feature`, `check-drift`; GA Beta's chain, then `review-change` and `write-docs` (the
   PR and the process record). It never skips the spec of a slice that changes behaviour.
6. Write it: Status (tier; Now = first slice; Next = second), Principle, phases, slices numbered
   `01`, `02`… with status `todo`. Delete every `{{…}}` and `> 🧭 GUIDANCE:` line. A migrated v1
   roadmap: fold `## Slice detail` into each slice's Notes and spec seeds; show what would be lost
   and ask before deleting the section.
7. Show the slice list and ask for changes before finishing.

## status (bare run)

Change nothing. Report:

- Branch, and ahead/behind its remote after `git fetch --quiet` (skip if not a repo).
- Counts by status. For each `doing` slice with a feature folder: G1 (`spec.md` Status), G2
  (`plan.md` and `tasks.md` Status), `Done x / N` and `Now` from the `tasks.md` header, the
  latest `G4` line in its Task log, the count of `open` Drift log lines, and its latest reports in
  `context/reviews/` (`<date>-<NNN>-tests.md`, `-verify.md`, `-review.md`). An older single-file
  spec: its first unchecked Build plan task and the `<date>-<NN>-…` reports.
- Decision debt: a constitution still `Draft` (G0) first, then every older spec with
  `Status: Assumed`.
- Drift: code, specs or reports for work no slice covers; a `doing` slice with no commits in two weeks.
- Next, first match: constitution `Draft` → `/pantoo:write-constitution`. Else the lowest-numbered
  `doing` slice, or with none the first `todo`: Spec `needed` → `/pantoo:write-spec NN`; spec
  `Approved` (Prototype: drafted) with no approved plan → `/pantoo:plan-feature NNN`; tasks left,
  or a blank Spec → `/pantoo:build-feature`; every task `accepted` → the first step of the
  tier's chain (plan step 5) with no pass in the Task log above (newer than) the last `accepted`
  or `fix` line: `G4 passed` or `waived`, `verify PASS`, `drift check passed`, `review passed`,
  `pr written`. Its newest line is `verify FAIL` → `/pantoo:diagnose-problem NNN`; open drift →
  the finding's route. Prototype, or every step passed → mark the slice `done`.

## replan

1. Reconcile statuses from evidence (code, reports, specs). Never mark `done` what you can't confirm.
2. Enrol build feedback: `open` Drift log lines, open review findings and older specs'
   `## Follow-up` items that no task or slice covers become `todo` rows, Spec set by the column
   rule. A finding inside a shipped feature stays with its folder: list its route instead.
3. Reorder what isn't built; foundations stay first. Risk changed (payments or auth arrived) →
   recommend the tier again.
4. Update Now and Next.

## add

Re-read the roadmap. A slice already there at any status gets its Notes sharpened, not a twin.
Otherwise take the next free number, place it in order, set Spec by the column rule, and inherit the
tier unless the developer says otherwise.

## Finish

```
Roadmap <planned | current | replanned | slice NN added>: <N slices in M phases, tier; or what changed>.
Next: /clear, then <the command status would pick as Next>.
Heads-up: <only if real: decision debt, drift, a blocker>
File: context/roadmap.md
```
