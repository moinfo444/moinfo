@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 20+ first. & pause & exit /b 1)
npm install
npx playwright install chromium firefox
pause
