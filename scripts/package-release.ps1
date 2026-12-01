<#
.SYNOPSIS
  Builds SHINOBI Desktop for Windows and collects the distributable files in .\release.

.DESCRIPTION
  1. Runs `npm run app:build` (typecheck + Vite production build + Rust release build + NSIS and MSI bundles),
     unless -SkipBuild is given.
  2. Copies into .\release\:
       SHINOBI_<version>_x64-setup.exe     NSIS installer (recommended)
       SHINOBI_<version>_x64_en-US.msi     MSI installer (for managed installs)
       SHINOBI_<version>_x64-portable.zip  the app executable alone, runs without installing
       SHA256SUMS.txt
  With -Updater it builds a signed release for the in-app updater instead
  (docs/UPDATE_SYSTEM.md in the SHINOBI project) and also writes:
       SHINOBI_<version>_x64-setup.exe.sig  minisign signature of the installer
       latest.json                         the manifest installed apps read
  -Updater needs, in the environment:
       TAURI_UPDATER_PUBKEY                public key (.key.pub content), not secret
       TAURI_SIGNING_PRIVATE_KEY           private key (secret; never commit it)
       TAURI_SIGNING_PRIVATE_KEY_PASSWORD  its password (secret)
       GITHUB_REPOSITORY or SHINOBI_UPDATER_REPO  owner/name of the repository hosting releases
  Writes only inside this repository.
#>
[CmdletBinding()]
param([switch]$SkipBuild, [switch]$Updater)

$ErrorActionPreference = 'Stop'
$Root = Split-Path $PSScriptRoot -Parent
$Desktop = Join-Path $Root 'desktop'
$Version = (Get-Content (Join-Path $Desktop 'src-tauri\tauri.conf.json') -Raw | ConvertFrom-Json).version
$Target = Join-Path $Desktop 'src-tauri\target\release'
$Out = Join-Path $Root 'release'
$Script = Join-Path $Desktop 'scripts\updater-release.ts'

function Invoke-Checked([string]$what, [scriptblock]$block) {
  & $block
  if ($LASTEXITCODE -ne 0) { throw "$what failed with exit code $LASTEXITCODE" }
}

if ($Updater) {
  if (-not $SkipBuild -and -not $env:TAURI_SIGNING_PRIVATE_KEY) { throw 'TAURI_SIGNING_PRIVATE_KEY is not set: an updater release must be signed.' }
  # Writes desktop\src-tauri\tauri.updater.conf.json (git-ignored): public key + update endpoint.
  Invoke-Checked 'updater config' { node --experimental-strip-types --no-warnings $Script config }
}

if (-not $SkipBuild) {
  Push-Location $Root
  try {
    if ($Updater) { Invoke-Checked 'npm run release:build' { npm run release:build } }
    else { Invoke-Checked 'npm run app:build' { npm run app:build } }
  } finally { Pop-Location }
}

$setup = Get-ChildItem (Join-Path $Target 'bundle\nsis') -Filter "*_${Version}_*-setup.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
$msi   = Get-ChildItem (Join-Path $Target 'bundle\msi')  -Filter "*_${Version}_*.msi" -ErrorAction SilentlyContinue | Select-Object -First 1
$exe   = Join-Path $Target 'shinobi-desktop.exe'
if (-not $setup) { throw "NSIS installer for version $Version not found under $Target\bundle\nsis" }
if (-not (Test-Path $exe)) { throw "Release executable not found: $exe" }

New-Item -ItemType Directory -Force $Out | Out-Null
Copy-Item $setup.FullName (Join-Path $Out $setup.Name) -Force
if ($msi) { Copy-Item $msi.FullName (Join-Path $Out $msi.Name) -Force }

if ($Updater) {
  # latest.json + the installer's .sig, checked against the version and tag.
  Invoke-Checked 'updater manifest' { node --experimental-strip-types --no-warnings $Script manifest --out $Out }
}

# Portable build: the release executable embeds the whole front end and the bundled archive.
$stage = Join-Path $Out 'portable'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force $stage | Out-Null
Copy-Item $exe (Join-Path $stage 'SHINOBI.exe')
@"
SHINOBI $Version (portable)

Run SHINOBI.exe. Nothing is installed and no shortcuts are created.
Requirements: Windows 10 or 11 (64-bit) with the Microsoft Edge WebView2 Runtime,
which Windows 10/11 normally include. If the window stays blank, install it from
https://developer.microsoft.com/microsoft-edge/webview2/

Your reading data (spoiler setting, saved records, journal) is stored per user in
%LOCALAPPDATA%\com.konfal0.shinobi.desktop and is shared with the installed version.
This build is not code-signed, so Windows SmartScreen may warn on first launch:
choose "More info" > "Run anyway" if you trust where you got it.
"@ | Set-Content (Join-Path $stage 'README.txt') -Encoding UTF8
$zip = Join-Path $Out "SHINOBI_${Version}_x64-portable.zip"
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip
Remove-Item $stage -Recurse -Force

$sums = Get-ChildItem $Out -File | Where-Object { $_.Name -ne 'SHA256SUMS.txt' } | ForEach-Object {
  "$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower())  $($_.Name)"
}
$sums | Set-Content (Join-Path $Out 'SHA256SUMS.txt') -Encoding ASCII

Write-Host ''
Write-Host "Release files in $Out" -ForegroundColor Green
Get-ChildItem $Out | Format-Table Name, @{n='MB';e={[math]::Round($_.Length/1MB,1)}} -AutoSize
