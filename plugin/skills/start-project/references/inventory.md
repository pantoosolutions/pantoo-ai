# Inventory: every instruction source, accounted for

Instruction sources are what people or other agents wrote to tell an agent how to work here:
`CLAUDE.md`, `AGENTS.md` and their nested copies, `.claude/rules`, `skills`, `agents`,
`commands`, `.coda/`, `.cursor/rules`, copilot and other agents' files, ADR and spec folders,
`CONTRIBUTING.md`, the developer's own notes. The state script finds them; the inventory in
`.pantoo.json` → `inherited` says, for each, whose it is and where it's referenced now. Nothing is
lost and nothing the team owns is rewritten.

Run it in Phase 0 of an intake, before a migration, and in the **re-read sources** mode.

## 1. List

`node "<state.mjs>" --sources` prints the table. Add what the script can't see and the developer
mentions: notes outside the repo, a wiki page, a doc in another folder. Each is a source too;
record it under the path they give.

## 2. Ask whose each one is

One message, the table with your reading per row, each to confirm or correct:

- **team**: tracked by git and the repo has other committers (`git shortlog -sn | head`). The
  default for tracked files.
- **personal**: untracked, or the developer says it's theirs alone.
- **kit**: written by this kit (the scaffold records these itself).

A solo repo (one committer, or the developer says so) has no team: its tracked files are
**personal**, and may be folded into `context/` with approval.

## 3. Decide where each goes

| Owner | What happens | `goesTo` |
| --- | --- | --- |
| team | **Never moved, copied or edited.** One row in the constitution's Inherited rules: path, owner, what it covers | `constitution.md → Inherited rules` |
| personal, instructions | Folded into the matching `context/` file (migrate.md → Other instruction files), after the developer approves the mapping | the files it went to |
| personal, notes to keep | Left where it is; linked from the `context/` file it informs, or read once and dropped | `left: <why>` |
| kit | Nothing | `kit file` |

Then read every team and personal source in full, and compare it with the kit's defaults and the
constitution draft:

- **Conflict** (the team says tabs, the constitution says spaces; a team rule allows what a
  Never forbids): show both lines and ask, recommending the team's. The team wins unless the
  developer decides otherwise. Record the call in Inherited rules → Conflict and call.
- **Overlap**: a team skill, agent or command that does a kit skill's job (a team `review` vs
  `review-change`, a team `commit` command vs the git rules). Ask which one runs, recommending the
  team's. Record the answer as a constitution line the builder can check, under Always:
  "Code review uses `.claude/skills/review/`, not review-change." An agent without hooks still
  follows it, because every skill reads the constitution first.
- **Nothing new**: a source that only repeats what the constitution says is still linked (team)
  or recorded (personal); it isn't copied.

## 4. Record, and check 100%

For each source, once its destination exists on disk:
`node "<state.mjs>" --record <path> <team|personal|kit> "<goesTo>"`.

The intake doesn't finish while the state script prints a `not recorded:` line. Show the final
`--sources` table to the developer: every row read, with its destination.

## Re-read sources

The state script's `changed since read:`, `removed:` or `not recorded:` lines, on a finished
intake (`doctor` reports the same).

- **Changed**: show the change (`git diff <commit> -- <path>` from the `--sources` table; for an
  untracked file, read it again against what its destination says). New or changed rules go
  through steps 3 and 4: a new conflict or overlap is asked; a change to the constitution goes
  through `/pantoo:write-constitution amend`. Then `--record` it again.
- **Removed**: drop its Inherited rules row and any line that cites it (that's an amendment when
  the constitution is Locked), then `--forget <path>`.
- **Not recorded**: a new source; steps 2 to 4 for it.

Finish with: `Sources re-read: <what changed, and what it changed in context/>.`
