import assert from 'node:assert/strict';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {resourcePage} from '../lib/workshop-resource-page.mjs';
import {dayOneResourcePage} from '../lib/workshop-day-one-page.mjs';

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
    for (const id of ['nodejs-setup','python-setup','system-blueprint-creator','system-build-assistant']) {
      assert.ok(render(id, agent).includes('➡️ **NEXT:** Show this message to your facilitator for help.'));
    }
    const dayOne = promptFrom(dayOneResourcePage);
    assert.equal(dayOne('nodejs-setup', agent), render('nodejs-setup', agent));
    assert.equal(dayOne('python-setup', agent), render('python-setup', agent));
    const brick=dayOne('system-brick-builder', agent);
    assert.equal(brick, render('system-blueprint-creator', agent).replaceAll('system-blueprint-creator','system-brick-builder').replaceAll('System Blueprint Creator','System Brick Builder'));
  }
});
