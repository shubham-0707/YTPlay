'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('release notes include direct commits after the published baseline only', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'ytplay-notes-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const run = (cmd, ...args) => spawnSync(cmd, args, {
    cwd, encoding: 'utf8', env: { ...process.env, GITHUB_REPOSITORY: 'example/YTPlay' },
  });
  const git = (...args) => {
    const r = run('git', ...args);
    assert.equal(r.status, 0, r.stderr);
  };
  git('init', '-q');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('config', 'tag.gpgsign', 'false');
  const save = (version, subject) => {
    fs.writeFileSync(path.join(cwd, 'manifest.json'), JSON.stringify({ version }));
    git('add', 'manifest.json');
    git('commit', '-qm', subject);
    git('tag', `v${version}`);
  };
  save('3.9.0', 'Already released');
  save('3.10.0', 'Add a listener shortcut');
  const notes = (tag, previous, ...rest) => run(process.execPath, require.resolve('../scripts/release-notes'), tag, previous, ...rest);
  const result = notes('v3.10.0', 'v3.9.0');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Add a listener shortcut/);
  assert.doesNotMatch(result.stdout, /Already released/);
  assert.match(result.stdout, /compare\/v3\.9\.0\.\.\.v3\.10\.0/);
  for (const [tag, previous] of [['v3.9.0', ''], ['v3.10.0', 'v3.10.0'], ['v3.10.0', 'v4.0.0'], ['v3.10.0', 'v3.8.0']]) {
    assert.notEqual(notes(tag, previous).status, 0);
  }
  const source = run('git', 'rev-parse', 'HEAD').stdout.trim();
  save('3.10.1', 'Automated version bump');
  const dispatch = notes('v3.10.1', 'v3.9.0', source);
  assert.equal(dispatch.status, 0, dispatch.stderr);
  assert.match(dispatch.stdout, /Add a listener shortcut/);
  assert.doesNotMatch(dispatch.stdout, /Automated version bump|Already released/);
  assert.notEqual(notes('v3.10.1', 'v3.10.0', source).status, 0, 'No new source commits');
});

test('release choices bump the selected component and reset lower components', () => {
  const { nextVersion } = require('../scripts/bump-version');
  for (const [bump, expected] of [['patch', '3.10.9'], ['minor', '3.11.0'], ['major', '4.0.0']]) {
    assert.equal(nextVersion('3.10.8', bump), expected);
  }
  assert.throws(() => nextVersion('3.10.8', 'other'));
  assert.throws(() => nextVersion('3.10.65535', 'patch'));
});
