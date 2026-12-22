# moinfo - One-Click Local Ollama + Virtual Companies Launcher (Windows)
$ErrorActionPreference = "Stop"
Write-Host "=== moinfo Local AI Launcher ===" -ForegroundColor Cyan

if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
  Write-Host "Ollama is not installed. Please install from https://ollama.com/download" -ForegroundColor Yellow
  Start-Process "https://ollama.com/download"
  exit 1
}

$env:OLLAMA_ORIGINS = "*"
$env:OLLAMA_CONTEXT_LENGTH = "64000"

$ramGB = [math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB)
$model = if ($ramGB -ge 24) { "qwen2.5-coder:14b" } else { "qwen2.5:7b" }
Write-Host "Detected RAM: $ramGB GB -> Recommended model: $model" -ForegroundColor Green

Start-Process -NoNewWindow -FilePath "ollama" -ArgumentList "serve"
Start-Sleep -Seconds 2
ollama pull $model

$vcPath = Join-Path (Split-Path $PSScriptRoot -Parent) "virtual-company\index.html"
if (Test-Path $vcPath) {
  Start-Process $vcPath
  Write-Host "Opened Virtual Companies with local Ollama ready at http://127.0.0.1:11434/v1" -ForegroundColor Green
}
