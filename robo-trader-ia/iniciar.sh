#!/usr/bin/env bash
# Instala o que falta, compila o painel e abre o robô em http://127.0.0.1:8000
set -euo pipefail
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r backend/requirements.txt
(cd frontend && npm ci --no-audit --no-fund && npm run build)
echo "Painel: http://127.0.0.1:${PORTA:-8000}  (Ctrl+C encerra)"
cd backend && exec ../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port "${PORTA:-8000}"
