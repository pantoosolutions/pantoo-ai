---
name: start-project
description: Sets up a project's context/ and runs its intake — an interview for a new project, a code survey for an existing one, or a migration from an older context layout or other agents' instruction files. Use when starting a project, adding the kit to an existing repo, or when context/ still has {{placeholders}}.
argument-hint: "[new | existing | migrate]"
---

Recommended: deep · high. The intake decides scope, stack and invariants; a weak read here
propagates into every later session.

## 1. Read the state (change nothing)

`<kit>` is `${CLAUDE_PLUGIN_ROOT}`, or if that's still a variable, two folders above this SKILL.md.
`<state.mjs>` is `<kit>/skills/start-project/scripts/state.mjs`. Run
`node "<state.mjs>"` in the project root first. It prints the context layout (v3 is current), the
constitution's status, the security rules versions, the placeholder lines, the instruction sources
not yet in the inventory or changed since it was taken, a missing `copy.md` or `automations.md`,
and a `mode`. Use it; never re-derive these by grep. Then read:

- `.pantoo.json`: the choices `npx pantoo-ai new` saved (kind, ui, existing, multiSurface, local).
- Code: a package manifest, `src/`, `app/`, or similar.
- Placeholder lines: `{{TBD: …}}` is a recorded unknown and `{{ ` with a space is code, not a
  placeholder; text about a placeholder check isn't one either.

Pick the mode from the first row that matches (the script's `mode` is that row; confirm its
placeholder lines before `resume`). Tell the user the mode in one line and why, and go on unless
they object. An argument (`new`, `existing`, `migrate`) overrides the table.

| State | Mode |
| --- | --- |
| v1 or v2 `context/`, v1 files left, or `memory.md` from the old `remember` skill | **migrate**: [references/migrate.md](references/migrate.md), then resume |
| v3 with older security rules | **update rules**: [migrate.md](references/migrate.md) → Security rules, then resume or finish |
| v3 with placeholders left | **resume**: continue the intake at the first phase whose file still has them; `not recorded` sources mean Phase 0's inventory is unfinished |
| v3, sources not recorded, changed or removed | **re-read sources**: [references/inventory.md](references/inventory.md) → Re-read sources |
| v3, UI without `context/copy.md` or automation without `context/automations.md` | **add copy**: [references/site-copy.md](references/site-copy.md), or **add automations**: [references/automations.md](references/automations.md); then finish |
| v3, constitution `Draft` | **lock constitution**: say so, and point to `/pantoo:write-constitution` |
| v3, nothing left | Done already. Say so, and point to `/pantoo:plan-roadmap` |
| No `context/`, code present | scaffold (step 2), then **existing**: [references/intake-existing.md](references/intake-existing.md) |
| No `context/`, no code | scaffold (step 2), then **new**: [references/intake-new.md](references/intake-new.md) |

## 2. Scaffold (only when `context/` is missing)

Follow [references/scaffold.md](references/scaffold.md).

## 3. Run the intake

Read the mode's reference file and follow it. These rules hold in every mode:

- **Write only** `context/`, the kit's own `AGENTS.md` and `CLAUDE.md` (`CLAUDE.local.md` when
  local), `.pantoo.json`, step 2's other files, and approved permissions (Exceptions, below) and
  skill installs ([catalog.md](references/catalog.md)). Code is read-only; fixes go to
  `known-issues.md`.
- **Every instruction source is inventoried** ([references/inventory.md](references/inventory.md)),
  in Phase 0 of an intake and before a migration. A team-owned file is never moved, copied or
  edited: the constitution links it, and a conflict with the kit goes to the developer, team's
  rule recommended. Local mode: never edit a tracked file at all.
- **One topic at a time,** a batch of three to five questions at most, each with a recommended
  answer. Never write a guess in the voice of a fact; an unanswered unknown is
  `{{TBD: what blocks it}}`.
- **Confirm each phase's files before the next.** Each confirmed phase is on disk, so the intake
  survives `/clear`: when the session gets long, suggest `/pantoo:save-session save`, `/clear`,
  then `/pantoo:start-project` again, which resumes at the first unfinished phase.
- **Delete scaffolding as you go:** every `{{…}}` replaced, every `> 🧭 GUIDANCE:` line removed
  once its section is written.
- **A survey the developer skips** (`known-issues.md` still the template, after a migration or on
  request): replace the file's Summary and Issues with one line, `Survey skipped <YYYY-MM-DD>:
  <reason>. Issues are added as found; /pantoo:start-project existing runs the survey.`, keep the
  Summary table's header with no rows, drop the GUIDANCE lines, and add the same line to the roadmap's Decisions and notes. No placeholder is
  left, so no skill flags the file again.
- **UI projects:** after the product phase, when `PRODUCT.md` / `DESIGN.md` don't exist, stop and
  hand off to `/pantoo:design-flow` (brief, look), then resume at the design phase.
  `DESIGN.md` then owns every token value and `context/ui/tokens.md` only maps it.

While `{{EXCEPTIONS}}` is in `CLAUDE.md` or `CLAUDE.local.md`, ask about relaxing a global rule
after the phases: [references/exceptions.md](references/exceptions.md). A no deletes the section.

Last, fill `AGENTS.md` (the one-line description) and the high-risk paths in `CLAUDE.md`.

## 4. Finish

1. Run the state script again: no placeholder lines, no `not recorded:` line, and the
   constitution `Locked` (or `Draft` because the developer declined the lock). `grep -rn
   'GUIDANCE' context AGENTS.md CLAUDE.md` shows only `context/roadmap.md` and `specs/_template/`.
2. `.pantoo.json` says `"layout": 3`.
3. Summary, in this shape:

```
Intake done: <one line on what the project is>.
Next: /clear, then /pantoo:plan-roadmap to order the work into slices (/pantoo:write-constitution
first if it's still Draft).
Heads-up: <only if real: the TBDs that block building, a leaked secret to rotate, a blocker
from known-issues.md, a conflict with a team file the developer left open>
Files: context/ (+ AGENTS.md, CLAUDE.md). Commit them so teammates get the same context.
```

Not local: the commit also takes what `npx pantoo-ai new` added (`.pantoo.json`,
`.claude/settings.json`, `.claude/skills/<companion>/`, `skills-lock.json`), so teammates get the
same plugin and design companions.

When local, replace the last line with: "Files: context/, CLAUDE.local.md (local, not committed;
back them up now and then)".
