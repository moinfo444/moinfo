$ErrorActionPreference = 'Stop'
$RepoRaw = 'https://raw.githubusercontent.com/moinfo444/eltawfer-ai-pro/main/backend'
$InstallRoot = Join-Path $env:LOCALAPPDATA 'MoinfoAIPro\backend'
$AgentDir = Join-Path $InstallRoot 'local-agent'
New-Item -ItemType Directory -Force -Path $AgentDir | Out-Null
Write-Host '=== Moinfo AI Pro - First-time local agent setup ===' -ForegroundColor Cyan
function Refresh-Path { $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') }
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if (-not $winget) { throw 'Node.js 20+ is required. Install it from https://nodejs.org/ then run this setup again.' }
  Write-Host 'Installing Node.js LTS using Windows Package Manager...' -ForegroundColor Yellow
  winget install --id OpenJS.NodeJS.LTS --exact --silent --accept-package-agreements --accept-source-agreements
  Refresh-Path
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { throw 'Node.js was installed or updated. Close this window, reopen PowerShell, and run setup again.' }
}
$version = (& node -p "process.versions.node").Trim()
$major = [int]($version.Split('.')[0])
if ($major -lt 20) { throw "Node.js 20+ required. Current version: $version" }
Write-Host "Node.js $version detected" -ForegroundColor Green
$files = @(
  @{ Url = "$RepoRaw/package.json"; Path = (Join-Path $InstallRoot 'package.json') },
  @{ Url = "$RepoRaw/server.js"; Path = (Join-Path $InstallRoot 'server.js') },
  @{ Url = "$RepoRaw/start-windows.bat"; Path = (Join-Path $InstallRoot 'start-windows.bat') },
  @{ Url = "$RepoRaw/local-agent/browser-controller.js"; Path = (Join-Path $AgentDir 'browser-controller.js') }
)
foreach ($file in $files) {
  Invoke-WebRequest -UseBasicParsing -Uri $file.Url -OutFile $file.Path
}
Push-Location $InstallRoot
try {
  npm install --no-audit --no-fund
  npx playwright install chromium
} finally { Pop-Location }
$start = Join-Path $InstallRoot 'start-windows.bat'
$startup = [Environment]::GetFolderPath('Startup')
$shortcutPath = Join-Path $startup 'Moinfo AI Pro Local Agent.lnk'
$wsh = New-Object -ComObject WScript.Shell
$shortcut = $wsh.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $env:ComSpec
$shortcut.Arguments = '/c "' + $start + '"'
$shortcut.WorkingDirectory = $InstallRoot
$shortcut.Save()
Start-Process -FilePath $env:ComSpec -ArgumentList "/c `"$start`"" -WorkingDirectory $InstallRoot
Write-Host ''
Write-Host 'Setup completed. The local agent console should now be open.' -ForegroundColor Green
Write-Host 'Return to the Moinfo AI Pro page and click: Verify setup completion.' -ForegroundColor Cyan
