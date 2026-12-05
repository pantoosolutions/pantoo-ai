---
name: check-drift
description: Compares a feature's code with its spec, plan and tasks in both directions. Finds code the spec never asked for (endpoints, fields, states, limits, files, dependencies, commits outside any task) and spec the code doesn't meet (ACs and rules with no code, accepted tasks with nothing built), plus crossed constitution boundaries. Each finding gets a class and a route under the golden rule (the spec wins, or the spec changes first), logged in tasks.md. Never edits application code. Use after a feature is built, when a test gate or review flags drift, after a constitution tightens, or when code changed outside the loop.
argument-hint: "[NNN | slice number] [NNN…]"
---

Recommended: Sonnet · medium; Sonnet · high for auth, payments, permissions or personal data.

**The golden rule:** the spec is the source of truth. Code never runs ahead of it, and when they
disagree, one of them changes: the code back to the spec, or the spec first, then the plan, then
the code. Nothing stays as two truths. This skill finds the disagreements and routes each one; it
never edits application code.

## 1. Find the feature

Arguments → those feature folders (a slice number → its roadmap Spec link). None → the roadmap's
**Now**. A slice whose spec is an older single file → `/pantoo:write-spec NN` makes its folder
first. Several features → one at a time, each with its own findings.

Read: the constitution; `spec.md`; `plan.md` (Files, Data model, Surface implementation, Value
sourcing, Amendments); `tasks.md` (statuses, Task log, Drift log); `known-issues.md` for the area.
Tasks not yet `accepted` are work in progress: skip their files unless code outside them touches
the same area.

## 2. Gather the code

- **The feature's commits:** the shas in the Task log, and every other commit since the first one
  that touches the plan's Files (`git log --format='%h %s' <first sha>^..HEAD -- <files>`). A
  commit no Task log line names (task, `fix` and `G4` lines all count) is a candidate: a hotfix,
  another agent, a change outside the loop.
- **Its files:** the plan's Files plus every file those commits changed, and uncommitted changes
  in them.
- More than about three files to map → a sub-agent if your agent has one, briefed to return the
  surface (routes, handlers, screens, commands), the data (schema, migrations, types, states), the
  dependencies added, and each branch on a constant, limit, role or error code, with path:line.
  Never the spec: it reports what the code does, you compare.

## 3. Compare

**Code ahead of the spec** (built, never asked for):

| Look for | Against |
| --- | --- |
| An endpoint, screen, command or state | spec → Surface and Data; plan → Surface implementation |
| A field, column, index or migration | spec → Data; plan → Data model |
| A limit, constant, default, role or error code | an AC, BR or NFR; plan → Value sourcing |
| A file | plan → Files |
| A dependency | `standards.md` → Dependencies, or constitution → Stack |
| Anything under spec → Out of scope | always drift |
| A commit outside any task | the task it should have been |

**Code behind the spec** (asked for, not built or built wrong):

| Look for | Against |
| --- | --- |
| An AC, BR or abuse case with no code path, or code that contradicts it | the code that should meet it |
| An accepted task whose files or checks aren't in the code | its Task log commit |
| A plan row (surface, field, file) with nothing built | the code |

**Boundaries:** a Never crossed, or an Ask-first done with no amendment or plan FLAG answered.

A finding needs evidence on both sides: path:line, and the spec, plan or constitution line it
breaks or lacks. A listed `intentional` known issue is not a finding.

## 4. Classify

For each finding, recommend a class with one line of why, and ask the developer to confirm or
change it. Several findings → one table, one answer per row.

| Class | Means | Route |
| --- | --- | --- |
| Code wrong | the spec is right; the code went past or against it | roll back: a fix task by `/pantoo:plan-feature NNN` (amend), naming the task it corrects, then `build-feature` |
| Spec incomplete | the code is right; the spec missed it | spec first: `/pantoo:write-spec NNN` (update, a DEC), then `plan-feature` amends, then a task if the code must change |
| Plan gap | the spec covers it; the plan didn't name the file, field or pattern | `/pantoo:plan-feature NNN` amends; no code change |
| Task wrong | an accepted task with nothing built, or built under another task | the task back to `doing` with a Rejection log line (`Done`, `Now`, a `done` roadmap row too); `build-feature` |

- A whole commit outside any task that the spec never asked for → offer `git revert <sha>` as the
  rollback (recommended when nothing depends on it); a revert is a commit, so ask first.
- "Leave both as they are" isn't a class. A developer who wants to keep unspecced code keeps it
  by specifying it: that's spec incomplete.
- A crossed Never is always code wrong, unless the developer amends the constitution first
  (`/pantoo:write-constitution`, amend).

## 5. Record

In `tasks.md` → Drift log, newest first, one line per finding:
`YYYY-MM-DD · <what, path:line> · <class> · <route: T-n | DEC-n, plan amended | reverted <sha>> · open`.

A finding already in the log as `open` → don't add it again: closed now (the fix accepted, the
DEC written, the revert committed) → set it `closed YYYY-MM-DD`; still there → leave it open and
list it again. Every run also adds a Task log line:
`YYYY-MM-DD · drift check <passed | n open> · <short sha>`, passed only with no `open` finding.

At Beta or GA with open findings, the slice can't be marked `done`. Offer a commit of `tasks.md`
(`docs(NNN): drift check`, no AI attribution); never commit unasked.

## Finish

Order the routes: spec updates first, then plan amendments, then fix tasks and reverts.

No open findings: check the Task log for the tier's earlier steps, each passing above (newer
than) the last `accepted` or `fix` line: `G4 passed` or `waived` (Beta, GA), `verify PASS`. A
missing one is next. All there: at GA, `review-change`; below GA, offer to mark the slice `done`
and move **Now** and **Next**.

```
Drift in feature NNN <name>: <n findings (c code wrong, s spec incomplete, p plan gap, t task wrong) | none>.
Next: /clear, then <the first route: /pantoo:write-spec NNN | /pantoo:plan-feature NNN | /pantoo:build-feature NNN | none, a step missing: /pantoo:write-tests NNN or /pantoo:verify-feature NNN | none, at GA: /pantoo:review-change NNN | none, below GA: mark the slice done>.
Heads-up: <only if real: a crossed Never; a revert waiting for a yes; findings still open from an earlier check>
File: context/specs/NNN-slug/tasks.md
```
