# Scaffold (only when `context/` is missing)

Do what `npx pantoo-ai new` does, from `${CLAUDE_PLUGIN_ROOT}/templates/`:

1. Ask in one message, each with your recommended answer: project kind (`web-app`, `marketing`,
   `brand`, `pitch`, `mobile`, `backend`, `automation`); several apps sharing a schema or API (an
   app and its web dashboard; default no); keep the kit out of git (recommend yes only when
   tracked `CLAUDE.md`/`AGENTS.md` exist and the user can't commit kit files to this repo).
2. Copy each file in `manifest.json` → `files` whose rule applies: `always`; `shared` unless
   local; `local` if local; `existing` if there is code; `multi-surface`; `ui` unless the kind is
   `backend` or `automation`; `automation` for that kind. **Never overwrite a file that exists.**
3. In the copies: replace `{{PROJECT_NAME}}`. In `CLAUDE.md` / `CLAUDE.local.md`, delete the
   `<!-- UI projects only … -->` line, and for `backend` and `automation` everything after it too.
4. Not local: add `context/session.md`, `.env*` and `!.env.example` to `.gitignore`, and merge
   `templates/claude-settings.json` into `.claude/settings.json` (keep every existing key). Write
   refused → show that JSON to add. Local: append each path in `manifest.json` → `kitPaths` to
   `$(git rev-parse --git-path info/exclude)`, with a leading `/` on the `root` ones, leaving out
   any path that is tracked, then `.env*`, `!.env.example`. Any other `.env*` tracked → say its
   values need rotating (rule 2).
5. Write `.pantoo.json`: `{ "layout": 3, "name", "kind", "ui", "existing", "multiSurface",
   "local", "shared", "companions": [] }`. `shared`: `true` only if step 4 wrote the settings.
6. Record each of `AGENTS.md`, `CLAUDE.md`, `CLAUDE.local.md` that step 2 wrote, so the inventory
   doesn't ask whose it is: `node "<state.mjs>" --record <file> kit "kit file"`.
