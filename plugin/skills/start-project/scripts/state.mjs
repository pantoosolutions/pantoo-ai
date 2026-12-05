// Reads a project's intake state and prints labelled lines, so the mode isn't judged from raw greps.
// Usage (start-project):
//   node state.mjs [projectDir]                          the state and the mode
//   node state.mjs --sources [projectDir]                the inventory table
//   node state.mjs --record <path> <team|personal|kit> <where it's referenced now>
//   node state.mjs --forget <path>                       a recorded source that was removed
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const templates = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'templates');

// Same rule as `doctor`: a security.md without a `Rules: vN` line predates it, so it's v1.
export const rulesVersion = (text) => Number(text.match(/^Rules: v(\d+)/m)?.[1] ?? 1);
const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
const readRecord = (dir) => { try { return JSON.parse(read(path.join(dir, '.pantoo.json')) ?? '{}') ?? {}; } catch { return {}; } };

const walk = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((n) => walk(path.join(p, n))) : [p]);
// A placeholder is `{{NAME}}` closed on the same line. `{{TBD: …}}` is a recorded unknown; `{{ ` is
// code (JSX) and a `{{` followed by a quote or backtick is text about placeholders.
export const PLACEHOLDER = /\{\{(?!TBD|[\s`'"])[^{}\n]*\}\}/;

// Instruction sources (D46): what people or other agents wrote to tell an agent how to work here.
// A folder is one source per entry inside it, so a skill folder is one source.
export const SOURCES = [
  'CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', 'GEMINI.md', 'CONTRIBUTING.md', 'memory.md',
  '.cursorrules', '.windsurfrules', '.clinerules', '.github/copilot-instructions.md',
  '.claude/rules', '.claude/skills', '.claude/agents', '.claude/commands', '.coda',
  '.cursor/rules', '.windsurf/rules', '.github/instructions',
  'docs/adr', 'docs/adrs', 'docs/decisions', 'docs/specs', 'docs/scope',
];
const NESTED = /\/(CLAUDE|CLAUDE\.local|AGENTS|GEMINI)\.md$/;
export const OWNERS = ['team', 'personal', 'kit'];

function git(dir, args) {
  try {
    return execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch { return null; }
}

// Nested CLAUDE.md / AGENTS.md below the root: from git when it's a repo, else a shallow walk.
function nested(dir) {
  const listed = git(dir, ['ls-files', '-co', '--exclude-standard']);
  const shallow = (rel, depth) => (depth > 4 ? [] : fs.readdirSync(path.join(dir, rel), { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== 'node_modules')
    .flatMap((e) => (e.isDirectory() ? shallow(path.posix.join(rel, e.name), depth + 1) : [path.posix.join(rel, e.name)])));
  const all = listed === null ? shallow('', 0) : listed.split('\n');
  return all.filter((rel) => NESTED.test(rel) && !rel.startsWith('context/') && !rel.startsWith('.claude/'));
}

export function listSources(dir, record = {}) {
  // Skills the kit installed (companions, skills-lock.json) aren't the team's.
  let lock = {};
  try { lock = JSON.parse(read(path.join(dir, 'skills-lock.json')) ?? '{}').skills ?? {}; } catch { /* unreadable */ }
  const kitSkills = new Set([...(record.companions ?? []), ...Object.keys(lock)]);
  const found = new Set(nested(dir));
  for (const rel of SOURCES) {
    const abs = path.join(dir, rel);
    if (!fs.existsSync(abs)) continue;
    if (!fs.statSync(abs).isDirectory()) { found.add(rel); continue; }
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      if (e.name.startsWith('.') || (rel === '.claude/skills' && kitSkills.has(e.name))) continue;
      found.add(`${rel}/${e.name}${e.isDirectory() ? '/' : ''}`);
    }
  }
  return [...found].sort();
}

// A source the developer names outside the repo: a path (`~/notes/x.md`) or a URL, which can't be read.
const isUrl = (rel) => /^[a-z][a-z0-9+.-]*:\/\//i.test(rel);
const resolve = (dir, rel) => path.resolve(dir, rel.replace(/^~(?=[/\\]|$)/, os.homedir()));

// Line endings don't count as a change. A folder hashes its file names and contents.
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
export function sourceHash(dir, rel) {
  const abs = resolve(dir, rel);
  if (isUrl(rel) || !fs.existsSync(abs)) return null;
  const files = walk(abs).filter((f) => path.basename(f) !== '.DS_Store').sort();
  return sha(files.map((f) => `${path.relative(abs, f).split(path.sep).join('/')}\n${sha(fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'))}`).join('\n'));
}

// What the inventory in `.pantoo.json` → `inherited` misses or no longer matches.
export function sourcesState(dir, record = readRecord(dir)) {
  const inherited = record.inherited ?? {};
  const found = listSources(dir, record);
  const extra = Object.keys(inherited).filter((rel) => !found.includes(rel) && (isUrl(rel) || fs.existsSync(resolve(dir, rel))));
  const sources = [...found, ...extra];
  const tracked = new Set((git(dir, ['ls-files']) ?? '').split('\n').filter(Boolean));
  const isTracked = (rel) => (rel.endsWith('/') ? [...tracked].some((t) => t.startsWith(rel)) : tracked.has(rel));
  return {
    sources: sources.map((rel) => ({ path: rel, tracked: isTracked(rel), ...inherited[rel] })),
    unrecorded: found.filter((rel) => !inherited[rel]),
    changed: sources.filter((rel) => inherited[rel]?.hash && inherited[rel].owner !== 'kit' && inherited[rel].hash !== sourceHash(dir, rel)),
    removed: Object.keys(inherited).filter((rel) => !sources.includes(rel)),
  };
}

export function constitutionStatus(dir) {
  const text = read(path.join(dir, 'context', 'constitution.md'));
  if (text === null) return 'missing';
  return text.match(/^Status: (Locked v\d+)/m)?.[1] ?? 'Draft';
}

export function state(dir) {
  const ctx = path.join(dir, 'context');
  const hasCtx = fs.existsSync(ctx);
  const record = readRecord(dir);
  // A v2 project mid-migration has a constitution but still records layout 2.
  const v3 = fs.existsSync(path.join(ctx, 'constitution.md')) && (record.layout ?? 3) >= 3;
  const layout = v3 ? 'v3' : fs.existsSync(path.join(ctx, 'roadmap.md')) ? 'v2' : hasCtx ? 'v1' : 'none';
  // Old paths still there next to a newer context (as `doctor` reports them): migrate moves them.
  const manifest = JSON.parse(read(path.join(templates, 'manifest.json')) ?? '{}');
  const leftovers = ['v2', 'v3'].includes(layout) ? Object.keys(manifest.v1 ?? {}).filter((rel) => rel.startsWith('context/') && fs.existsSync(path.join(dir, rel))) : [];
  const sec = read(path.join(ctx, 'security.md'));
  const kit = rulesVersion(read(path.join(templates, 'context', 'security.md')));
  const proj = sec === null ? null : rulesVersion(sec);
  const files = [...(hasCtx ? walk(ctx) : []), ...['AGENTS.md', 'CLAUDE.md', 'CLAUDE.local.md'].map((f) => path.join(dir, f)).filter(fs.existsSync)]
    .filter((f) => f.endsWith('.md') && path.basename(f) !== 'roadmap.md' && !f.includes(`${path.sep}_template${path.sep}`));
  const placeholders = files.flatMap((f) => fs.readFileSync(f, 'utf8').split('\n')
    .map((l, i) => (PLACEHOLDER.test(l) ? `${path.relative(dir, f)}:${i + 1}: ${l.trim().slice(0, 100)}` : null)).filter(Boolean));
  const oldRules = proj !== null && proj < kit;
  // Same rule as `doctor`: a UI project owes a copy.md, an automation project an automations.md.
  const missingCopy = v3 && record.ui === true && !fs.existsSync(path.join(ctx, 'copy.md'));
  const missingAutomations = v3 && record.kind === 'automation' && !fs.existsSync(path.join(ctx, 'automations.md'));
  const src = sourcesState(dir, record);
  const constitution = constitutionStatus(dir);
  const reread = src.unrecorded.length || src.changed.length || src.removed.length;
  const finished = placeholders.length ? 'resume' : reread ? 're-read sources' : missingCopy ? 'add copy'
    : missingAutomations ? 'add automations' : constitution === 'Draft' ? 'lock constitution' : 'done';
  const mode = layout === 'v1' || layout === 'v2' || leftovers.length ? 'migrate' : v3 ? (oldRules ? 'update rules' : finished) : 'scaffold';
  return { layout, leftovers, rules: { project: proj, kit }, placeholders, missingCopy, missingAutomations, constitution, ...src, mode };
}

// Records one source in `.pantoo.json` → `inherited`, with the commit it was read at when git tracks it.
export function recordSource(dir, rel, owner, goesTo) {
  if (!OWNERS.includes(owner)) throw new Error(`owner must be one of ${OWNERS.join(', ')}`);
  if (!goesTo) throw new Error('say where the source is referenced now');
  const hash = sourceHash(dir, rel);
  if (hash === null && !isUrl(rel)) throw new Error(`${rel} doesn't exist`);
  const file = path.join(dir, '.pantoo.json');
  const record = JSON.parse(read(file) ?? '{}');
  const commit = git(dir, ['log', '-1', '--format=%h', '--', rel])?.trim();
  const entry = { owner, goesTo, ...(hash ? { hash } : {}), read: new Date().toISOString().slice(0, 10), ...(commit ? { commit } : {}) };
  record.inherited = { ...record.inherited, [rel]: entry };
  fs.writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
  return entry;
}

export function forgetSource(dir, rel) {
  const file = path.join(dir, '.pantoo.json');
  const record = JSON.parse(read(file) ?? '{}');
  if (!record.inherited?.[rel]) return false;
  delete record.inherited[rel];
  fs.writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
  return true;
}

// Node realpaths the module URL, so compare real paths: the plugin dir may be reached through a symlink.
const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  const [flag, ...args] = process.argv.slice(2);
  if (flag === '--record' || flag === '--forget') {
    try {
      if (flag === '--forget') console.log(forgetSource('.', args[0]) ? `forgot ${args[0]}` : `${args[0]} was not recorded`);
      else console.log(`recorded ${args[0]}: ${recordSource('.', args[0], args[1], args.slice(2).join(' ')).owner}`);
    } catch (e) { console.error(e.message); process.exit(1); }
  } else if (flag === '--sources') {
    const s = sourcesState(path.resolve(args[0] ?? '.'));
    console.log('| Source | Tracked | Owner | Referenced in | State |\n| --- | --- | --- | --- | --- |');
    for (const r of s.sources) {
      const st = !r.owner ? 'not recorded' : s.changed.includes(r.path) ? `changed since ${r.read}${r.commit ? ` (git diff ${r.commit} -- ${r.path})` : ''}` : 'read';
      console.log(`| \`${r.path}\` | ${r.tracked ? 'yes' : 'no'} | ${r.owner ?? '—'} | ${r.goesTo ?? '—'} | ${st} |`);
    }
    for (const rel of s.removed) console.log(`| \`${rel}\` | — | — | — | removed: forget it, and drop its links |`);
    console.log(`\n${s.sources.length - s.unrecorded.length} of ${s.sources.length} recorded`);
  } else {
    const s = state(path.resolve(flag ?? '.'));
    console.log(`context layout: ${s.layout}`);
    if (s.leftovers.length) console.log(`v1 files left: ${s.leftovers.join(', ')}`);
    console.log(`constitution: ${s.constitution}`);
    console.log(`security rules: project ${s.rules.project === null ? 'none (no security.md)' : 'v' + s.rules.project}, kit v${s.rules.kit}`);
    console.log(`placeholder lines: ${s.placeholders.length ? '\n  ' + s.placeholders.join('\n  ') : 'none'}`);
    if (s.placeholders.length) console.log('(text that only talks about a placeholder check is not an unfilled placeholder)');
    console.log(`instruction sources: ${s.sources.length} found, ${s.sources.length - s.unrecorded.length} recorded`);
    if (s.unrecorded.length) console.log(`  not recorded: ${s.unrecorded.join(', ')}`);
    if (s.changed.length) console.log(`  changed since read: ${s.changed.join(', ')}`);
    if (s.removed.length) console.log(`  removed: ${s.removed.join(', ')}`);
    if (s.missingCopy) console.log('context/copy.md: missing (UI project)');
    if (s.missingAutomations) console.log('context/automations.md: missing (automation project)');
    console.log(`mode: ${s.mode}`);
  }
}
