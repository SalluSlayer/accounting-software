@echo off
setlocal

set "ROOT=%~dp0.."
set "NODE=%ROOT%\.tools\node-v25.9.0-win-x64\node.exe"
set "PNPM_JS=%ProgramFiles%\nodejs\node_modules\corepack\dist\pnpm.js"

if exist "%NODE%" if exist "%PNPM_JS%" (
  "%NODE%" "%PNPM_JS%" %*
  exit /b %ERRORLEVEL%
)

pnpm.cmd %*

