<#
.SYNOPSIS
  Checks prerequisites and prepares a SHINOBI Desktop development environment on Windows.

.DESCRIPTION
  Safe to run more than once. It never installs or removes system software and
  never touches anything outside this repository. When something is missing it
  tells you exactly what to install. It then:
    1. checks Node.js, npm, Rust (MSVC toolchain), the C++ build tools and WebView2;
    2. installs the project's npm dependencies from the lockfile (npm ci);
    3. offers to create .env.local from .env.example (optional; the app works offline without it);
    4. optionally runs the full check suite (typecheck, lint, tests, production front-end build).

.PARAMETER Verify
  Also run `npm run verify` after installing dependencies.

.PARAMETER NonInteractive
  Do not ask questions (skips creating .env.local). Useful in scripts and CI.

.PARAMETER SkipInstall
  Only check prerequisites; do not run npm ci.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\setup.ps1 -Verify
#>
[CmdletBinding()]
param(
  [switch]$Verify,
  [switch]$NonInteractive,
  [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$MinNode = [version]'22.12.0'
$MinRust = [version]'1.92.0'
$problems = New-Object System.Collections.Generic.List[string]

function Write-Ok($msg)   { Write-Host "  [ok]   $msg" -ForegroundColor Green }
function Write-Bad($msg)  { Write-Host "  [miss] $msg" -ForegroundColor Red }
function Write-Note($msg) { Write-Host "  [info] $msg" -ForegroundColor Yellow }
function Get-Version($text) {
  if ($text -match '(\d+)\.(\d+)\.(\d+)') { return [version]"$($Matches[1]).$($Matches[2]).$($Matches[3])" }
  return $null
}
function Test-Command($name) { return [bool](Get-Command $name -ErrorAction SilentlyContinue) }

Write-Host ''
Write-Host 'SHINOBI Desktop: environment check' -ForegroundColor Cyan
Write-Host "Repository: $Root"
Write-Host ''

if (-not $IsWindows -and $env:OS -ne 'Windows_NT') {
  Write-Note 'This script targets Windows. On other systems follow the README by hand.'
}

# --- Node.js and npm -------------------------------------------------------
if (Test-Command 'node') {
  $nodeVersion = Get-Version (node --version)
  if ($nodeVersion -ge $MinNode) { Write-Ok "Node.js $nodeVersion" }
  else {
    Write-Bad "Node.js $nodeVersion is too old (need $MinNode or newer)."
    $problems.Add('Install Node.js 22 LTS or newer: winget install OpenJS.NodeJS.LTS   (or https://nodejs.org)')
  }
} else {
  Write-Bad 'Node.js not found.'
  $problems.Add('Install Node.js 22 LTS or newer: winget install OpenJS.NodeJS.LTS   (or https://nodejs.org)')
}
if (Test-Command 'npm') { Write-Ok "npm $(npm --version)" }
else { Write-Bad 'npm not found (it ships with Node.js).' }

# --- Rust ------------------------------------------------------------------
if ((Test-Command 'rustc') -and (Test-Command 'cargo')) {
  $rustVersion = Get-Version (rustc --version)
  if ($rustVersion -ge $MinRust) { Write-Ok "Rust $rustVersion" }
  else {
    Write-Bad "Rust $rustVersion is too old (need $MinRust or newer)."
    $problems.Add('Update Rust: rustup update stable')
  }
  $host_triple = (rustc -vV | Select-String '^host:').ToString()
  if ($host_triple -match 'msvc') { Write-Ok "Rust host toolchain is MSVC ($($host_triple -replace 'host:\s*',''))" }
  else {
    Write-Bad "Rust default toolchain is not MSVC ($host_triple)."
    $problems.Add('Switch Rust to the MSVC toolchain: rustup default stable-msvc')
  }
} else {
  Write-Bad 'Rust (rustc/cargo) not found.'
  $problems.Add('Install Rust: winget install Rustlang.Rustup   then open a new terminal and run: rustup default stable-msvc')
}

# --- Microsoft C++ Build Tools ---------------------------------------------
$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
$haveCpp = $false
if (Test-Path $vswhere) {
  $vc = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath 2>$null
  if ($vc) { $haveCpp = $true; Write-Ok "MSVC C++ build tools ($vc)" }
}
if (-not $haveCpp) {
  Write-Bad 'Microsoft C++ Build Tools ("Desktop development with C++") not found.'
  $problems.Add('Install the C++ build tools: winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"')
}

# --- WebView2 runtime ------------------------------------------------------
$wv2Keys = @(
  'HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}',
  'HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}',
  'HKCU:\SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
)
$wv2 = $wv2Keys | Where-Object { Test-Path $_ } | ForEach-Object { (Get-ItemProperty $_ -ErrorAction SilentlyContinue).pv } | Where-Object { $_ -and $_ -ne '0.0.0.0' } | Select-Object -First 1
if ($wv2) { Write-Ok "WebView2 runtime $wv2" }
else {
  Write-Note 'WebView2 runtime not detected (Windows 10/11 normally include it). The app needs it to run.'
  $problems.Add('If SHINOBI shows a blank window, install WebView2: winget install Microsoft.EdgeWebView2Runtime')
}

Write-Host ''
$blocking = $problems | Where-Object { $_ -notlike 'If SHINOBI*' }
if ($problems.Count) {
  Write-Host 'To do:' -ForegroundColor Yellow
  $problems | ForEach-Object { Write-Host "  - $_" }
  Write-Host ''
}

# Node is needed for everything below; Rust/C++ only for the desktop window and installers.
if (-not (Test-Command 'node') -or -not (Test-Command 'npm')) {
  Write-Host 'Install Node.js first, open a new terminal, then run this script again.' -ForegroundColor Red
  exit 1
}

# --- Dependencies ----------------------------------------------------------
if (-not $SkipInstall) {
  Write-Host 'Installing npm dependencies from package-lock.json (npm ci)...' -ForegroundColor Cyan
  Push-Location $Root
  try {
    npm ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE" }
    Write-Ok 'Dependencies installed'
  } finally { Pop-Location }
}

# --- Optional configuration -------------------------------------------------
$envLocal = Join-Path $Root '.env.local'
if (Test-Path $envLocal) {
  Write-Ok '.env.local exists (archive updates configured locally)'
} elseif (-not $NonInteractive) {
  Write-Host ''
  Write-Host 'Optional: SHINOBI works fully offline. A Supabase URL and anon key only enable archive updates.'
  $answer = Read-Host 'Create .env.local from .env.example now? [y/N]'
  if ($answer -match '^(y|yes)$') {
    Copy-Item (Join-Path $Root '.env.example') $envLocal
    Write-Ok "Created $envLocal. Edit it and fill in the values you have."
  } else {
    Write-Note 'Skipped. You can copy .env.example to .env.local later.'
  }
}

# --- Optional verification ---------------------------------------------------
if ($Verify) {
  Write-Host ''
  Write-Host 'Running npm run verify (typecheck, lint, tests, production front-end build)...' -ForegroundColor Cyan
  Push-Location $Root
  try {
    npm run verify
    if ($LASTEXITCODE -ne 0) { throw "npm run verify failed with exit code $LASTEXITCODE" }
    Write-Ok 'All checks passed'
  } finally { Pop-Location }
}

Write-Host ''
if ($blocking.Count) {
  Write-Host 'Front-end setup is done, but the desktop window and installer need the items listed under "To do".' -ForegroundColor Yellow
  exit 2
}
Write-Host 'Ready. Next steps:' -ForegroundColor Green
Write-Host '  npm run app         # open SHINOBI with hot reload (first run compiles Rust, a few minutes)'
Write-Host '  npm run app:build   # build the Windows installers into desktop\src-tauri\target\release\bundle'
exit 0
