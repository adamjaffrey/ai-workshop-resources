// Shared by the Node setup prompt and both skill installation prompts.
export const nodeSetupInstructions = [
  'Use your command-line tools to check Node.js, npm and npx before changing anything. Run `node --version`, `npm --version` and `npx --version` by name in both places:',
  '1. A fresh instance of my usual terminal shell, opened outside the workshop project with its normal startup settings and no temporary workshop PATH.\n2. The agent environment you will use to run the skill installer.',
  'A suitable installation has Node.js 22.20.0 or later and working npm and npx commands. Choose the next step from the check results:',
  [
    '- **Both environments work.** Reuse the installation and continue.',
    '- **Only the fresh terminal works.** Run the agent’s installation commands through that shell, or use its verified tool paths for this agent session. Reuse the existing installation.',
    '- **Only the agent environment works.** Identify how the existing Node installation is managed. Follow its documented user setup procedure so my usual terminal can find the tools in future sessions.',
    '- **Neither environment works.** Check for an existing installation first. If a suitable installation is missing, install a supported Node.js LTS release with npm and its bundled npx using a trusted command-line method appropriate to this computer. Prefer an existing suitable package manager or Node.js version manager.',
  ].join('\n'),
  'After any change, repeat the checks in a newly opened terminal and in the agent environment you will use. Check any other prerequisites the skill installer needs. Use normal permission checks and respect their outcome. Perform the setup yourself. If command-line setup or verification is blocked or fails, stop and use the failure template. Do not switch to a graphical installer or continue to skill installation.',
].join('\n\n');
