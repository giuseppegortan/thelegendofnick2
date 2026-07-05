@echo off
setlocal
set PORT=8123
cd /d "%~dp0"

echo Avvio server locale sulla porta %PORT% ...
start "" "http://localhost:%PORT%/index.html"
python -m http.server %PORT%
