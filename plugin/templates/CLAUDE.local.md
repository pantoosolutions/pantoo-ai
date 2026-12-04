# {{PROJECT_NAME}}: personal context

This file, `context/` and `.pantoo.json` are local to this clone (listed in `.git/info/exclude`),
never committed. The tracked `CLAUDE.md`, `AGENTS.md` and `.claude/rules/` are the team's rules
and win over anything here. Outside those local files, change only what the task is meant to
change for the team.

## Where things are

Read `context/constitution.md` first: the boundaries every change follows, with the team's
files linked under Inherited rules. While its status is `Draft`, no plan gets approved. Then
`context/roadmap.md` → Status, then whatever the task touches.

| File | Holds |
| ---- | ----- |
| `context/constitution.md` | Stack, structure, commands, boundaries, testing, git, inherited team rules |
| `context/overview.md` | What this is, for whom, scope in and out |
| `context/architecture.md` | Data flows, data model, key patterns, invariants |
| `context/standards.md` | Code conventions with examples, env vars, approved dependencies |
| `context/security.md` | The security rules and when each applies |
| `context/libraries.md` | How this project uses each library |
| `context/roadmap.md` | Slices, depth tier, status, decisions |
| `context/known-issues.md` | Debt and deviations; read before copying a pattern |
| `context/specs/NNN-slug/` | One folder per feature: `spec.md` (what, why), `plan.md` (how), `tasks.md` (tasks, logs) |
| `context/specs/_template/` | The files a new feature folder starts from |
| `context/reviews/` | Verify and review reports |

A `context/specs/NNN-name.md` file is an older single-file spec: read it, don't write new ones.

## Compact instructions

When compacting, keep: the current task and its spec or plan path, decisions made and why, files
changed, failing checks with their exact errors, and open questions. Drop exploration output and
superseded attempts.

## Exceptions to global rules

Relaxed for this project only. Everything not listed here still applies.

| Global rule | Allowed here | Why |
| ----------- | ------------ | --- |
{{EXCEPTIONS}}

<!-- UI projects only: keep the section below, otherwise delete it. -->

## Design

Read `context/ui/tokens.md`, `context/ui/rules.md` and `context/ui/registry.md` before any UI
work, plus `DESIGN.md` and `PRODUCT.md` if they exist. Match the screens already built; don't
restyle screens the task didn't touch. Record new components with `capture-ui`.
Write text users read to `context/copy.md` (variant, register, terms).
Which design tool runs at which step: `design-flow`.
