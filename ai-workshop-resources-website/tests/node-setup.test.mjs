import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {resourcePage} from '../lib/workshop-resource-page.mjs';
import {dayOneResourcePage, dayOnePrompt} from '../lib/workshop-day-one-page.mjs';

const location = new URL('http://192.0.2.1:8788');
function promptFrom(html) {
  const source = html.match(/function installationPrompt\(skill, agent\) \{[\s\S]*?\n    \}/)[0];
  return runInNewContext('(' + source + ')', {location});
}
test('copied launcher blocks match the versioned asset bytes in every prompt', () => {
  const render = promptFrom(resourcePage);
  const prerequisites = render('nodejs-setup', 'codex').split('## Prerequisites\n\n')[1].split('\n\n## Verification')[0];
  const blocks = [...prerequisites.matchAll(/^```\n([\s\S]*?)\n```$/gm)];
  assert.equal(blocks.length, 2);
  for (const [index, file] of ['setup.sh', 'setup.ps1'].entries()) {
    const path = '/assets/node-setup/v1/' + file;
    const bytes = readFileSync(new URL('../public' + path, import.meta.url));
    assert.ok(blocks[index][1].includes(location.origin + path));
    assert.ok(blocks[index][1].includes(createHash('sha256').update(bytes).digest('hex')));
  }
  for (const agent of ['codex', 'claude-code']) {
    for (const skill of ['system-blueprint-creator', 'system-build-assistant']) {
      const prompt = render(skill, agent);
      assert.ok(prompt.includes(prerequisites + '\n\n## Installation'));
      assert.ok(prompt.includes('npx --yes skills add adamjaffrey/ai-workshop-resources --skill ' + skill + ' --agent ' + agent + ' --global --yes'));
    }
    const dayOne = promptFrom(dayOneResourcePage);
    assert.ok(dayOne('nodejs-setup', agent).includes(prerequisites));
    assert.equal(dayOne('system-brick-builder', agent), dayOnePrompt);
  }
});
