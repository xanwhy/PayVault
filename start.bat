@echo off
cd /d "%~dp0"
start "PayVault" /min python -m http.server 8765
ping -n 2 127.0.0.1 >nul
start "" "http://127.0.0.1:8765/html/index.html"
