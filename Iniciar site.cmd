@echo off
setlocal
cd /d "%~dp0"
set "PATH=%~dp0.tools\node-v22.23.5-win-x64;%PATH%"
if not exist "%~dp0.tools\node-v22.23.5-win-x64\node.exe" (
  echo Node.js local nao encontrado na pasta .tools.
  pause
  exit /b 1
)
echo Site local: http://localhost:3000
echo Mantenha esta janela aberta enquanto estiver editando.
call npm.cmd run dev -- --hostname 0.0.0.0 --port 3000
pause

