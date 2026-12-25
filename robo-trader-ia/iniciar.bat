@echo off
rem Instala o que falta, compila o painel e abre o robo em http://127.0.0.1:8000
cd /d "%~dp0"
if not exist .venv python -m venv .venv || exit /b 1
.venv\Scripts\python -m pip install -q -r backend\requirements.txt || exit /b 1
pushd frontend
call npm ci --no-audit --no-fund || exit /b 1
call npm run build || exit /b 1
popd
echo Painel: http://127.0.0.1:8000  (Ctrl+C encerra)
cd backend
..\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
