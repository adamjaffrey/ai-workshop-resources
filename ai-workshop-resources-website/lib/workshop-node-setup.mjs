// Shared by the Node setup prompt and both skill installation prompts.
export const nodeSetupInstructions = [
  'Check whether a suitable version of Node.js (22.20.0 or later), npm and npx is already available. Reuse a working installation. If setup is needed, use a trusted command-line method appropriate to this computer. Prefer an existing package manager or Node version manager. For a new installation, use a supported Node.js LTS release with its bundled npm and npx.',
  'Before reporting success, open a fresh instance of my usual terminal shell outside the workshop project and run `node --version`, `npm --version` and `npx --version` by name. If setup or verification fails, stop and use the failure template. Do not switch to a graphical installer or continue to skill installation after a failure.',
].join('\n\n');
