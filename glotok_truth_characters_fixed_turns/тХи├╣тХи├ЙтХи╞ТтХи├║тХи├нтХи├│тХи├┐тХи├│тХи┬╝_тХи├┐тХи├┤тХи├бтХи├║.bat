@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "Glotok Truth Server" /min cmd /c "py -3 -m http.server 8000"
) else (
  start "Glotok Truth Server" /min cmd /c "python -m http.server 8000"
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8000
echo Server is running. Close the server window or press Ctrl+C there to stop it.
pause
