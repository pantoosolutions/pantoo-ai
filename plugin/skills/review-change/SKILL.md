---
name: review-change
description: A fresh-model code review of a branch or an uncommitted change, in three layers. Spec compliance (is it what the spec and plan say), tests (do they prove it), quality (constitution, architecture, standards, design, security, error handling). Runs on a different model than wrote the code, writes ranked findings to context/reviews/ and fixes nothing. Use before a PR, and for every slice at GA tier.
argument-hint: "[NNN | slice number | uncommitted | release | with <model>]"
---

Recommended: smart · low for this session. The review itself runs in the `deep-reviewer` agent.

## 1. Scope

- Base: `main` if it exists, else `master`. On the base branch, or with `uncommitted` → the working
  tree (`git diff HEAD` plus untracked files). Otherwise the branch since
  `git merge-base <base> HEAD`, uncommitted work included.
- Nothing changed → say so and stop.
- The spec: the feature folder or slice in the argument (a slice number → its roadmap Spec link),
  else the roadmap's **Now**, else a spec the branch name or the diff points to. A folder or an
  older single file (`specs/NNN-name.md`). None → review against the context files alone, and say
  so.
- **Sensitive** if the diff touches auth, payments, permissions, uploads, migrations or secrets, or
  anything a client will see.

## 2. Pick a reviewer that didn't write the code

A model reviewing its own output shares its blind spots. Ask once which tier wrote most of the
code, recommending this session's (work handed to `implementer` was smart).

| Author | Reviewer |
| --- | --- |
| smart or fast | `deep-reviewer` on its default, deep |
| deep | `deep-reviewer` on smart (Claude Code: `model: sonnet`) |

Never the author's model, never fast. `with <model>` overrides the table unless it names the
author. Claude Code: Fable wrote it → the default (Opus); Opus wrote a sensitive change → also
offer Fable as the reviewer; it bills to usage credits, so only on an explicit yes. Say the
choice in one line before starting.

## 3. Review

Spawn the reviewer with the base, the diff command, the changed files, the spec (the folder, or the
older file read down to `## Record`) and this brief. No sub-agents → review here only if this is a
new session on the reviewer's tier that didn't write the code; else say which tier to start one on,
and stop.

> Review in three layers and tag each finding with its layer.
> 1. **Spec compliance:** every user story, acceptance criterion, business rule, abuse case and
>    NFR in `spec.md` is built the way `plan.md` says, and nothing was built that they don't ask
>    for. Read `tasks.md` → Drift log and confirm whether each `open` finding still stands; don't
>    redo the drift check. No feature folder → the older spec's acceptance criteria, or the
>    slice's Notes: each one built, nothing unasked.
> 2. **Tests:** read the latest `context/reviews/*-<NNN>-tests.md`. Everything
>    `constitution.md` → Testing → Must have a test names is covered; each expected value traces to
>    an AC or BR, not to what the code returns today; flag weak assertions (presence, truthiness,
>    a bare call or snapshot where the spec states a value).
> 3. **Quality:** `constitution.md` → Boundaries (a crossed Never is a blocker) and Inherited
>    rules; `architecture.md` boundaries and invariants; `standards.md` conventions and approved
>    dependencies; existing patterns reused, not duplicated; no pattern copied that
>    `known-issues.md` lists as a mistake; UI against `DESIGN.md` and `context/ui/registry.md`, with
>    no invented tokens; the `security.md` rules the diff triggers; errors handled; loading, empty
>    and error states; edge cases.
> Also read the slice's latest `context/reviews/*-verify.md` → Fragile but passing, if there is one.
> Run this over the diff (`<base>` is `HEAD` for the working tree), and search each untracked code
> file for the same pattern:
> `git diff --no-ext-diff --src-prefix=a/ --dst-prefix=b/ -U0 <base> -- . ':(exclude)*.md' ':(exclude)context' ':(exclude).pantoo.json' ':(exclude)skills-lock.json' ':(exclude).claude' ':(exclude).impeccable' ':(exclude).impeccable-live' ':(exclude,glob)**/.taste-skill/**' | awk '/^\+\+\+ /{f=substr($(0),7);next} /^@@/{split($(3),h,",");n=substr(h[1],2)+0;next} /^\+/{print f":"n": "substr($(0),2);n++}' | grep -E 'relative\(|relpath\(|join\(|process\.exit\(|context/'`
> Open each hit and report it only when it's one of these (Quality layer):
> - **Paths:** a `relative()`, `relpath()` or `join()` result compared with a `/` literal, or
>   printed, without turning `\` into `/`. Follow the value: the literal may be lines away.
> - **Exit:** `process.exit()` in a script while a request, stream or other work may be pending.
> - **Context:** code that reads `context/`, or a comment that cites a path in it.
> An automation project (`.pantoo.json` → `kind: "automation"`): for each workflow or agent the diff
> touches, check it against its `context/automations.md` entry (Quality layer). It reaches only the
> tools and credentials listed, with no wider access; every approval point is still in the path;
> nothing on its Never list is now possible; prompts sit in versioned files and model IDs in the one
> config; an exported workflow holds no credential value. An entry the diff made stale is a finding.
> `security.md` rule 25 always applies.
> End with a verdict: approve, approve with nits, changes requested, or blocked.

With `release`, add: "Release pass: check every rule in `security.md`, the extended parts of a
rule included. For each Project mapping row that is `todo` or `partial`, say what the code does
now, with `path`, so the mapping can be updated."

Text users read changed → also proofread it, following
[references/proofread.md](references/proofread.md): a second spawn that sees the strings, not the
diff.

## 4. Report

The reviewer can't write files, so you write its findings to
`context/reviews/<YYYY-MM-DD>-<NNN with a feature folder, else NN, else branch>-review.md`, most severe first, under one header
line: verdict, reviewer model, `base..head`, spec folder (or file), constitution version.
Proofread findings rank with the rest, tagged Copy. The reviewer failed or returned nothing → say
so and offer to re-run; never write an empty or invented review.

Then stop and fix nothing until the developer picks what to fix. A finding they call intentional is
marked `accepted` in the report, and goes into `known-issues.md` if it's a lasting deviation.
In a feature folder, a picked fix whose task is already `accepted` → that task back to `doing`,
with a Rejection log line quoting the spec, plan or constitution line it broke, `Done` and `Now`
in the header, and a `done` roadmap row back to `doing`; no task covers it →
`/pantoo:plan-feature NNN` first. Once picked, add a Task log line:
`YYYY-MM-DD · review <passed|held> · <report file>`, passed only with no open blocker and no
picked fix.
After a release pass, offer to update the `security.md` Project mapping rows the reviewer settled
with evidence (How, Where, Status); write them once the developer agrees.

```
Review <feature NNN | slice NN | branch>: <verdict>, <B> blockers, <H> high (reviewed by <model>).
Next: <a blocker or a picked fix: /pantoo:build-feature NNN, /pantoo:plan-feature NNN when no task covers it, or /pantoo:diagnose-problem | an earlier step of the tier's chain with no pass since the last `accepted` or `fix` line: its command | GA: /pantoo:write-docs pr | mark the slice done>.
Heads-up: <each blocker as path:line and one line>
File: context/reviews/<file>
```
