# Migrate an older context

Moves a project's existing context into the current layout (v3) without losing content. Migration
moves and merges; it doesn't fill gaps. Placeholders that were empty before stay empty, and the
intake resumes on them afterwards. A v1 context goes v1 → v2 → v3 in one approved plan.

## Before anything

1. `git status -- context CLAUDE.md AGENTS.md memory.md`. Uncommitted changes there: ask the
   developer to commit them first (recommended), so the migration is one reviewable diff.
2. Inventory the instruction sources: [inventory.md](inventory.md) steps 1 to 3. A team-owned
   file is never moved or edited, so who owns what decides the plan.
3. Show the plan as a table (old path → new path, and what merges where) and wait for approval.
   Ask first in the same message whether the kit can be committed here or stays local (as in
   [scaffold.md](scaffold.md) step 1), unless `.pantoo.json` already says.
4. Use `git mv` for renames so history follows the files (plain `mv` when untracked).
5. A v1 file that is still an unfilled template (only `{{…}}` and GUIDANCE, nothing the developer
   wrote) isn't merged: rename it, then replace its body with the current template.

## v1 → v2 (the Helpers `context-base` layout)

`<kit>/templates/manifest.json` → `v1` lists every rename.

**v1 files left in a v2 context** (the state script's `v1 files left`): move only those, by the
table below. A v1 file whose v2 file already exists merges into it, and is deleted once the merge
is approved. Then resume as the script's other lines say.

**Never filled** (every v1 file still the template, `CLAUDE.md` too): nothing to carry over. With
the developer's OK, `git rm` the v1 files, scaffold fresh ([scaffold.md](scaffold.md)), and run the
intake.

| v1 | v2 | How |
| --- | --- | --- |
| `project-overview.md`, `code-standards.md`, `security-rules.md`, `library-docs.md` | `overview.md`, `standards.md`, `security.md`, `libraries.md` | Rename. Add the current template's missing sections as placeholders; `standards.md` → Automations only for an automation project |
| No `security-rules.md` (set up before it existed) | `security.md` | Copy the template, then audit it as in [intake-existing.md](intake-existing.md) Phase 5 (`security.md` bullet), read-only. A secret ever committed → tell the developer at once: rotate it first |
| `ui-tokens.md`, `ui-rules.md`, `ui-registry.md` | `ui/tokens.md`, `ui/rules.md`, `ui/registry.md` | Rename |
| `build-plan.md` + `progress-tracker.md` | `roadmap.md` | Merge, below |
| `plans/<feature>.md` | `specs/NNN-<feature>.md` | Rename, numbered in build order. Add `Status: Approved` if built, `Draft` if not |
| `designs/`, `contracts.md`, `known-issues.md` | same | Keep |
| `README.md`, `intake-guide.md`, `intake-existing.md`, `CLAUDE.template.md` inside `context/` | — | Delete: kit scaffolding, now in the plugin. Keep any of them the developer edited into project content, and say so |
| `memory.md` (root) | `context/session.md` | Rewrite in save-session's format, delete `memory.md`. In `.gitignore`, replace the `memory.md` line with `context/session.md` |

**Roadmap merge.** Start from the `roadmap.md` template:

- **Status:** Now / Next from the tracker's Current Status. Depth tier: ask, recommending
  Prototype for unbuilt projects and Alpha for ones with screens shipped.
- **Principle:** from the build plan's principle line.
- **Slices:** one row per build-plan feature, in the same phases and numbers. Status from the
  tracker: checked → `done`, the current one → `doing`, the rest `todo`. Spec column links the
  migrated `specs/` file when one exists. Notes: one line.
- **Decisions and notes:** the tracker's "Decisions Made During Build", newest first.
- Per-feature detail longer than a line ("UI to build", "logic to wire") goes in a final section,
  `## Slice detail (from v1 build plan)`, verbatim, so nothing is lost. `plan-roadmap` trims it
  later.

**Path references.** `grep -rn` every old file name across `context/`, `CLAUDE.md`, `AGENTS.md`
and `.claude/`, and update each one. Files moved into `ui/` sit one level deeper: fix their
relative links (`../DESIGN.md` → `../../DESIGN.md`). Links to Helpers files outside the project
(`../add-security-rules.md`, the intake guides) point at nothing now: drop them.

**v1 `CLAUDE.md`** (the Helpers template, filled or not). Split it:

| v1 section | Goes to |
| --- | --- |
| Project name, Commands | `AGENTS.md` title; Commands → `constitution.md` → Commands |
| "Context: read before any work" | Dropped: `AGENTS.md` → Where things are covers it |
| Design: ownership table, rules, lint and export commands | `AGENTS.md` → the template's Design section, plus only what's specific to this project (the export command). Settings for the taste tool are dropped |
| Workflow per screen | Dropped. The skills carry the workflow: `/architect` → `write-spec`, `/imprint` → `capture-ui`, `/review` → `review-change`, `/recover` → `diagnose-problem`, `/remember` → `save-session`, progress-tracker updates → `sync-context` |
| Models: project specifics | `CLAUDE.md` → Models for this project |
| Compact instructions | `CLAUDE.md`, as is |
| Absolute paths into a v1 Helpers folder | Replace with the kit's equivalent or drop |
| Lines a kit rule already covers (no AI attribution in commits, model routing by phase) | Dropped: the rules load globally |

Then `CLAUDE.md` is the current template with those values in: `@AGENTS.md` first. Local mode: the
same content goes into `CLAUDE.local.md`, and the tracked `CLAUDE.md` is never touched.

**Leftovers from the "add to existing project" runbook** (local installs only): copies of the
old skills in `.claude/skills/{architect,imprint,review,recover,remember,find-docs}/` and a
`# >>> personal claude context` block in `.git/info/exclude`. After approval, delete the skill
copies and replace the block with the paths [scaffold.md](scaffold.md) step 4 lists for local mode.

A UI project also gets `context/copy.md`: [site-copy.md](site-copy.md). An automation project gets
`context/automations.md`: [automations.md](automations.md).

Then go on with v2 → v3.

## v2 → v3 (the constitution and feature folders)

Each row moves a section cut from one file into `constitution.md`, verbatim. Kit default text
that the v3 template already holds is dropped, never the developer's.

| v2 | v3 | How |
| --- | --- | --- |
| `architecture.md` → Stack | `constitution.md` → Stack | Move the rows; add each major version from the lockfile |
| `architecture.md` → System Boundaries | `constitution.md` → Structure | Move; split each row into Owns and Never |
| `AGENTS.md` → Commands | `constitution.md` → Commands | Move; add Lint when a script exists |
| `AGENTS.md` → Hard rules | `constitution.md` → Boundaries | Project rules to Always, Ask first or Never as they read. The two kit lines (scope, security.md) are in the template already. The section becomes the template's "Read `context/constitution.md` first" paragraph |
| `standards.md` → Engineering Mindset | `constitution.md` → Always | Only lines the developer added; the kit's defaults are dropped |
| `standards.md` → Code Stands on Its Own | — | Dropped: the template's Never holds it |
| `standards.md` → Testing | `constitution.md` → Testing | Move. `standards.md` gets Test Conventions, filled from one existing test file, or `{{TBD: no tests yet}}` |
| — | rest of `constitution.md` | Purpose, Errors and API format, Git, Inherited rules: `/pantoo:write-constitution` step 1, Inherited rules from the inventory |
| — | `specs/_template/`, `reviews/.gitkeep` | Copy from the templates |
| `specs/NNN-name.md` | same | Left in place, read as older specs. Nothing converts them |
| Kit-owned `CLAUDE.md` → Design | `AGENTS.md` → the template's Design section | Move, keeping the project's export command. Local: stays in `CLAUDE.local.md` |
| "Where things are" in the kit's `AGENTS.md`, `CLAUDE.md` or `CLAUDE.local.md` | the v3 template's table and lead line | Keep rows the project added (`contracts.md`, `known-issues.md`, `automations.md`) |

**Diff check, before calling it done:** `git diff` shows only lines removed from one file and
added to `constitution.md`, the kit defaults named above, and additions. Any other removed line
is a loss: put it back, and ask where it goes.

Then: `/pantoo:write-constitution` steps 2 and 3 (check, lock; recommend the lock). Record every
source ([inventory.md](inventory.md) step 4). Set `"layout": 3` in `.pantoo.json`, add
`YYYY-MM-DD · context migrated to layout 3` at the top of the roadmap's Decisions and notes, and
resume the intake (SKILL.md step 3) at the first file that still has placeholders.

## Security rules

When `context/security.md` has an older `Rules: vN` line than the kit's template (no line is v1).
The rules text is the kit's; the Project mapping is the project's. Only the first is replaced.

1. Show the plan in one message: the rules text replaced, the new mapping rows, the rules whose
   text was extended (v1 → v2: 5, 6, 8, 14, 18). Wait for approval.
2. Replace everything above `## Project mapping` with the template's, `Rules:` line included.
   Leave out the template's GUIDANCE lines when the project had already removed them. A trigger
   row or note the project added (not in the kit's text) is kept: name it and ask where it goes.
3. In the mapping, keep every row exactly as it is, with one exception: rule 18's name becomes
   "Security headers and production config". Append a row per new rule with How `not audited
   yet`, Where `—`, Status `todo`.
4. Tell the developer: the filled rows of the extended rules predate their new parts, and the new
   rows are unaudited; `/pantoo:review-change release` audits both. Add a `todo` slice or a
   `known-issues.md` entry for that audit only if they ask.

## Other instruction files

Found by the inventory in any mode; its owner decides the column. Their rules are prior developer
statements: the existing-project intake confirms each against the code.

| File | Team-owned | Personal (untracked, or a solo repo) |
| --- | --- | --- |
| Hand-written `CLAUDE.md` | Linked under Inherited rules. The kit's Claude notes go in `CLAUDE.local.md` | Sort each paragraph: description → `AGENTS.md`; commands and rules → `constitution.md`; conventions → `standards.md`; structure, invariants → `architecture.md`; security notes → `security.md`; Claude-only → stays. Show the mapping, get approval, then rewrite it as `@AGENTS.md` + the Claude-only part |
| Existing `AGENTS.md` | Linked. Agents still need "Read `context/constitution.md` first": ask the developer to add that one line as a team change; refused or local mode → it goes in `CLAUDE.local.md` | Its content rearranged into the template's sections; rules → `constitution.md`, longer detail → the matching `context/` file |
| `.cursorrules`, `.cursor/rules/`, `.windsurfrules`, `.clinerules`, copilot files | Linked; never edited | Harvest. Don't delete them: other tools read them. Recommend replacing the body with "Read AGENTS.md and the context/ files it lists", and ask |
| jsm layout: `docs/specs/`, `docs/scope/`, `docs/reviews/` | Linked, left in place | `context/specs/`, `context/roadmap.md`, `context/reviews/` |
| `.claude/rules/*.md`, ADRs, `CONTRIBUTING.md` | Linked | Folded into the matching file, or left and linked; ask |
| `.claude/skills/`, `agents/`, `commands/`, `.coda/` | Overlap check ([inventory.md](inventory.md) step 3) | Same |

## Later layouts

When the kit changes the layout, a `## vN → vN+1` section is added here with its renames, and
`manifest.json` → `layout` goes up. `npx pantoo-ai doctor` compares the project's `.pantoo.json`
layout with the kit's and points here. Content the developer wrote is never replaced by a newer
template: only structure moves.
