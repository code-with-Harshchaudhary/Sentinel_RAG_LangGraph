@echo off
setlocal
cd /d "%~dp0"
where uv >nul 2>nul
if errorlevel 1 (
  echo [Sentinel] Install uv before running the backend.
  exit /b 1
)
where npx >nul 2>nul
if errorlevel 1 (
  echo [Sentinel] Install Node.js LTS before running the frontend.
  exit /b 1
)
if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env"
  echo [Sentinel] Configure backend\.env before starting.
  notepad "backend\.env"
  exit /b 1
)
for %%D in (inputs rag_storage prompts) do if not exist "backend\data\%%D" mkdir "backend\data\%%D"
pushd "frontend"
call npx --yes bun@1 install --frozen-lockfile
if errorlevel 1 (
  popd
  exit /b 1
)
start "Sentinel frontend" cmd /k "npx --yes bun@1 run dev"
popd
pushd "backend"
echo [Sentinel] Frontend: http://localhost:5173
echo [Sentinel] API: http://127.0.0.1:9621
uv run --extra api --extra postgres sentinel-rag-server --host 127.0.0.1 --port 9621
set "RESULT=%ERRORLEVEL%"
popd
exit /b %RESULT%
