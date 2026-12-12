@echo off
cd /d "%~dp0TORNO CNC"
set PATH=C:\Users\joaoh\AppData\Local\nodejs-portable\node-v22.23.5-win-x64;%PATH%
npx expo start --lan
pause
