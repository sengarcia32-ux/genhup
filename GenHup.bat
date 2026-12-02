@echo off
REM Double-click this to open the GenHup desktop app.
cd /d "%~dp0python"
python -m genhup %*
if errorlevel 1 pause
