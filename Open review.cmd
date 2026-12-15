@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo This preview requires Node.js 22 or 24. Please install Node.js and try again.
  pause
  exit /b 1
)
node qa/preview.mjs --open
pause
