@echo off
title VentureLens Local Preview
cd /d "%~dp0"

echo Starting VentureLens backend...
start "VentureLens API" cmd /k "cd /d backend && npm.cmd install && npm.cmd start"

echo Starting VentureLens frontend preview...
start "VentureLens Frontend" cmd /k "cd /d frontend && npm.cmd install && npm.cmd run build && npm.cmd run preview -- --host 127.0.0.1 --port 4173"

echo.
echo Open the app at:
echo http://127.0.0.1:4173
echo.
echo Backend API:
echo http://127.0.0.1:5000
echo.
pause
