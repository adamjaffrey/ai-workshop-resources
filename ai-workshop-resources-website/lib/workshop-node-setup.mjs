// Serialized into the Resources page. Both launcher checksums pin the v2 scripts.
export function nodeSetupInstructions() {
  const origin = /^https?:$/.test(globalThis.location?.protocol)
    ? globalThis.location.origin
    : 'https://workshop.adamjaffrey.chatgpt.site';
  const base = origin + '/assets/node-setup/v2';
  const unix = [
    'file=$(mktemp) || exit 1',
    `trap 'rm -f "$file"' EXIT`,
    `curl -fsSL "${base}/setup.sh" -o "$file" || exit 1`,
    'if command -v sha256sum >/dev/null; then sum=$(sha256sum "$file"); else sum=$(shasum -a 256 "$file"); fi',
    '[ "${sum%% *}" = "24cae4ff605dff89a4d16397d1dcf8cd692e7385e7bca96ea0e2867dceedc00e" ] || { echo "Setup script checksum failed." >&2; exit 1; }',
    '/bin/sh "$file"',
  ].join('\n');
  const windows = [
    "$ErrorActionPreference = 'Stop'",
    "$file = Join-Path ([IO.Path]::GetTempPath()) (([guid]::NewGuid()).ToString() + '.ps1')",
    'try {',
    `    Invoke-WebRequest -UseBasicParsing "${base}/setup.ps1" -OutFile $file`,
    '    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne "c9fffac70635a91a5917ceff02abdb5d856b50581425b0c4b52a7b5180568a7d") { throw "Setup script checksum failed." }',
    '    & $file',
    '} finally { if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file } }',
  ].join('\n');
  return [
    'Use your command-line tools to run exactly one of the two setup commands below, even if the separate setup step was skipped. The script checks a fresh terminal outside the workshop project. It reuses a suitable installation or sets up a verified Node.js LTS release with fnm for future projects. In a permission request, explain that setup may add Node to the participant’s terminal settings. Run subsequent agent commands in the verified terminal environment, using any reported PATH directories if needed. Respect permission decisions. If setup is blocked or fails, stop and use the failure template. Do not switch to a graphical installer or continue to skill installation. Do not ask me to run commands myself.',
    '### macOS and Linux',
    'Run this block as one command in a POSIX shell:',
    '```\n(\n' + unix + '\n)\n```',
    '### Windows',
    'Run this block as one command in PowerShell:',
    '```\n& {\n' + windows + '\n}\n```',
  ].join('\n\n');
}
