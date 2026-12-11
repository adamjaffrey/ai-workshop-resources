# Workshop Node setup v1. Run in Windows PowerShell or PowerShell on Windows.
$ErrorActionPreference = 'Stop'
function Test-NodeTools {
    try {
        $version = & node.exe --version
        if ($LASTEXITCODE -ne 0 -or $version -notmatch '^v(\d+\.\d+\.\d+)$') { return $false }
        if ([version]$Matches[1] -lt [version]'22.20.0') { return $false }
        & npm.cmd --version | Out-Null
        if ($LASTEXITCODE -ne 0) { return $false }
        & npx.cmd --version | Out-Null
        return ($LASTEXITCODE -eq 0)
    } catch { return $false }
}
if (Test-NodeTools) {
    Write-Output 'Node, npm and npx verified on the current PATH.'
    return
}
$root = Join-Path $env:LOCALAPPDATA 'AI-Workshop\node'
$originalPath = $env:Path
if (Test-Path -LiteralPath $root) {
    foreach ($bundle in (Get-ChildItem -LiteralPath $root -Directory -Filter 'bundle.*')) {
        if (!(Test-Path -LiteralPath (Join-Path $bundle.FullName 'ready'))) { continue }
        $bin = Join-Path $bundle.FullName 'runtime'
        if (@('node.exe','npm.cmd','npx.cmd' | Where-Object { !(Test-Path -LiteralPath (Join-Path $bin $_) -PathType Leaf) }).Count) { continue }
        $env:Path = "$bin;$originalPath"
        if (Test-NodeTools) {
            Write-Output "Verified Node toolchain. Prepend this directory to PATH: $bin"
            return
        }
        $env:Path = $originalPath
    }
}
$processor = $env:PROCESSOR_ARCHITEW6432
if (!$processor) { $processor = $env:PROCESSOR_ARCHITECTURE }
$arch = switch ($processor) {
    'ARM64' { 'arm64' }
    'AMD64' { 'x64' }
    default { throw "Unsupported Windows processor: $processor" }
}
$dist = 'https://nodejs.org/dist'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
$releases = Invoke-RestMethod "$dist/index.json"
$release = $releases |
    Where-Object { $_.lts -is [string] -and $_.lts -and $_.version -match '^v\d+\.\d+\.\d+$' } |
    Sort-Object { [version]$_.version.Substring(1) } -Descending | Select-Object -First 1
if (!$release) { throw 'No LTS release found in the official release index.' }
$version = $release.version
$name = "node-$version-win-$arch"
$archive = "$name.zip"
$stage = Join-Path $root ('bundle.' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $stage -Force | Out-Null
try {
    $manifest = Join-Path $stage 'SHASUMS256.txt'
    Invoke-WebRequest "$dist/$version/SHASUMS256.txt" -UseBasicParsing -OutFile $manifest
    $checksums = [IO.File]::ReadAllText($manifest)
    $entries = [regex]::Matches([string]$checksums, "(?m)^([a-f0-9]{64}) +$([regex]::Escape($archive))\r?$")
    if ($entries.Count -ne 1) { throw "No unique SHA-256 entry for $archive." }
    $zip = Join-Path $stage $archive
    Invoke-WebRequest "$dist/$version/$archive" -UseBasicParsing -OutFile $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $entries[0].Groups[1].Value) {
        throw "Checksum mismatch for $archive."
    }
    Expand-Archive -LiteralPath $zip -DestinationPath $stage
    $bin = Join-Path $stage 'runtime'
    Move-Item -LiteralPath (Join-Path $stage $name) -Destination $bin
    Remove-Item -LiteralPath $zip
    foreach ($tool in 'node.exe','npm.cmd','npx.cmd') {
        if (!(Test-Path -LiteralPath (Join-Path $bin $tool) -PathType Leaf)) { throw "Missing bundled $tool." }
    }
    $env:Path = "$bin;$originalPath"
    if ((& node.exe --version) -ne $version -or !(Test-NodeTools)) { throw 'Bundle verification failed.' }
    New-Item -ItemType File -Path (Join-Path $stage 'ready') | Out-Null
    Write-Output "Verified Node toolchain. Prepend this directory to PATH: $bin"
} finally {
    $env:Path = $originalPath
    if (!(Test-Path -LiteralPath (Join-Path $stage 'ready'))) { Remove-Item -LiteralPath $stage -Recurse -Force }
}
