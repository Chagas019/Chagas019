"""Modo assistido: o robô avisa, a PESSOA opera na corretora e informa o resultado.

Nada aqui se conecta à IQ Option. Os limites de risco valem também para as entradas manuais.
"""
from __future__ import annotations

from .db import Database
from .models import TIMEFRAMES_MS, Settings, settle
from .risk import RiskManager

RESULTS = ("vitoria", "derrota", "empate")
REGISTER_LIMIT_MS = 10 * 60_000  # depois disso não se registra mais entrada no sinal


class Assist:
    def __init__(self, db: Database, risk: RiskManager):
        self.db, self.risk = db, risk
        self.enabled: bool = db.get("assist", False)
        self.alerts: list[dict] = []

    def set_enabled(self, on: bool) -> None:
        self.enabled = on
        self.alerts = []
        self.db.set("assist", on)
        self.db.event("info", f"Modo assistido {'ligado' if on else 'desligado'}")

    def status(self, s: Settings, now: int) -> dict:
        _, start = self.risk.day(now)
        r = self.db.one("SELECT COALESCE(SUM(pnl),0) AS pnl, COUNT(*) AS n FROM manual_entries WHERE created_at>=?", (start,))
        pending = self.db.one("SELECT COALESCE(SUM(stake),0) AS x, COUNT(*) AS n FROM manual_entries WHERE result IS NULL")
        reason = None
        if r["pnl"] - pending["x"] - s.stake < -s.daily_loss_limit - 1e-9:
            reason = "Avisos bloqueados: suas entradas de hoje já comprometem o limite de perda diária."
        elif r["n"] >= s.max_trades_day:
            reason = f"Avisos bloqueados: você já registrou {r['n']} entradas hoje, o limite."
        elif pending["x"] + s.stake > s.max_exposure + 1e-9:
            reason = "Avisos suspensos: informe o resultado das entradas pendentes."
        return {"enabled": self.enabled, "blocked": reason, "pnl_today": round(r["pnl"], 2), "entries_today": r["n"],
                "pending": pending["n"], "alerts": [a for a in self.alerts if a["valid_until"] > now]}

    def offer(self, signal_id: int, sig: dict, s: Settings, now: int) -> None:
        if not self.enabled or sig["data_kind"] != "real" or self.status(s, now)["blocked"]:
            return
        tf = TIMEFRAMES_MS[sig["timeframe"]]
        self.alerts = [a for a in self.alerts if a["valid_until"] > now] + [{
            "signal_id": signal_id, "asset": sig["asset"], "direction": sig["direction"], "score": sig["score"],
            "expiry_minutes": sig["expiry_minutes"], "stake": s.stake, "price": sig["price"],
            "valid_until": sig["candle_time"] + tf + min(60_000, tf // 3)}]

    def register(self, signal_id: int, s: Settings, now: int) -> int:
        sig = self.db.one("SELECT * FROM signals WHERE id=?", (signal_id,))
        if not sig or sig["data_kind"] != "real" or sig["direction"] == "SEM ENTRADA":
            raise ValueError("sinal inexistente ou sem entrada")
        if now - sig["created_at"] > REGISTER_LIMIT_MS:
            raise ValueError("este sinal é antigo demais para registrar uma entrada")
        if self.db.one("SELECT 1 FROM manual_entries WHERE signal_id=?", (signal_id,)):
            raise ValueError("esta entrada já foi registrada")
        self.alerts = [a for a in self.alerts if a["signal_id"] != signal_id]
        return self.db.execute(
            "INSERT INTO manual_entries(signal_id, created_at, asset, direction, stake, payout) VALUES(?,?,?,?,?,?)",
            (signal_id, now, sig["asset"], sig["direction"], s.stake, s.payout)).lastrowid

    def finish(self, entry_id: int, result: str) -> None:
        e = self.db.one("SELECT * FROM manual_entries WHERE id=?", (entry_id,))
        if not e or e["result"] is not None or result not in RESULTS:
            raise ValueError("entrada inexistente, já encerrada ou resultado inválido")
        exit_ = {"vitoria": 2, "derrota": 0, "empate": 1}[result]
        _, pnl = settle("CALL", 1, exit_, e["stake"], e["payout"], 0)
        self.db.execute("UPDATE manual_entries SET result=?, pnl=? WHERE id=?", (result, pnl, entry_id))

    def dismiss(self, signal_id: int) -> None:
        self.alerts = [a for a in self.alerts if a["signal_id"] != signal_id]

    def entries(self) -> list[dict]:
        return self.db.query("SELECT * FROM manual_entries ORDER BY id DESC LIMIT 300")
