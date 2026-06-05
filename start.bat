@echo off
REM ============================================================
REM  Student Check-In - Windows launcher
REM  Double-click this file to start the app.
REM ============================================================
title Student Check-In
cd /d "%~dp0"

echo.
echo   Starting Student Check-In...
echo.

REM --- Make sure Node.js is installed ---
where node >nul 2>nul
if errorlevel 1 (
  echo   Node.js is not installed.
  echo.
  echo   Please install it once from:  https://nodejs.org/  ^(choose the LTS version^)
  echo   Then double-click this file again.
  echo.
  pause
  exit /b 1
)

REM --- Install dependencies the first time only ---
if not exist "node_modules" (
  echo   First-time setup: installing dependencies ^(this only happens once^)...
  call npm install
  if errorlevel 1 (
    echo.
    echo   Setup failed. Make sure you have an internet connection and try again.
    pause
    exit /b 1
  )
)

REM --- Open the two screens in the default browser ---
echo   Opening the check-in kiosk and advisor dashboard in your browser...
start "" "http://localhost:3000/"
start "" "http://localhost:3000/dashboard.html"

echo.
echo   The app is running. Keep this window open.
echo   Close this window ^(or press Ctrl+C^) when you are done for the day.
echo.

node server.js
pause
