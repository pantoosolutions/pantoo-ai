---
name: sync-context
description: After a change lands, brings the shared context in line with the code (roadmap statuses, known issues, env vars, architecture lists) with surgical edits that add lines and never rewrite curated prose. Flags what it won't edit: stale specs, open drift, constitution changes and moved instruction sources. Use when a slice is done or merged, or when save-session lists items for shared context.
argument-hint: "[uncommitted]"
---

Recommended: smart · low.

## 1. Scope

- `git fetch --quiet`; behind the base branch → say pull first (a teammate may have synced already).
- The change: on a feature branch, everything since `git merge-base <base> HEAD` plus uncommitted
  work; on the base branch, or with `uncommitted`, the working tree. Use `--name-status`: added,
  modified and deleted each matter.
- Read `context/session.md` → **For shared context**, if it exists.
- `<kit>` is `${CLAUDE_PLUGIN_ROOT}`, or if that's still a variable, two folders above this SKILL.md.
- `<state.mjs>` is `<kit>/skills/start-project/scripts/state.mjs`. Run
  `node "<state.mjs>"` in the project root and read its "instruction sources" lines. Flag them
  (below) even when there's nothing to sync; never re-read a source here.
- Code and manifests are the sources. Docs, tests and lockfiles are context, not changes. Nothing
  left and no session items → "nothing to sync"; stop.

## 2. Update, line by line

Re-read each file right before editing it. Idempotent: a fact already there in any wording isn't
added again, so a second run on the same change makes no edits.

| File | What sync-context may change |
| --- | --- |
| `context/roadmap.md` | Status cells, from evidence. `done` only when the tier's chain ran (below) or on the developer's word, and then Now and Next too. Lines in Decisions and notes from session items |
| `AGENTS.md` | A row in Where things are for a new context file |
| `context/known-issues.md` | An issue the diff fixed → `fixed`. A new issue with a real `path:line` → a summary row and its block |
| `context/standards.md` | The Environment Variables table: a new variable and where it's read |
| `context/architecture.md` | The routes, modules or tables it lists, when the diff adds or removes one |
| `.pantoo.json` | A new secret the change reads → an entry in `secrets` (`name`, and `env` or `file`), by name only, never a value |

The tier's chain after `build-feature` (the slice's `[tier]`, else the roadmap's): every task
`accepted`, then these `tasks.md` → Task log lines, each above (newer than) the last `accepted`
or `fix` line. Prototype: none. Alpha: `verify PASS`. Beta: `G4 passed` or `waived`,
`verify PASS`, `drift check passed`. GA: Beta's, `review passed` and `pr written`.

Flag, don't edit:

- `context/constitution.md`, always: a command added or renamed, or a change to its Stack →
  `/pantoo:write-constitution amend <the change>`.
- An instruction source the state script lists as changed, removed or not recorded →
  `/pantoo:start-project` (re-read sources).
- A new dependency missing from `standards.md` → Dependencies (approved list) or from `libraries.md`:
  the developer adds it, or `write-spec` if it was a real choice.
- A new framework or motion library → its row in
  `<kit>/skills/start-project/references/catalog.md`: name the pick and its
  install command, for the developer to approve. A second motion library breaks the invariant.
- A spec the code now contradicts → `/pantoo:check-drift NNN`, which routes it to the spec or
  the plan.
- Every `open` line in a `tasks.md` → Drift log, listed with its route.
- Every older `Assumed` spec → decision debt, `/pantoo:write-spec NNN` to ratify.
- Anything that would rewrite curated prose, reorder slices or add slices (`plan-roadmap`) → listed
  for the developer.

Once session items are in the shared files, set **For shared context** in `session.md` to "none".

## Finish

```
Context synced: <N edits in M files | everything already current>.
Next: <commit the context changes | the first flagged item's command>.
Heads-up: <only if real: contradicted specs, open drift, Assumed specs, a constitution amendment, moved instruction sources, dependencies to approve, conflicts>
Files: <the files edited>
```
