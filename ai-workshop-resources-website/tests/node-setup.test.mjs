import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {resourcePage} from '../lib/workshop-resource-page.mjs';
import {dayOneResourcePage, dayOnePrompt} from '../lib/workshop-day-one-page.mjs';

const location = new URL('http://192.0.2.1:8788');
function promptFrom(html) {
  const source = html.match(/function installationPrompt\(skill, agent\) \{[\s\S]*?\n    \}/)[0];
  return runInNewContext('(' + source + ')', {location});
}
test('all installation prompts share simple Node setup and a fresh-terminal check', () => {
  const render = promptFrom(resourcePage);
  const prerequisites = render('nodejs-setup', 'codex').split('## Prerequisites\n\n')[1].split('\n\n## Verification')[0];
  for (const command of ['node', 'npm', 'npx']) assert.ok(prerequisites.includes(command + ' --version'));
  assert.ok(prerequisites.includes('a fresh instance of my usual terminal shell outside the workshop project'));
  for (const agent of ['codex', 'claude-code']) {
    assert.doesNotMatch(render('nodejs-setup', agent), /^## Skill Installation$/m);
    for (const id of ['nodejs-setup', 'system-blueprint-creator', 'system-build-assistant']) {
      assert.doesNotMatch(render(id, agent), /setup script|assets\/node-setup|\bfnm\b/i);
    }
    for (const skill of ['system-blueprint-creator', 'system-build-assistant']) {
      const prompt = render(skill, agent);
      assert.ok(prompt.includes('even if I skipped the separate Node.js setup step'));
      assert.ok(prompt.includes(prerequisites + '\n\n## Skill Installation\n\nRun this command in the shell where the prerequisite checks passed:'));
      assert.ok(prompt.includes('npx --yes skills add adamjaffrey/ai-workshop-resources --skill ' + skill + ' --agent ' + agent + ' --global --yes'));
    }
    const dayOne = promptFrom(dayOneResourcePage);
    assert.equal(dayOne('nodejs-setup', agent), render('nodejs-setup', agent));
    assert.equal(dayOne('python-setup', agent), render('python-setup', agent));
    assert.equal(dayOne('system-brick-builder', agent), dayOnePrompt);
  }
});

test('reuse requires a working general-purpose Node in a fresh terminal', {skip: process.platform === 'win32'}, t => {
  const home = mkdtempSync(join(tmpdir(), 'node-reuse-'));
  t.after(() => rmSync(home, {recursive: true, force: true}));
  const bin = join(home, 'bin');
  mkdirSync(bin);
  const script = fileURLToPath(new URL('../public/assets/node-setup/v2/setup.sh', import.meta.url));
  const profile = 'export PATH="$HOME/bin:/usr/bin:/bin"\n';
  writeFileSync(join(home, '.bash_profile'), profile);
  writeFileSync(join(home, '.bashrc'), '. "$HOME/.bash_profile"\n');
  for (const command of ['node', 'npm', 'npx', 'nvm']) {
    writeFileSync(join(bin, command), '#!/bin/sh\n' + (command === 'node'
      ? 'if [ "$1" = -p ]; then echo "$HOME/bin/node"; else echo v24.0.0; fi\n'
      : 'echo 11.0.0\n'), {mode: 0o755});
  }
  const run = () => spawnSync('/bin/sh', [script], {
    env: {HOME: home, SHELL: '/bin/bash', PATH: bin + ':/usr/bin:/bin'}, encoding: 'utf8',
  });
  const reused = run();
  assert.equal(reused.status, 0, reused.stderr);
  assert.ok(reused.stdout.includes(bin));
  assert.equal(readFileSync(join(home, '.bash_profile'), 'utf8'), profile);

  // The agent can see a working toolchain, but the terminal only has the old fallback.
  const legacy = join(home, 'ai-workshop/node/bundle.old/bin');
  mkdirSync(legacy, {recursive: true});
  writeFileSync(join(legacy, 'node'), '#!/bin/sh\necho "$HOME/ai-workshop/node/bundle.old/bin/node"\n', {mode: 0o755});
  writeFileSync(join(home, '.bash_profile'), 'export PATH="$HOME/ai-workshop/node/bundle.old/bin:$HOME/bin:/usr/bin:/bin"\n');
  const rejected = run();
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /existing nvm/);
});
