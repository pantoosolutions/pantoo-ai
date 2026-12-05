---
name: write-spec
description: Writes a feature's spec.md (what and why only: problem, users, success metrics, user stories with AC-n, Given/When/Then business rules, NFRs, abuse cases, data, surface, out of scope, decision log) in context/specs/NNN-slug/, through a clarify loop and a final validation, ending at gate G1. Also updates an approved spec when the code proves it incomplete, and ratifies an older Assumed spec. Use before planning a slice, or when a build or drift check finds the spec is wrong.
argument-hint: "<slice number | feature | NNN to update>"
---

Recommended: deep · high. Every later file is built from the spec, so a gap here spreads.

Writes `spec.md` and, on approval, a few roadmap lines. No libraries, files or code: the how is
`plan-feature`'s.

## 1. Find the feature

- **Gate G0:** `context/constitution.md` must say `Locked`. Draft or missing → stop:
  `/pantoo:write-constitution`.
- A slice number or name → its roadmap row; the Notes seed the stories. No argument → the first
  `todo` slice without a spec. A number with a folder already → **Update** (step 6).
- List `context/specs/`: folders `NNN-slug/` and older single files `NNN-name.md`. Read the title
  and Status of each that looks related. An older spec on the same topic holds decisions already
  made: carry them as DEC entries citing it. An older `Assumed` spec → **Ratify** (step 7).
- Read what the feature touches: `overview.md` (users, scope), the constitution, `architecture.md`
  (data model, invariants), `security.md` → When to check, `known-issues.md` for the area.
- `git fetch --quiet`; behind the base branch → say pull first (a teammate may have specced it).

## 2. First draft

New folder `context/specs/NNN-slug/`: the next free number across folders and files (three
digits), a kebab-case slug of five words or fewer. Re-list right before creating; never reuse a
number. Copy `context/specs/_template/spec.md` (missing: `<kit>/templates/context/specs/_template/
spec.md`).
`<kit>` is `${CLAUDE_PLUGIN_ROOT}`, or if that's still a variable, two folders above this SKILL.md.

Fill every section you can from the slice and the context files. What they don't settle is a
`TBD: <what decides it>`. Keep only the sections that apply. Abuse cases are required when the
feature touches auth, payments, personal data, uploads or AI calls: propose them yourself (another
user's ID, a replayed request, a price or quota bypass, two requests at once, an injected prompt),
each stopped by an AC or a BR.

## 3. Clarify loop

Find what two builders would read differently, and ask. One category at a time, up to four
questions a batch:

1. **Data and integrity:** required fields, uniqueness, limits, what happens to related data.
2. **Behaviour and errors:** empty, failure and edge cases; what the user sees.
3. **Performance and limits:** sizes, speed, rate, volume the feature must handle.
4. **Security and privacy:** who reads and writes what; what's logged; what's kept.
5. **Scope edges:** what's in, what's explicitly out.

Each question says why it matters (what breaks if it's left open), gives the two readings as a
concrete example, and recommends an answer. Write each answer into the spec at once: a rule
becomes a BR with real values, an outcome an AC. A choice between real options gets a DEC entry.
When the developer names a library or a table, that's the how: keep it as a DEC entry marked
`for the plan`, unless it's a product constraint.

Stop when no category has a question left that changes what gets built.

## 4. Final validation

Check, and fix or ask about each failure:

- Every AC is observable and passes or fails on its own. Every story has an AC for its failure case.
- Every BR is Given/When/Then with concrete values, never "valid" or "reasonable".
- Every story reaches a Surface row; every Surface row serves a story.
- Every abuse case names the AC or BR that stops it. Success metrics have a number or a check.
- Nothing contradicts the constitution. A surface that needs something its Stack lacks is a
  flag for `plan-feature`, noted in the decision log.
- **Could a builder start without assuming anything?** List what they'd have to assume. Each is
  a question now, or a `TBD`. A `TBD` the build needs blocks approval.

At Beta or GA (the slice's `[tier]`, else the roadmap's), offer a read by a sub-agent on a
different model if your agent can run one, briefed to list the assumptions a builder would make.
Recommend it at GA. Ask it on its own, never with the approval.

## 5. Gate G1

**Prototype:** skip the gate. The spec stays `Draft`; `plan-feature` approves spec, plan and
tasks together. Otherwise show the Problem, the stories with their ACs, the business rules and
Out of scope, and ask: approve, or change something. Edit and ask again until approved:
`Status: Approved YYYY-MM-DD · <git user.name>`.

On approval, add lines; never rewrite prose:

- Roadmap: the slice's Spec cell → a link to the folder; its Notes → the done-when outcomes; at
  the top of Decisions and notes, `YYYY-MM-DD · slice NN · spec NNN approved`.
- An older spec this one replaces: its status → `Superseded by NNN`.

## 6. Update

The code or a drift check showed the spec is incomplete or wrong. The spec changes first, then the
plan, then the code.

1. Show the gap and the change it needs (a new AC or BR, a changed rule). Ask to confirm.
2. Edit only those parts; add a DEC entry with the date and the reason (`drift: <what>`).
3. A non-Prototype spec goes through G1 again for the changed parts.
4. Next is `/pantoo:plan-feature NNN` to amend the plan and add tasks. Never patch code here.

## 7. Ratify an older Assumed spec

Read its Owed decision, Assumption built on and Code area, then run steps 2–5 anchored to what was
built. The new folder supersedes it either way. The assumption was wrong → say plainly that the
code built on it must be redone, and the plan's tasks will include that.

## Finish

```
Spec NNN <approved | drafted for Prototype | updated | ratifies NNN>: <the feature in one line>.
Next: /clear, then /pantoo:plan-feature NNN.
Heads-up: <only if real: a TBD left, a constitution flag, code to redo>
File: context/specs/NNN-slug/spec.md
```
