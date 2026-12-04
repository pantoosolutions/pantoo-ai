# Constitution: {{PROJECT_NAME}}

Status: Draft

> 🧭 GUIDANCE: Drafted by `start-project`, checked and locked by `write-constitution`. The rules
> every change follows, read first in every session, so keep it under 150 lines: conventions
> with examples go in standards.md, security rules in security.md, the data model in
> architecture.md. No plan is approved while Status is Draft. Locked reads
> `Status: Locked v1 · YYYY-MM-DD · <who>`. Replace every `{{...}}`, delete every GUIDANCE line.

## Purpose

{{ONE_OR_TWO_SENTENCES: what the project is for, and the outcome every change must protect}}

## Stack

> 🧭 GUIDANCE: Major versions pinned. A plan that needs anything not listed asks first, and
> the answer becomes a row here and an amendment.

| Layer | Tool and version | Why |
| --- | --- | --- |
| {{LAYER}} | {{TOOL vN}} | {{WHY}} |

## Structure

> 🧭 GUIDANCE: Top-level folders only. New code goes in the folder that owns it.

| Folder | Owns | Never |
| --- | --- | --- |
| `{{FOLDER}}/` | {{WHAT_IT_OWNS}} | {{WHAT_IT_MUST_NOT_DO}} |

## Commands

- Dev: `{{DEV_COMMAND}}`
- Build / typecheck: `{{BUILD_COMMAND}}`
- Test: `{{TEST_COMMAND}}`
- Lint: `{{LINT_COMMAND}}`

## Boundaries

> 🧭 GUIDANCE: The defaults suit most projects; edit, delete or add with the developer. One
> checkable rule per line. A rule from an inherited team file is linked under Inherited rules,
> not copied here.

### Always

- Read the feature's `spec.md`, `plan.md` and current task in `tasks.md` before writing code.
- Build only what the current task names. Log anything else you notice in `tasks.md`; don't fix it.
- Check `context/security.md` when a task hits one of its triggers.
- Run the test and build commands before calling a task done, and show the output.
- {{PROJECT_RULE}}

### Ask first

- Add, remove or upgrade a dependency.
- Change the database schema or write a migration.
- Change a public contract (API, CLI, file format, event) beyond what the spec says.
- Touch auth, permissions, payments or secrets outside what the current task names.
- Delete files or data, or rewrite git history.
- Change this file, CI or deploy config.
- {{PROJECT_RULE}}

### Never

- Build behaviour the spec doesn't describe. A missing case goes into the spec first, then the
  plan and tasks, then the code.
- Change a test's expected result to make it pass, unless the spec changed first.
- Turn off a test, lint rule or check to get green.
- Commit secrets, keys or real personal data.
- Make code, tests or build scripts read `context/`, or cite spec paths in comments. The code
  stands on its own.
- Credit an AI tool in a commit, PR or code comment.
- {{PROJECT_RULE}}

## Testing

- Unit / integration: {{FRAMEWORK}}, files at `{{PATH_PATTERN}}`, run with `{{COMMAND}}`
- End to end: {{TOOL, PATH and COMMAND, or "none"}}
- Must have a test: {{e.g. every business rule, every money or permission path}}
- Expected results come from the spec (AC-n, BR-n), never from what the code returns today.
- Coverage bar: {{e.g. 80% of lines in src/domain, or "none"}}

## Errors and API format

> 🧭 GUIDANCE: The format only; how errors are caught and logged, with examples, is in
> standards.md. Delete the API lines when the project has no API.

- Users see: {{e.g. a plain message, never a stack trace or internal ID}}
- Logged: {{e.g. the cause, with the request ID}}
- Error body: `{{e.g. { "error": { "code": "...", "message": "..." } }}}`
- API: {{e.g. REST under /api/v1, JSON, ISO 8601 dates, cursor pagination}}

## Git

- Branch: {{e.g. feat/NNN-slug from main}}
- Commits: {{e.g. Conventional Commits}}, one per accepted task, naming it (`T3`).
- Merge: {{e.g. a PR with green checks, squash}}

## Inherited rules

> 🧭 GUIDANCE: Files the team owns: their CLAUDE.md, AGENTS.md, rules, skills, ADRs,
> CONTRIBUTING. Linked, never moved or rewritten. When one conflicts with a line above, the
> team's file wins unless the developer decides otherwise; record the call. Delete the section
> when there are none.

| File | Owner | Covers | Conflict and call |
| --- | --- | --- | --- |
| `{{PATH}}` | {{TEAM_OR_PERSON}} | {{WHAT_IT_COVERS}} | {{none, or "<rule> vs <line>: team wins, YYYY-MM-DD"}} |

## Amendments

_Newest first: `YYYY-MM-DD · vN · <what changed> · <who>`._
