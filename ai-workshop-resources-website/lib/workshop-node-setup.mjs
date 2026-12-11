// Serialized into the Resources page. Both launcher checksums pin the v1 scripts.
export function nodeSetupInstructions() {
  const origin = /^https?:$/.test(globalThis.location?.protocol)
    ? globalThis.location.origin
    : 'https://workshop.adamjaffrey.chatgpt.site';
  const base = origin + '/assets/node-setup/v1';
  const unix = [
    'file=$(mktemp) || exit 1',
    `trap 'rm -f "$file"' EXIT`,
    `curl -fsSL "${base}/setup.sh" -o "$file" || exit 1`,
    'if command -v sha256sum >/dev/null; then sum=$(sha256sum "$file"); else sum=$(shasum -a 256 "$file"); fi',
    '[ "${sum%% *}" = "c4ad1b5f39d72b06af4681cbced1d6557bf2d589172d7367d58d54ad31893367" ] || { echo "Setup script checksum failed." >&2; exit 1; }',
    '/bin/sh "$file"',
  ].join('\n');
  const windows = [
    "$ErrorActionPreference = 'Stop'",
    "$file = Join-Path ([IO.Path]::GetTempPath()) (([guid]::NewGuid()).ToString() + '.ps1')",
    'try {',
    `    Invoke-WebRequest -UseBasicParsing "${base}/setup.ps1" -OutFile $file`,
    '    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne "2eb2d2955e07c287d35e8eb0d04d11e983ccdb05875d603d61779b5514e91a9c") { throw "Setup script checksum failed." }',
    '    & $file',
    '} finally { if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file } }',
  ].join('\n');
  return [
    'Use your command-line tools to run exactly one of the two setup commands below, even if the separate setup step was skipped. Reuse the verified toolchain. If the script reports a directory, prepend it to PATH for every subsequent verification and installation command, including commands in a fresh shell. On Windows use npm.cmd and npx.cmd. Respect permission decisions. If setup is blocked or fails, stop and use the failure template. Do not switch to a graphical installer or continue to skill installation. Do not ask me to run commands myself.',
    '### macOS and Linux',
    'Run this block as one command in a POSIX shell:',
    '```\n(\n' + unix + '\n)\n```',
    '### Windows',
    'Run this block as one command in PowerShell:',
    '```\n& {\n' + windows + '\n}\n```',
  ].join('\n\n');
}
