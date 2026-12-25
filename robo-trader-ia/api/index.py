"""Entrada da função na Vercel (versão para celular)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

from app.cloud import app  # noqa: E402,F401
