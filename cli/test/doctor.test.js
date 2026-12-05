import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { acceptSettings, projectChecks, settingsCheck } from '../src/doctor.js';
import { profile } from '../src/paths.js';
import { scaffold } from '../src/scaffold.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'pantoo-dr-'));
const json = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value)); };
const SNIPPET = json(fileURLToPath(new URL('../../settings/settings-snippet.json', import.meta.url)));
const mine = { 'claude-opus-5-5': { effortLevel: 'medium' } };

// A profile with saved choices and a settings.json whose modelSettings differ from the kit's.
const machine = () => {
  const prof = profile(tmp());
  write(prof.configFile, { options: ['model-routing', 'no-attribution'] });
  write(path.join(prof.claudeDir, 'settings.json'), { env: SNIPPET.env, modelSettings: mine, attribution: SNIPPET.attribution });
  return prof;
};
const settings = (prof) => json(path.join(prof.claudeDir, 'settings.json'));

test('a settings difference warns and names --accept', () => {
  const prof = machine();
  const c = settingsCheck('modelSettings', settings(prof), SNIPPET);
  assert.equal(c.level, 'warn');
  assert.match(c.note, /doctor --accept modelSettings/);
});

test('--accept turns the warning to ok, and a new kit value warns again', () => {
  const prof = machine();
  const [r] = acceptSettings(prof, ['modelSettings']);
  assert.equal(r.status, 'saved');
  const { accepted } = json(prof.configFile);
  assert.deepEqual(json(prof.configFile).options, ['model-routing', 'no-attribution']);
  assert.deepEqual(settingsCheck('modelSettings', settings(prof), SNIPPET, accepted), { level: 'ok', what: 'settings.json modelSettings', note: 'yours, accepted' });
  const newKit = { ...SNIPPET, modelSettings: { ...SNIPPET.modelSettings, 'claude-fable-5-2': { effortLevel: 'high' } } };
  const again = settingsCheck('modelSettings', settings(prof), newKit, accepted);
  assert.equal(again.level, 'warn');
  assert.match(again.note, /kit value changed since you accepted/);
});

test('--accept refuses keys the kit does not manage, and skips a key that matches', () => {
  const prof = machine();
  assert.throws(() => acceptSettings(prof, ['permissions']), /manages env, modelSettings, attribution/);
  assert.deepEqual(acceptSettings(prof, ['attribution']).map((r) => r.status), ['not needed']);
  assert.equal(json(prof.configFile).accepted, undefined);
  assert.throws(() => acceptSettings(profile(tmp()), ['modelSettings']), /run `npx pantoo-ai init` first/);
});

test('v1 files left in a v2 context are named, not reported as a layout mismatch', () => {
  const dir = tmp();
  scaffold(dir, { name: 'demo', kind: 'backend', ui: false, existing: false, multiSurface: false, local: false, share: false });
  fs.mkdirSync(path.join(dir, 'context', 'plans'));
  const layout = projectChecks(dir, profile(tmp())).find((c) => c.what === 'context layout');
  assert.equal(layout.level, 'warn');
  assert.equal(layout.note, 'v1 files left: context/plans/; /pantoo:start-project moves them');
});

test('doctor: a Draft constitution, an unrecorded source and a changed team file each warn', () => {
  const dir = tmp();
  scaffold(dir, { name: 'demo', kind: 'backend', ui: false, existing: false, multiSurface: false, local: false, share: false });
  const check = (what) => projectChecks(dir, profile(tmp())).find((c) => c.what === what);
  assert.equal(check('constitution').level, 'warn');
  assert.equal(check('instruction sources'), undefined, 'kit-written files need no inventory row');
  assert.equal(check('intake').note.includes('placeholders'), true);
  fs.mkdirSync(path.join(dir, '.claude', 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'rules', 'api.md'), 'REST only\n');
  assert.match(check('instruction sources').note, /\.claude\/rules\/api\.md not in the inventory/);
  const record = json(path.join(dir, '.pantoo.json'));
  write(path.join(dir, '.pantoo.json'), { ...record, inherited: { ...record.inherited, '.claude/rules/api.md': { owner: 'team', goesTo: 'constitution.md', hash: 'old' } } });
  assert.match(check('inherited files').note, /^\.claude\/rules\/api\.md changed since the intake read them/);
});

test('a shadcn project still on ui-styling is pointed at the official shadcn skill', () => {
  const dir = tmp();
  scaffold(dir, { name: 'demo', kind: 'web-app', ui: true, existing: false, multiSurface: false, local: false, share: false });
  const record = json(path.join(dir, '.pantoo.json'));
  write(path.join(dir, '.pantoo.json'), { ...record, companions: [...record.companions, 'ui-styling'] });
  const prof = profile(tmp());
  const note = (checks) => checks.filter((c) => c.what === 'companion ui-styling' && /official `shadcn` skill/.test(c.note));
  assert.equal(note(projectChecks(dir, prof)).length, 0, 'no components.json, no note');
  fs.writeFileSync(path.join(dir, 'components.json'), '{}');
  const [row] = note(projectChecks(dir, prof));
  assert.equal(row.level, 'warn');
});

const backend = { name: 'demo', kind: 'backend', ui: false, existing: false, multiSurface: false, local: false, share: false };
const CONTEXT_ROWS = ['constitution', 'inherited files', 'instruction sources'];
const v2 = () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'context', 'specs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'context', 'roadmap.md'), '# Roadmap\n');
  fs.writeFileSync(path.join(dir, 'context', 'specs', '001-login.md'), '# Login\n');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), 'team rules\n');
  scaffold(dir, backend);
  return dir;
};

test('a v2 project gets the layout warning, and no layout 3 checks', () => {
  const dir = v2();
  const checks = projectChecks(dir, profile(tmp()));
  const layout = checks.find((c) => c.what === 'context layout');
  assert.equal(layout.level, 'warn');
  assert.equal(layout.note, 'v2, the kit writes v3; run /pantoo:start-project to migrate');
  assert.deepEqual(checks.filter((c) => CONTEXT_ROWS.includes(c.what)), []);
});

test('mid-migration (layout 2 with a constitution) gets the layout warning only', () => {
  const dir = v2();
  fs.writeFileSync(path.join(dir, 'context', 'constitution.md'), '# Constitution: demo\n\nStatus: Draft\n');
  const checks = projectChecks(dir, profile(tmp()));
  assert.match(checks.find((c) => c.what === 'context layout').note, /^v2, the kit writes v3/);
  assert.deepEqual(checks.filter((c) => CONTEXT_ROWS.includes(c.what)), []);
});

test('a finished layout 3 project passes the context checks', () => {
  const dir = tmp();
  scaffold(dir, backend);
  for (const rel of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, rel);
    if (!rel.endsWith('.md') || rel.includes('_template') || !fs.statSync(file).isFile()) continue;
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\{\{[^{}\n]*\}\}/g, 'filled'));
  }
  const constitution = path.join(dir, 'context', 'constitution.md');
  fs.writeFileSync(constitution, fs.readFileSync(constitution, 'utf8').replace(/^Status: Draft$/m, 'Status: Locked v1 · 2026-12-05 · dev'));
  const checks = projectChecks(dir, profile(tmp()));
  const row = (what) => checks.find((c) => c.what === what);
  assert.equal(row('context layout'), undefined);
  assert.deepEqual(row('intake'), { level: 'ok', what: 'intake', note: 'complete' });
  assert.deepEqual(row('constitution'), { level: 'ok', what: 'constitution', note: 'Locked v1' });
  assert.equal(row('inherited files'), undefined);
  assert.equal(row('instruction sources'), undefined);
});
