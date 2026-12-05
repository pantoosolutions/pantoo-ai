# {{PROJECT_NAME}}

{{ONE_LINE_DESCRIPTION}}

**Read `context/constitution.md` first.** It holds the commands, the boundaries (Always, Ask
first, Never) and the testing and git rules every change follows. While its status is `Draft`, no
plan gets approved.

A saved session in `context/session.md` → offer `/pantoo:save-session resume` before other work.

## Where things are

After the constitution, read `context/roadmap.md` → Status, then whatever the task touches.

| File | Holds |
| ---- | ----- |
| `context/constitution.md` | Stack, structure, commands, boundaries, testing, git, inherited team rules |
| `context/overview.md` | What this is, for whom, scope in and out |
| `context/architecture.md` | Data flows, data model, key patterns, invariants |
| `context/standards.md` | Code conventions with examples, env vars, approved dependencies |
| `context/security.md` | The security rules and when each applies |
| `context/libraries.md` | How this project uses each library |
| `context/roadmap.md` | Slices, depth tier, status, decisions |
| `context/specs/NNN-slug/` | One folder per feature: `spec.md` (what, why), `plan.md` (how), `tasks.md` (tasks, logs) |
| `context/specs/_template/` | The files a new feature folder starts from |
| `context/reviews/` | Verify and review reports |

A `context/specs/NNN-name.md` file is an older single-file spec: read it, don't write new ones.

<!-- UI projects only: keep the section below, otherwise delete it. -->

## Design

Read `DESIGN.md`, `PRODUCT.md`, `context/ui/tokens.md`, `context/ui/rules.md` and
`context/ui/registry.md` before any UI work. `DESIGN.md` owns every token value; if two files
disagree, it wins. Never invent a colour, font, size, spacing or radius that isn't in it.
Check the registry before building a component, and record new ones with `capture-ui`.
Write text users read to `context/copy.md` (variant, register, terms).
Which design tool runs at which step: `design-flow`.
After editing `DESIGN.md`: `npx -y -p @google/design.md designmd lint DESIGN.md`.
