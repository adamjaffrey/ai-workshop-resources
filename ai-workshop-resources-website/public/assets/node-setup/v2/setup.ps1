# Use fnm's persistent default alias for PowerShell, cmd and future applications.
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Run this setup on Windows.' }
function Get-TerminalPath([string]$proposedUserPath) {
    $parts = foreach ($scope in 'Machine','User') {
        $value = [Environment]::GetEnvironmentVariable('Path', $scope)
        if ($scope -eq 'User' -and $proposedUserPath) { $value = $proposedUserPath }
        if ($value) { [Environment]::ExpandEnvironmentVariables($value) }
    }
    return ($parts -join ';')
}
$engine = (Get-Process -Id $PID).Path
$probe = @'
$ErrorActionPreference = 'Stop'
try {
    Set-Location -LiteralPath ([IO.Path]::GetTempPath())
    $version = node --version
    if ($LASTEXITCODE -ne 0 -or $version -notmatch '^v(\d+\.\d+\.\d+)$' -or [version]$Matches[1] -lt [version]'22.20.0') { exit 1 }
    npm --version | Out-Null
    if ($LASTEXITCODE -ne 0) { exit 1 }
    npx --version | Out-Null
    if ($LASTEXITCODE -ne 0) { exit 1 }
    $nodePath = node -p 'process.execPath'
    if ($LASTEXITCODE -ne 0 -or $nodePath -like '*\AI-Workshop\node\*') { exit 1 }
    $paths = @((Split-Path (Get-Command npm -CommandType Application,ExternalScript).Source), (Split-Path (Get-Command npx -CommandType Application,ExternalScript).Source), (Split-Path $nodePath)) | Select-Object -Unique
    Write-Output "Verified Node toolchain. Prepend these directories to PATH: $($paths -join ';')"
} catch { exit 1 }
'@
function Test-FreshTerminal([string]$proposedUserPath) {
    $savedPath = $env:Path
    $savedMultishell = $env:FNM_MULTISHELL_PATH
    try {
        $env:Path = Get-TerminalPath $proposedUserPath
        $env:FNM_MULTISHELL_PATH = $null
        $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($probe))
        $result = & $engine -NoLogo -NonInteractive -EncodedCommand $encoded
        if ($LASTEXITCODE -eq 0) {
            return ($result | Where-Object { $_ -like 'Verified Node toolchain.*' } | Select-Object -Last 1)
        }
    } finally {
        $env:Path = $savedPath
        $env:FNM_MULTISHELL_PATH = $savedMultishell
    }
}
function Download-Verified($url, $file, $digest) {
    Invoke-WebRequest -UseBasicParsing $url -OutFile $file
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $digest) { throw "Checksum mismatch for $url." }
}
$stage = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $stage | Out-Null
Push-Location -LiteralPath $stage
$lock = $null
$originalPath = $env:Path
$originalRoot = $env:FNM_DIR
try {
    $ready = Test-FreshTerminal
    if ($ready) { Write-Output $ready; return }
    $env:Path = Get-TerminalPath
    foreach ($manager in 'nvm','volta','mise','nodenv','asdf') {
        if (Get-Command $manager -ErrorAction SilentlyContinue) { throw "Repair the existing $manager installation before continuing." }
    }
    $processor = $env:PROCESSOR_ARCHITEW6432
    if (!$processor) { $processor = $env:PROCESSOR_ARCHITECTURE }
    $arch = switch ($processor) {
        'AMD64' { 'x64' }
        'ARM64' { 'arm64' }
        default { throw 'Unsupported Windows processor.' }
    }
    $managerZip = Join-Path $stage 'fnm.zip'
    Download-Verified 'https://github.com/Schniz/fnm/releases/download/v1.39.0/fnm-windows.zip' $managerZip '8183bed4348cb78fdfd8abb3d1247fbeab7b2082f941363929c61e747c001e10'
    Expand-Archive -LiteralPath $managerZip -DestinationPath (Join-Path $stage 'manager')
    $candidate = (Get-ChildItem (Join-Path $stage 'manager') -Recurse -File -Filter fnm.exe).FullName
    $config = & $candidate env --json | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or !$config.FNM_DIR) { throw 'Could not locate the fnm user directory.' }
    $root = $config.FNM_DIR
    $env:FNM_DIR = $root
    $lock = [IO.File]::Open((Join-Path $root '.setup.lock'), 'OpenOrCreate', 'ReadWrite', 'None')
    $existing = Get-Command fnm.exe -ErrorAction SilentlyContinue
    $bin = Join-Path $root 'bin'
    [IO.Directory]::CreateDirectory($bin) | Out-Null
    $fnm = if ($existing) { $existing.Source } else { Join-Path $bin 'fnm.exe' }
    if (Test-Path -LiteralPath $fnm) {
        if ((Get-FileHash $fnm).Hash -ne (Get-FileHash $candidate).Hash) { throw 'Preserve the existing fnm installation. Its version differs from the verified release.' }
    } else { [IO.File]::Copy($candidate, $fnm) }
    $dist = 'https://nodejs.org/dist'
    $release = Invoke-RestMethod "$dist/index.json" | ForEach-Object { $_ } |
        Where-Object { $_.lts -is [string] -and $_.lts -and $_.version -match '^v\d+\.\d+\.\d+$' } |
        Sort-Object { [version]$_.version.Substring(1) } -Descending | Select-Object -First 1
    if (!$release) { throw 'No LTS release found in the official release index.' }
    $version = $release.version
    $name = "node-$version-win-$arch"
    $archive = "$name.zip"
    $manifest = (Invoke-WebRequest -UseBasicParsing "$dist/$version/SHASUMS256.txt").Content
    if ($manifest -is [byte[]]) { $manifest = [Text.Encoding]::UTF8.GetString($manifest) }
    $entries = [regex]::Matches($manifest, "(?m)^([a-fA-F0-9]{64}) +$([regex]::Escape($archive))\r?$")
    if ($entries.Count -ne 1) { throw "Missing unique checksum for $archive." }
    $zip = Join-Path $stage $archive
    Download-Verified "$dist/$version/$archive" $zip $entries[0].Groups[1].Value
    $versionRoot = Join-Path $root "node-versions\$version"
    $runtime = Join-Path $versionRoot 'installation'
    if (!(Test-Path -LiteralPath $runtime)) {
        [IO.Directory]::CreateDirectory($versionRoot) | Out-Null
        $unpack = Join-Path $versionRoot ([guid]::NewGuid().ToString())
        try {
            Expand-Archive -LiteralPath $zip -DestinationPath $unpack
            [IO.Directory]::Move((Join-Path $unpack $name), $runtime)
        } finally { if (Test-Path $unpack) { Remove-Item -LiteralPath $unpack -Recurse -Force } }
    }
    if ((& (Join-Path $runtime 'node.exe') --version) -ne $version) { throw 'Node version verification failed.' }
    & $fnm default $version
    if ($LASTEXITCODE -ne 0) { throw 'Could not set the fnm default.' }
    $default = Join-Path $root 'aliases\default'
    # Bare npm and npx also work under a restrictive PowerShell script policy.
    foreach ($tool in 'npm','npx') {
        $wrapper = Join-Path $bin "$tool.cmd"
        $body = "@echo off`r`n`"%~dp0..\aliases\default\$tool.cmd`" %*`r`n"
        if (Test-Path -LiteralPath $wrapper) {
            if ([IO.File]::ReadAllText($wrapper) -ne $body) { throw "Preserve existing $wrapper." }
        } else { [IO.File]::WriteAllText($wrapper, $body, [Text.Encoding]::ASCII) }
    }
    # Retain unexpanded variables in existing PATH entries. Notify Explorer so
    # terminals launched after setup inherit the new user environment.
    $key = [Microsoft.Win32.Registry]::CurrentUser.CreateSubKey('Environment')
    try {
        $oldUserPath = $key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
        $entries = @($bin, $default) + @($oldUserPath -split ';' | Where-Object { $_ -and $_ -notin @($bin,$default) })
        $newUserPath = $entries -join ';'
        if ($newUserPath -ne $oldUserPath) {
            if (!(Test-FreshTerminal $newUserPath)) { throw 'The proposed user PATH does not provide working Node, npm and npx in a fresh PowerShell.' }
            if (!('FnmSetup.EnvironmentNotice' -as [type])) {
                Add-Type -Namespace FnmSetup -Name EnvironmentNotice -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("user32.dll", CharSet=System.Runtime.InteropServices.CharSet.Unicode)]
public static extern System.IntPtr SendMessageTimeout(System.IntPtr window, uint msg, System.UIntPtr wParam,
    string lParam, uint flags, uint timeout, out System.UIntPtr result);
'@
            }
            $key.SetValue('Path', $newUserPath, [Microsoft.Win32.RegistryValueKind]::ExpandString)
            $result = [UIntPtr]::Zero
            $null = [FnmSetup.EnvironmentNotice]::SendMessageTimeout([IntPtr]65535, 26, [UIntPtr]::Zero, 'Environment', 2, 2000, [ref]$result)
        }
    } finally { $key.Dispose() }
    $ready = Test-FreshTerminal
    if (!$ready) { throw 'Node, npm or npx failed in a fresh PowerShell session. Check the terminal profile and machine PATH.' }
    Write-Output $ready
} finally {
    if ($lock) { $lock.Dispose() }
    $env:Path = $originalPath
    $env:FNM_DIR = $originalRoot
    Pop-Location
    Remove-Item -LiteralPath $stage -Recurse -Force
}
