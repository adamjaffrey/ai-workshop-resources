import {resourcesRoot} from './workshop-playground-routes.mjs';
import {renderResourcePage} from './workshop-resource-page.mjs';

export const dayOnePrompt = `## Task

Help me build the first working component of an AI system for my business.

## Questions

Start by asking me these five questions, one at a time:

1. What do you want to build?
2. What information will the system receive (inputs)?
3. What should it produce (result/output)?
4. What important rules should it follow?
5. How will you know when it’s done?

## First Build

Once you have enough information:

- Recommend the simplest suitable implementation approach (such as a skill, script, web app or another solution).
- Briefly explain your recommendation, along with a short explanation for why this is the best implementation.
- Ask the user for approval to begin building the smallest useful working version immediately.
- Use manual inputs and outputs initially wherever practical.
- Help me run a real example, inspect the result and improve it.

## Scope

Keep the first build tightly scoped. Defer additional features, integrations and scheduling until the core functionality works.

Ask further questions only when the answers are essential to making progress.`;

// Derive the variant from the complete shared page so styles and interactions stay in parity.
export const dayOneResourcePage = renderResourcePage(['step-1-node-js-setup', 'step-2-python-setup', 'step-3-system-brick-builder'], resourcesRoot)
 .replace(/<section class="step-row" aria-labelledby="step-4">[\s\S]*?<\/section>/, '')
 .replace('function installationPrompt(skill, agent) {',
  'function installationPrompt(skill, agent) {\n      if (skill === \'system-blueprint-creator\') return ' + JSON.stringify(dayOnePrompt) + ';')
 .replace('This skill guides you through an interview about your workflow: what to build, what you need and what success looks like.',
  'This prompt helps you start building your AI system. Your agent asks five focused questions, then helps you build it one brick at a time.')
 .replace('Install the Blueprint Creator and Build Assistant skills for your AI Implementation Workshop.', 'Prepare your computer and start building your first working component with System Brick Builder.')
 .replace('to prepare your computer and install your workshop skills.', 'to prepare your computer and start your build.')
 .replace('<p class="step-purpose">Install the Skill</p>', '<p class="step-purpose">Use This Prompt</p>')
 .replace('<p class="slug" data-skill-name="system-blueprint-creator">$system-blueprint-creator</p>', '<p class="slug">system-blueprint-creator</p>')
 .replace(/Install with( <span data-agent-label>Codex<\/span><\/span><button[^>]+data-copy="system-blueprint-creator")/, 'Use with$1')
 .replaceAll('System Blueprint Creator Installation Prompt', 'System Brick Builder Prompt')
 .replaceAll('System Blueprint Creator', 'System Brick Builder')
 .replaceAll('system-blueprint-creator', 'system-brick-builder');
