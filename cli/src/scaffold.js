import fs from 'node:fs';
import path from 'node:path';
import { appendLines, excludeLocal, readIfExists, readJson, writeFile, writeJson } from './files.js';
import { kitRoot } from './paths.js';
import { mergeSettings } from './settings.js';
import { git as runGit } from './spawn.js';
import { listSources, sourceHash } from '../../plugin/skills/start-project/scripts/state.mjs';

export const templatesDir = path.join(kitRoot, 'plugin', 'templates');
export const MANIFEST = readJson(path.join(templatesDir, 'manifest.json'), null);
export const PROJECT_FILE = '.pantoo.json';
// Security rule 2: env files stay out of git from the first commit, except the example.
export const ENV_IGNORE = ['.env*', '!.env.example'];
// One block: the negation only works after `.env*`, so a file that already has `!.env.example`
// above a missing `.env*` gets both lines again, in order. False when nothing was added.
export function ignoreEnv(file, header) {
  const text = readIfExists(file) ?? '';
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const star = lines.lastIndexOf('.env*');
  if (star !== -1 && lines.lastIndexOf('!.env.example') > star) return false;
  writeFile(file, `${text}${text && !text.endsWith('\n') ? '\n' : ''}${text ? '\n' : ''}${header}\n${ENV_IGNORE.join('\n')}\n`);
  return true;
}

// Project kinds and the ui-ux-pro-max companions each one gets (PLAN.md 4b).
export const KINDS = {
  'web-app': { label: 'Web app, dashboard, SaaS', ui: true, companions: ['design-system'] },
  marketing: { label: 'Marketing site, landing', ui: true, companions: ['brand', 'banner-design'] },
  brand: { label: 'Brand or identity work', ui: true, companions: ['brand', 'design'] },
  pitch: { label: 'Pitch or presentation', ui: true, companions: ['slides'] },
  mobile: { label: 'Mobile app: iOS, Android, cross-platform', ui: true, companions: ['design-system'] },
  backend: { label: 'API, CLI, backend only', ui: false, companions: [] },
  automation: { label: 'AI assistant, agents, workflow automation', ui: false, companions: [] },
};

const CODE_MARKERS = [
  'package.json', 'pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml', 'Gemfile',
  'composer.json', 'pom.xml', 'build.gradle', 'pubspec.yaml', 'src', 'app', 'lib',
];

const exists = (dir, rel) => fs.existsSync(path.join(dir, rel));

function git(dir, args) {
  const r = runGit(dir, args);
  return r.ok ? r.out.trim() : null;
}

export const isTracked = (dir, rel) => Boolean(git(dir, ['ls-files', '--', rel]));

// What is already in the folder, so `new` never writes over it.
export function detect(dir) {
  const v1 = Object.keys(MANIFEST.v1).filter((rel) => rel.startsWith('context/') && exists(dir, rel));
  // A layout 2 context has a roadmap and no constitution.
  const v2 = exists(dir, 'context/roadmap.md') && !exists(dir, 'context/constitution.md');
  // `init --scope project` can write .pantoo.json before `new` has run: no layout, not set up.
  const record = readJson(path.join(dir, PROJECT_FILE), null);
  return {
    project: record?.layout ? record : null,
    init: record?.init ?? null,
    v1,
    v2,
    hasCode: CODE_MARKERS.some((m) => exists(dir, m)),
    // Instructions written by people or other agents; start-project inventories them.
    other: listSources(dir, record ?? {}),
    tracked: ['CLAUDE.md', 'AGENTS.md'].filter((rel) => isTracked(dir, rel)),
    isRepo: git(dir, ['rev-parse', '--git-dir']) !== null,
  };
}

function applies(rule, choices) {
  if (rule === 'always') return true;
  if (rule === 'shared') return !choices.local;
  if (rule === 'local') return choices.local;
  if (rule === 'existing') return choices.existing;
  if (rule === 'multi-surface') return choices.multiSurface;
  if (rule === 'ui') return choices.ui;
  if (rule === 'automation') return choices.kind === 'automation';
  return false;
}

// Template text for this project: name filled in, the UI-only tail kept or dropped.
function render(rel, choices) {
  let text = fs.readFileSync(path.join(templatesDir, rel), 'utf8');
  if (!rel.endsWith('.md')) return text;
  text = text.replaceAll('{{PROJECT_NAME}}', choices.name);
  const marker = text.indexOf('<!-- UI projects only');
  if (marker !== -1) {
    text = choices.ui
      ? text.slice(0, marker) + text.slice(text.indexOf('\n', marker) + 2)
      : `${text.slice(0, marker).trimEnd()}\n`;
  }
  if (rel === 'AGENTS.md' && choices.existing) {
    text = text.replace(
      '| `context/specs/NNN-slug/`',
      '| `context/known-issues.md` | Debt and deviations; read before copying a pattern |\n| `context/specs/NNN-slug/`',
    );
  }
  if ((rel === 'AGENTS.md' || rel === 'CLAUDE.local.md') && choices.kind === 'automation') {
    text = text.replace(
      '| `context/specs/NNN-slug/`',
      '| `context/automations.md` | Each workflow and agent: steps, tools, approvals, tests |\n| `context/specs/NNN-slug/`',
    );
  }
  return text;
}

export { excludeLocal };

// --local: every kit path (MANIFEST.kitPaths) that git doesn't track goes in .git/info/exclude.
// Used by `new --local` and `move import`. Returns true when lines were added.
export function excludeKitPaths(dir) {
  const rel = git(dir, ['rev-parse', '--git-path', 'info/exclude']);
  if (!rel) throw new Error('--local needs a git repo (it hides the files in .git/info/exclude).');
  // An `any-depth` path gets no leading slash, so git matches it in any folder.
  const paths = Object.entries(MANIFEST.kitPaths).map(([p, depth]) => (depth === 'root' ? `/${p}` : p));
  const lines = paths.filter((p) => !isTracked(dir, p.replace(/^\/|\/$/g, '')));
  return appendLines(path.resolve(dir, rel), '# pantoo-ai: local only, never commit', lines);
}

// --local: keeps the companion folders and the lock file out of git too.
export const hideCompanions = (dir, names) => excludeLocal(dir, [...names.map((n) => `/.claude/skills/${n}/`), '/skills-lock.json']);

// LF on every OS, whatever a machine's core.autocrlf says. A project's own file is never touched.
// Not for --local: the file only works for a team once it's committed.
function writeAttributes(dir, existing) {
  const what = '.gitattributes';
  if (exists(dir, what)) return { what, status: 'kept', note: 'already there' };
  writeFile(path.join(dir, what), fs.readFileSync(path.join(templatesDir, 'gitattributes'), 'utf8'));
  return { what, status: 'added', note: existing ? 'if git already holds CRLF files, run `git add --renormalize .`' : '' };
}

// Writes the current context layout into `dir`. Returns [{ what, status, note }].
export function scaffold(dir, choices) {
  const results = [];
  const found = detect(dir);
  // An older context/ is migrated by start-project, which needs the old files intact.
  const skipContext = found.v1.length > 0 || found.v2;
  const inherited = {};

  for (const [rel, rule] of Object.entries(MANIFEST.files)) {
    if (!applies(rule, choices)) continue;
    if (skipContext && (rel.startsWith('context/') || rel === 'AGENTS.md' || rel === 'CLAUDE.md')) continue;
    if (exists(dir, rel)) {
      results.push({ what: rel, status: 'kept', note: 'already there; start-project folds it in' });
      continue;
    }
    writeFile(path.join(dir, rel), render(rel, choices));
    results.push({ what: rel, status: 'added' });
    // The kit wrote it, so start-project's inventory doesn't ask whose it is.
    if (!rel.startsWith('context/') && rel.endsWith('.md')) inherited[rel] = { owner: 'kit', goesTo: 'kit file', hash: sourceHash(dir, rel) };
  }
  if (skipContext) results.push({ what: 'context/', status: 'kept', note: `v${found.v2 ? 2 : 1} layout; run /pantoo:start-project to migrate` });

  if (choices.local) {
    if (!found.isRepo) throw new Error('--local needs a git repo (it hides the files in .git/info/exclude).');
    const added = excludeKitPaths(dir);
    const secrets = ignoreEnv(path.resolve(dir, git(dir, ['rev-parse', '--git-path', 'info/exclude'])), '# pantoo-ai: env files (security rule 2)');
    results.push({ what: '.git/info/exclude', status: added || secrets ? 'updated' : 'unchanged' });
  } else {
    // No leading slash on `.taste-skill/`: taste may build in a folder below the root.
    const ignored = ['context/session.md', ...(choices.ui ? ['.taste-skill/'] : [])];
    const added = appendLines(path.join(dir, '.gitignore'), '# pantoo-ai: per-person state', ignored);
    const secrets = ignoreEnv(path.join(dir, '.gitignore'), '# pantoo-ai: env files (security rule 2)');
    results.push({ what: '.gitignore', status: added || secrets ? 'updated' : 'unchanged' });
    results.push(writeAttributes(dir, choices.existing));
  }

  if (choices.share && !choices.local) {
    const snippet = readJson(path.join(kitRoot, 'settings', 'settings-snippet.json'), {});
    const merged = mergeSettings(path.join(dir, '.claude', 'settings.json'), {
      extraKnownMarketplaces: snippet.extraKnownMarketplaces,
      enabledPlugins: snippet.enabledPlugins,
    });
    results.push({ what: '.claude/settings.json', status: merged.added.length ? `merged: ${merged.added.join(', ')}` : 'unchanged' });
  }

  // shadcn projects get the official `shadcn` skill from the intake catalog, not `ui-styling`.
  const companions = [...KINDS[choices.kind].companions];
  const init = detect(dir).init;
  writeJson(path.join(dir, PROJECT_FILE), {
    layout: found.v1.length ? 1 : found.v2 ? 2 : MANIFEST.layout,
    name: choices.name,
    kind: choices.kind,
    ui: choices.ui,
    existing: choices.existing,
    multiSurface: choices.multiSurface,
    local: choices.local,
    shared: Boolean(choices.share && !choices.local),
    companions,
    ...(init ? { init } : {}),
    ...(Object.keys(inherited).length ? { inherited } : {}),
  });
  results.push({ what: PROJECT_FILE, status: 'added', note: companions.length ? `companions recorded: ${companions.join(', ')}` : '' });
  return results;
}
