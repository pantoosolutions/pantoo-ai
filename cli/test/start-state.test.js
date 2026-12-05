import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { recordSource, forgetSource, state } from '../../plugin/skills/start-project/scripts/state.mjs';

// A finished layout 3 project: roadmap, a locked constitution, and the given security.md.
const project = (security) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'state-'));
  fs.mkdirSync(path.join(dir, 'context'));
  fs.writeFileSync(path.join(dir, 'context', 'roadmap.md'), '# Roadmap\n');
  fs.writeFileSync(path.join(dir, 'context', 'constitution.md'), '# Constitution\n\nStatus: Locked v1 · 2026-12-04 · dev\n');
  fs.writeFileSync(path.join(dir, 'context', 'security.md'), security);
  return dir;
};

test('a security.md without a Rules line is v1 and gets the update-rules mode', () => {
  const s = state(project('# Security Rules\n\nno version here\n'));
  assert.equal(s.rules.project, 1);
  assert.ok(s.rules.kit >= 2);
  assert.equal(s.mode, 'update rules');
});

test('a security.md on the kit version is done', () => {
  const kit = state(project('Rules: v1\n')).rules.kit;
  const s = state(project(`# Security Rules\nRules: v${kit} (x)\n`));
  assert.equal(s.rules.project, kit);
  assert.equal(s.mode, 'done');
});

import { PLACEHOLDER } from '../../plugin/skills/start-project/scripts/state.mjs';

test('placeholders: unfilled ones match, text about them does not', () => {
  for (const yes of ['| KI-01 | {{SHORT_TITLE}} | {{AREA}} |', 'Name: {{path:line}}']) assert.ok(PLACEHOLDER.test(yes), yes);
  for (const no of ['the build fails on `{{` placeholders', '{{TBD: founders review}}', 'render {{ value }} here', 'any `{{` remains']) assert.ok(!PLACEHOLDER.test(no), no);
});

test('an unanswered placeholder in CLAUDE.local.md resumes the intake', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.local.md'), '{{EXCEPTIONS}}\n');
  const s = state(dir);
  assert.deepEqual(s.placeholders, ['CLAUDE.local.md:1: {{EXCEPTIONS}}']);
  assert.equal(s.mode, 'resume');
});

test('a finished UI project without copy.md gets the add-copy mode', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, '.pantoo.json'), '{"ui":true}');
  assert.equal(state(dir).mode, 'add copy');
  fs.writeFileSync(path.join(dir, 'context', 'copy.md'), '# Copy\n');
  assert.equal(state(dir).mode, 'done');
});

test('a project without a UI owes no copy.md', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, '.pantoo.json'), '{"ui":false}');
  assert.equal(state(dir).mode, 'done');
});

test('a finished automation project without automations.md gets the add-automations mode', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, '.pantoo.json'), '{"kind":"automation","ui":false}');
  assert.equal(state(dir).mode, 'add automations');
  fs.writeFileSync(path.join(dir, 'context', 'automations.md'), '# Automations\n');
  assert.equal(state(dir).mode, 'done');
});

test('a v2 context, or one mid-migration, picks the migrate mode', () => {
  const dir = project('Rules: v99\n');
  fs.rmSync(path.join(dir, 'context', 'constitution.md'));
  assert.equal(state(dir).layout, 'v2');
  assert.equal(state(dir).mode, 'migrate');
  fs.writeFileSync(path.join(dir, 'context', 'constitution.md'), 'Status: Draft\n');
  fs.writeFileSync(path.join(dir, '.pantoo.json'), '{"layout":2}');
  assert.equal(state(dir).mode, 'migrate');
});

test('a Draft constitution on a finished intake picks the lock mode', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, 'context', 'constitution.md'), '# Constitution\n\nStatus: Draft\n');
  const s = state(dir);
  assert.equal(s.constitution, 'Draft');
  assert.equal(s.mode, 'lock constitution');
});

test('the kit template folder is not an unfinished intake', () => {
  const dir = project('Rules: v99\n');
  fs.mkdirSync(path.join(dir, 'context', 'specs', '_template'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'context', 'specs', '_template', 'spec.md'), '# {{FEATURE}}\n');
  assert.equal(state(dir).mode, 'done');
});

test('every instruction source must be recorded before the project is done', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Use tabs.\n');
  fs.mkdirSync(path.join(dir, '.claude', 'skills', 'review'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.claude', 'skills', 'review', 'SKILL.md'), 'review\n');
  fs.mkdirSync(path.join(dir, '.claude', 'skills', 'design-system'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'apps', 'web'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'apps', 'web', 'AGENTS.md'), 'web\n');
  fs.writeFileSync(path.join(dir, '.pantoo.json'), '{"companions":["design-system"]}');
  let s = state(dir);
  assert.deepEqual(s.unrecorded, ['.claude/skills/review/', 'CLAUDE.md', 'apps/web/AGENTS.md']);
  assert.equal(s.mode, 're-read sources');
  recordSource(dir, 'CLAUDE.md', 'team', 'constitution.md → Inherited rules');
  recordSource(dir, '.claude/skills/review/', 'team', 'constitution.md → Always (code review)');
  recordSource(dir, 'apps/web/AGENTS.md', 'kit', 'kit file');
  s = state(dir);
  assert.deepEqual(s.unrecorded, []);
  assert.equal(s.mode, 'done');
  assert.throws(() => recordSource(dir, 'CLAUDE.md', 'boss', 'x'), /owner/);
});

test('a team file that changed, or was removed, asks for a re-read; line endings and kit files do not', () => {
  const dir = project('Rules: v99\n');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Use tabs.\nNo any.\n');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), 'kit\n');
  recordSource(dir, 'CLAUDE.md', 'team', 'constitution.md → Inherited rules');
  recordSource(dir, 'AGENTS.md', 'kit', 'kit file');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Use tabs.\r\nNo any.\r\n');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), 'kit, edited by sync-context\n');
  assert.equal(state(dir).mode, 'done');
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), 'Use spaces.\n');
  assert.deepEqual(state(dir).changed, ['CLAUDE.md']);
  assert.equal(state(dir).mode, 're-read sources');
  recordSource(dir, 'CLAUDE.md', 'team', 'constitution.md → Inherited rules');
  fs.rmSync(path.join(dir, 'CLAUDE.md'));
  assert.deepEqual(state(dir).removed, ['CLAUDE.md']);
  assert.ok(forgetSource(dir, 'CLAUDE.md'));
  assert.equal(state(dir).mode, 'done');
});

test('a source outside the repo is kept: a file is checked for changes, a URL only listed', () => {
  const dir = project('Rules: v99\n');
  const notes = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'notes-')), 'mine.md');
  fs.writeFileSync(notes, 'my rules\n');
  recordSource(dir, notes, 'personal', 'constitution.md → Always');
  recordSource(dir, 'https://wiki.example.com/team-rules', 'team', 'constitution.md → Inherited rules');
  let s = state(dir);
  assert.equal(s.mode, 'done');
  assert.equal(s.sources.length, 2);
  fs.writeFileSync(notes, 'my new rules\n');
  assert.deepEqual(state(dir).changed, [notes]);
  fs.rmSync(notes);
  s = state(dir);
  assert.deepEqual(s.removed, [notes]);
  assert.deepEqual(s.changed, []);
});

test('v1 files left next to a v2 context pick the migrate mode', () => {
  const dir = project('Rules: v99\n');
  fs.mkdirSync(path.join(dir, 'context', 'plans'));
  const s = state(dir);
  assert.deepEqual(s.leftovers, ['context/plans/']);
  assert.equal(s.mode, 'migrate');
});

test('the plugin ships the same repo settings that `new --share` writes', () => {
  const json = (rel) => JSON.parse(fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8'));
  const { extraKnownMarketplaces, enabledPlugins } = json('settings/settings-snippet.json');
  assert.deepEqual(json('plugin/templates/claude-settings.json'), { extraKnownMarketplaces, enabledPlugins });
});
