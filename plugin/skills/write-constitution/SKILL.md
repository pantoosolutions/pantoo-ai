---
name: write-constitution
description: Drafts, checks, locks and amends context/constitution.md, the rules every change follows (stack, structure, commands, boundaries in Always / Ask first / Never, testing, errors, git, inherited team rules). Locking it is gate G0; no plan is approved before. Use after start-project, when a plan stops on a Draft constitution, or to change a rule.
argument-hint: "[lock | amend <the change>]"
---

Recommended: deep · high. Every later gate checks work against this file, so a vague rule spreads.

Writes `context/constitution.md` and one roadmap line. Writes no code and never edits a file the
team owns.

## 0. Pick the mode

- `amend …`, or the file says `Locked` → **Amend** (step 4).
- Missing, or still holds `{{…}}` → **Draft** (step 1), then Check and Lock.
- `Draft` and filled, or `lock` → **Check** (step 2), then Lock. Nothing locks without a Check.

## 1. Draft

Missing file: start from `<kit>/templates/context/constitution.md`. Fill it from evidence; ask only
what evidence can't settle.
`<kit>` is `${CLAUDE_PLUGIN_ROOT}`, or if that's still a variable, two folders above this SKILL.md.

- **Stack:** versions from the manifests and lockfiles (`package.json`, `pyproject.toml`,
  `go.mod`, …), never from memory. New project: `architecture.md` and the intake.
- **Structure:** the top-level folders that exist, or that `architecture.md`'s tree plans.
- **Commands:** the scripts that exist. A command nobody ran is a guess: Check runs them.
- **Boundaries:** the template defaults, plus project lines from the old AGENTS.md Hard rules,
  CLAUDE.md's Exceptions table, the paths `security.md` → Project mapping marks high-risk (auth,
  payments, personal data), and each rule a kit hook enforces (the AI-credit line goes when the
  developer turned `commit_guard` off).
- **Testing, errors, git:** the test setup present, the error shape in the code, the commit style
  in `git log -20`, and CI config.
- **Inherited rules:** every instruction file the team owns: `CLAUDE.md` and `AGENTS.md` the
  kit didn't write, `.claude/rules/`, `.claude/skills/`, `.claude/agents/`, `.cursor/rules/`,
  copilot instructions, `CONTRIBUTING.md`, ADR folders, `.coda/`. One row each. Link; never
  copy, move or edit it. The inventory (`.pantoo.json` → `inherited`, rows with owner `team`)
  lists them once start-project has run; a team file it misses goes back to start-project.

One line per rule. Detail that needs examples stays in `standards.md` or `security.md`; the line
points there.

Then ask, up to four questions a batch, each with your recommended answer:

1. What the project must protect, if `overview.md` doesn't say (the Purpose line).
2. "What would you never let an agent do here?" and "What should it always ask about?" Propose
   lines from the risky paths you found.
3. The coverage bar and what must have a test, if the code doesn't show it.
4. Anything the evidence left open (branching, merge method).

## 2. Check

Read the whole file and report every finding in these groups, each with a recommended fix:

1. **Ambiguous:** a line two builders could read two ways: no checkable verb ("keep it clean",
   "follow best practices", "be careful with"), a "should", a size with no number. Rewrite it so
   a reviewer could say pass or fail, or delete it.
2. **Conflicts:** two lines that disagree, a line against `standards.md`, `security.md` or
   `architecture.md`, or against an inherited file. Each needs the developer's call; the team's
   file wins by default. Record the call in Inherited rules.
3. **Security gaps:** a `security.md` trigger this project hits (database, auth, payments,
   uploads, AI calls) with no Ask first or Never line covering it; no secrets line; no
   dependency line.
4. **Testing gaps:** no test command, no "must have a test" scope, no line saying expected
   results come from the spec.
5. **Mechanics:** `{{…}}` left, a stack row with no version, over 150 lines. Run the test and
   build commands once: a command that doesn't exist blocks the lock; one that runs and fails
   doesn't, and its failures go to `known-issues.md`.

At Beta or GA (the roadmap's tier), offer a second read by a sub-agent on a different model if
your agent can run one, briefed to hunt for lines a builder would read two ways. Recommend it at
GA. Ask it on its own, never in the same question as the lock.

Apply the fixes the developer accepts.

## 3. Lock (G0)

Lock only with no `{{…}}`, no ambiguous line, every conflict called and every command present.
Show the Boundaries section and the Stack table, and ask: lock, or change something. On yes:

- `Status: Locked v1 · YYYY-MM-DD · <git user.name>`, and the Amendments line
  `YYYY-MM-DD · v1 · locked · <who>`.
- Roadmap → Decisions and notes, at the top: `YYYY-MM-DD · constitution v1 locked`.

## 4. Amend

A rule changes after the lock: the developer asks, or another skill got an Ask-first answer that
changes the Stack or a boundary.

1. Show the old and the new line; ask to confirm. Tightening (a new Never or Ask first, a
   stricter bar) gets a warning: code already built may break it.
2. Edit only those lines. Bump the version in Status (v1 → v2); add the Amendments line
   `YYYY-MM-DD · v2 · <what changed and why> · <who>` at the top.
3. List the feature folders in `context/specs/` with tasks not yet accepted whose `plan.md` names
   an older version: their constitution check reruns in `plan-feature`. After tightening,
   recommend `check-drift` on the shipped features the line touches.

## Finish

```
Constitution <drafted | locked v1 | amended to vN>: <the change in one line>.
Next: /clear, then <the roadmap's next slice: /pantoo:write-spec NN | /pantoo:plan-roadmap>.
Heads-up: <only if real: a failing command, a call left open, plans to re-check>
File: context/constitution.md
```
