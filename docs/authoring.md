# Authoring skills

- **Names are verb-noun** (`build-feature`), so they say what they do and never clash with
  built-ins (`/review`, `/init`) or other kits.
- **Every line must change behavior.** If deleting a line wouldn't change what Claude does, delete it.
- **One recommended option per question.** Ask, recommend, and let the user override.
- **State lives in files, not chat.** Read from and write to `context/`; end with a hand-off that
  suggests `/clear` so the next skill starts from disk.
- **The completion summary has a fixed shape:** headline, the next command, a heads-up only if
  there is a real one, a pointer to the file written.
- **Rare and long goes to `references/`** (or `modes/`), read only when its trigger hits.
  `SKILL.md` stands alone otherwise.
- **State a recommended tier · effort in one line** (`Recommended: deep · high`). Suggest, never
  pin (D14). Tiers are deep, smart and fast; `CLAUDE.md` maps them to Claude models.
- **Write for any coding agent (D45).** Say what to do, not which tool does it: "ask the
  developer", "search the code". Claude Code specifics go in an aside, "(Claude Code: `/model
  opus`)", so the step still reads without it.
- **Every sub-agent hand-off has a fallback** for agents that can't run one: do it inline, or,
  where the point is a second model (`deep-reviewer`), say what session to start instead.
- **Find kit files through `<kit>`.** Define it once per `SKILL.md` that needs it, with the exact
  line `check-skills.mjs` holds (`KIT_LINE`). Read the project's own copy of a template first.
- **Every hook's rule is also a template line** (constitution or `AGENTS.md`), named in the hook
  script's `// Mirror:` header. Hooks are extras; the rule must hold without them.
- **Nothing specific to one company or variant.** A variant's changes belong in its export script.
- **Check before committing:** `npm run check`. Budgets: `SKILL.md` ≤ 120 lines, each `references/` or `modes/` file ≤ 200.
  - Skills: `name` equals the folder and is verb-noun, `description` set, no `model:` or `allowed-tools:`, a `Recommended:` line.
  - Relative markdown links resolve.
  - No machine-specific paths in `plugin/`, `rules/`, `agents-user/`, `docs/`.
  - Agent `name` equals the filename; `package.json` and `plugin.json` versions match; `hooks.json` parses and its script paths exist.
  - Agent-agnostic: the Recommended line names a tier; no model name or `Explore` outside a
    "Claude Code:" aside; `${CLAUDE_PLUGIN_ROOT}` only in the `<kit>` line; every hook script's
    Mirror text exists in its template.
