---
name: write-docs
description: Writes a PR description, a changelog entry, release notes, a blameless postmortem or a feature's process record (gates, decisions, rejections, findings) from the real record (commits, diff, specs, reviews, and the developer's account of an incident), never from memory. Opens or updates a PR with gh only after showing the text and asking. Use before opening a PR, when releasing, after an incident, and as the last step of a GA slice.
argument-hint: "pr | changelog | release-note | postmortem | record [NNN]"
---

Recommended: smart · low; smart · medium for a postmortem.

Every sentence traces to a commit, a diff hunk, a spec, a review or a fact the developer gave. Never
invent a change, a cause or a timeline entry. Pitch each document at the people who act on it.

## 1. Type

An argument → that type. Otherwise infer one and ask, recommending it: a branch ahead of the base →
`pr`; a version just tagged → `release-note`; a `diagnose-problem` fix for something users hit →
`postmortem`; otherwise `changelog`.

| Type | Source | Reader | Lands in |
| --- | --- | --- | --- |
| `pr` | the branch's commits and diff against the base | reviewers | the chat; `gh pr create` or `gh pr edit` on a yes |
| `changelog` | the merged or branch change | developers | `CHANGELOG.md`, under the unreleased section |
| `release-note` | a tag range | end users | `docs/releases/<version>.md` |
| `postmortem` | the incident, as told by the developer, plus the fix | the team | `docs/postmortems/<YYYY-MM-DD>-<slug>.md` |
| `record` | one feature folder, its reports in `context/reviews/`, the constitution's Status and Amendments | the team, and later anyone asking for evidence | `context/specs/NNN-slug/record.md` |

A project that already keeps these somewhere else → follow it.

## 2. Gather

- Base: `main` if it exists, else `master`. `git log --oneline <base>..HEAD` and
  `git diff --stat <base>...HEAD`, then read the diff itself. More than ~25 files → a read-only
  search sub-agent (Claude Code: `Explore`) summarises it by area first, if your agent has one.
- The why: the feature folder's `spec.md` and `plan.md` (an older single-file spec: down to
  `## Record`), its reports in `context/reviews/`, and the roadmap's Decisions and notes for the
  slice. `pr` takes Testing from the latest `-tests.md` and `-verify.md` reports.
- `record`: the folder from the argument, else the roadmap's **Now**. Read all its files, every
  `context/reviews/` report named for it, and `constitution.md` → Status and Amendments. A
  slice with no folder has no record: say so and stop.
- `release-note`: `git tag --sort=-creatordate`; the range is the last two tags. No tags → ask for the
  version and the range; never guess.
- `postmortem`: ask for what git can't hold, in one batch: what broke, when (with timezone), who was
  affected and how, how it was detected, what fixed it. Missing answers stay `{{TBD}}`.
- `pr`: `gh` installed, a remote (`git remote`), and an open PR (`gh pr view --json number`) decide
  between create, edit, or chat only.

## 3. Write

Read only the matching section of [references/templates.md](references/templates.md).

- `record`: every line ends with the file or log line it came from. A gate with nothing on file
  says "not run"; never infer a pass from the code or from a later gate. An existing `record.md`
  is regenerated from the folder, not appended to.
- `changelog`: match the file's existing format; Keep a Changelog only for a new file. Add, never
  rewrite released entries.
- No mention of Claude or any AI, and no attribution line, in PR text or commits.
- `pr`: show the full title and body in the chat first. Then ask before `gh pr create` or
  `gh pr edit`, and before any push; never push or open a PR unasked.

## Finish

`pr` for a feature folder → a `tasks.md` Task log line: `YYYY-MM-DD · pr written · <PR #N | chat>`.
GA slice after `pr` → offer the record (recommended): write it as `record`, in this session.
Then, or after a `record` that closes the chain, offer to mark the slice `done` and move **Now**
and **Next**, only when the Task log shows `G4 passed` or `waived`, `verify PASS`,
`drift check passed`, `review passed` and `pr written`, all above the last `accepted` or `fix`
line; else Next is the first missing step. `record` runs on request at any tier.

```
<Type> written: <PR #N created | PR #N updated | text below | path>.
Next: <the obvious one: the first missing gate's command | open the PR | write the record | commit the changelog or record | mark the slice done | share the postmortem>.
Heads-up: <only if real: {{TBD}} facts missing from a postmortem, gates not run, commits with no clear purpose>
File: <path, or "chat only">
```
