import {resourcesRoot} from './workshop-playground-routes.mjs';
import {renderResourcePage} from './workshop-resource-page.mjs';

// Derive the variant from the complete shared page so styles and interactions stay in parity.
export const dayOneResourcePage = renderResourcePage(['step-1-node-js-setup', 'step-2-python-setup', 'step-3-system-brick-builder'], resourcesRoot)
 .replace(/<section class="step-row" aria-labelledby="step-4">[\s\S]*?<\/section>/, '')
 .replace('This skill guides you through an interview about your workflow: what to build, what you need and what success looks like.',
  'This skill helps you start building your AI system. Your agent asks five focused questions, then helps you build it one brick at a time.')
 .replace('Install the Blueprint Creator and Build Assistant skills for your AI Implementation Workshop.', 'Install the System Brick Builder skill for your AI Implementation Workshop.')
 .replaceAll('System Blueprint Creator', 'System Brick Builder')
 .replaceAll('system-blueprint-creator', 'system-brick-builder');
