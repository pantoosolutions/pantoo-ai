---
name: plan-feature
description: Turns an approved spec into plan.md (architecture, constitution check, files, data model, surface, value sourcing, security, test plan with expected results from the spec, assumptions) and tasks.md (small tasks with files, ACs, tests, estimate, dependencies, phase checkpoints), then runs a feasibility review and gate G2. Also amends both when the spec or the constitution changes. Use after write-spec, or when build-feature or a drift check needs a re-plan.
argument-hint: "<NNN | slice number>"
---

Recommended: deep · high. Every task is built from this plan, so a gap here is built in.

Writes `plan.md` and `tasks.md` in the feature folder, and one roadmap line. Writes no code.

## 1. Gates

- The feature folder `context/specs/NNN-slug/` from the argument (a slice number → its roadmap
  Spec link). No folder → `/pantoo:write-spec <slice>`.
- **G0:** the constitution says `Locked`, else stop: `/pantoo:write-constitution`.
- **G1:** `spec.md` says `Approved`. At Prototype tier (the slice's `[tier]`, else the roadmap's)
  `Draft` is fine: G2 approves all three files. A `TBD:` the build needs → stop:
  `/pantoo:write-spec NNN`.
- `plan.md` already `Approved` → **Amend** (step 7).

## 2. Read

The whole spec; the constitution; from `architecture.md` the data model, key patterns and
invariants; `standards.md`; `libraries.md`; the `security.md` rules the spec's surface triggers;
`known-issues.md` for the area; for UI, `DESIGN.md` and `context/ui/registry.md`. Then the code
the feature touches: search first, read only what you need. More than about three files to
survey → a sub-agent if your agent has one. A library API you'd write from memory → look up the
current docs first (`docs-researcher` if your agent has one, else the library's docs).

## 3. Write plan.md

Copy `context/specs/_template/plan.md` into the folder and fill it. Keep only the sections that
apply.

- **Architecture:** the shape in a few sentences and one Mermaid diagram. Reuse the project's
  patterns; a new one needs a reason the existing ones can't serve.
- **Constitution check:** every library, pattern and boundary the plan touches, against the
  Stack and Boundaries. Anything not allowed is a FLAG: ask the developer now (Ask first, with a
  recommended alternative inside the rules). Yes → amend the constitution as
  `write-constitution` step 4 does, then mark the row ok. No → change the plan.
- **Files:** every file created or changed, each owned by the folder the constitution's Structure
  gives it, each tracing to a story or rule.
- **Value sourcing:** every value the ACs produce, store or show, and its source. No source →
  it's a spec gap: stop, `/pantoo:write-spec NNN`.
- **Test plan:** at least one row per AC and BR, one per abuse case, a measurable one per NFR.
  The Expected column quotes or derives from the spec, never from running code. Levels follow
  the constitution's Testing.
- **Assumptions:** everything the plan takes as true that the spec and constitution don't say.

## 4. Write tasks.md

Copy `context/specs/_template/tasks.md` and break the plan into tasks:

- Each touches fewer than 5 files, takes 15–45 minutes, and has 2–5 checks that pass or fail on
  their own. Bigger → split it.
- Each names the ACs or BRs it covers, its TP rows, its files and its dependencies. Tests for a
  task are written in it or in the task before it (Prototype: optional).
- Order: foundations (schema, config) first, then one vertical slice at a time, so each phase
  ends with something that runs. A Checkpoint after each phase says what to try end to end.
- A task that changes a README or public docs when the surface changes.

## 5. Feasibility review

Check, and fix every failure before showing anything:

1. **Constitution:** no FLAG open; no secret in an example; errors follow its format.
2. **Spec coverage:** every story has files; every AC and BR has a task and a TP row; the surface
   matches the spec's exactly; nothing from Out of scope is planned.
3. **Soundness:** each file has one owner; no circular dependency between modules; every
   invariant in `architecture.md` still holds.
4. **Task quality:** size limits met; every check is pass or fail; no task relies on something no
   earlier task builds.
5. **Order:** dependencies explicit, none circular, foundations first.

At Beta or GA, offer a read by a sub-agent on a different model if your agent can run one, briefed
to find tasks a builder couldn't finish without guessing. Recommend it at GA. Ask it on its own,
never with the approval.

## 6. Gate G2

Show the architecture paragraph and diagram, the constitution flags and how each was settled, the
open assumptions, the test-plan count per AC and BR, and the task list (titles, estimates, total).
At Prototype, show the spec's stories and ACs first. Ask: approve, or change something. Each
assumption is confirmed or sent back to the spec. On approval:

- `plan.md` and `tasks.md`: `Status: Approved YYYY-MM-DD · <git user.name>`. At Prototype,
  `spec.md` too.
- Roadmap: the slice's Status → `doing`; at the top of Decisions and notes,
  `YYYY-MM-DD · slice NN · plan NNN approved, <n> tasks`.

## 7. Amend

The spec changed (a drift DEC), the constitution changed, or a rejected task showed the plan was
wrong.

1. Edit only the parts affected; add an Amendments line with the date and the reason.
2. Tasks: never renumber and never edit an accepted task. New work gets the next T number; code to
   redo gets a new task that names the one it replaces.
3. Run step 5 on what changed, then G2 for the changed parts only.

## Finish

```
Plan NNN <approved | amended>: <n> tasks in <n> phases, about <total time>.
Next: /clear, then /pantoo:build-feature NNN.
Heads-up: <only if real: an assumption sent to the spec, a constitution amendment, code to redo>
File: context/specs/NNN-slug/plan.md, tasks.md
```
