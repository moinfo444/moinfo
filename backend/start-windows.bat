@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 20 or newer is required. & pause & exit /b 1)
if not exist node_modules call npm install
if not exist node_modules\playwright (echo Installing browser automation dependencies... & npm install)
node server.js
pause
