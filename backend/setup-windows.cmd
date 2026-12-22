@echo off
setlocal
set "PSFILE=%TEMP%\Moinfo-AI-Pro-Setup.ps1"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$u='https://raw.githubusercontent.com/moinfo444/eltawfer-ai-pro/main/backend/setup-windows.ps1'; Invoke-WebRequest -UseBasicParsing -Uri $u -OutFile '%PSFILE%'; & powershell.exe -NoProfile -ExecutionPolicy Bypass -File '%PSFILE%'"
if errorlevel 1 echo Setup did not complete. Review the error above.
pause
