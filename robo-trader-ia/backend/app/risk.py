"""Gerenciamento de risco. Toda entrada passa por `check`; nada aqui aumenta apostas."""
from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

from .db import Database
from .models import Settings


class RiskManager:
    def __init__(self, db: Database, tz: str = "America/Sao_Paulo"):
        self.db, self.tz = db, ZoneInfo(tz)

    def day(self, now: int) -> tuple[str, int]:
        d = datetime.fromtimestamp(now / 1000, self.tz)
        start = d.replace(hour=0, minute=0, second=0, microsecond=0)
        return d.date().isoformat(), int(start.timestamp() * 1000)

    def status(self, account: str, s: Settings, now: int) -> dict:
        day, start = self.day(now)
        pnl = self.db.one("SELECT COALESCE(SUM(pnl),0) AS x FROM trades WHERE account=? AND closed_at>=? AND closed_at<=?",
                          (account, start, now))["x"]
        count = self.db.one("SELECT COUNT(*) AS x FROM trades WHERE account=? AND opened_at>=? AND opened_at<=?",
                            (account, start, now))["x"]
        opened = self.db.one("SELECT COALESCE(SUM(stake),0) AS stake, COALESCE(SUM(stake+fee),0) AS risk, COUNT(*) AS n "
                             "FROM trades WHERE account=? AND status='aberta'", (account,))
        last = self.db.one("SELECT MAX(opened_at) AS x FROM trades WHERE account=?", (account,))["x"]
        total = self.db.one("SELECT COALESCE(SUM(pnl),0) AS x FROM trades WHERE account=?", (account,))["x"]
        if pnl <= -s.daily_loss_limit + 1e-9:
            self.db.execute("INSERT OR IGNORE INTO risk_locks VALUES(?,?,?,?)",
                            (account, day, "limite de perda diária atingido", now))
        lock = self.db.one("SELECT reason FROM risk_locks WHERE account=? AND day=?", (account, day))
        balance = round(s.initial_balance + total, 2)
        # Pior caso: todas as operações abertas perdem.
        headroom = round(s.daily_loss_limit + pnl - opened["risk"], 2)
        need = s.stake + s.fee
        reason = None
        if lock:
            reason = f"Bloqueado até amanhã: {lock['reason']}."
        elif opened["n"] == 0 and headroom < need:
            reason = f"Bloqueado: a margem de perda de hoje ({headroom:.2f}) não cobre mais uma operação ({need:.2f})."
        elif count >= s.max_trades_day:
            reason = f"Bloqueado até amanhã: limite de {s.max_trades_day} operações por dia atingido."
        return {"day": day, "pnl_today": round(pnl, 2), "trades_today": count, "exposure": round(opened["stake"], 2),
                "open_trades": opened["n"], "headroom": headroom, "balance": balance,
                "available": round(balance - opened["risk"], 2), "last_trade_at": last,
                "locked": bool(lock), "blocked": reason is not None, "reason": reason}

    def check(self, account: str, s: Settings, now: int, asset: str, timeframe: str, candle_time: int) -> str | None:
        """None = liberado; texto = motivo da recusa."""
        st = self.status(account, s, now)
        need = s.stake + s.fee
        if st["blocked"]:
            return st["reason"]
        if self.db.one("SELECT 1 FROM trades WHERE account=? AND asset=? AND status='aberta'", (account, asset)):
            return f"Já existe operação aberta em {asset}."
        if self.db.one("SELECT 1 FROM trades WHERE account=? AND asset=? AND timeframe=? AND candle_time=?",
                       (account, asset, timeframe, candle_time)):
            return "Operação duplicada: esta vela já gerou uma entrada."
        if st["exposure"] + s.stake > s.max_exposure + 1e-9:
            return f"Limite de exposição: {st['exposure']:.2f} em aberto, máximo {s.max_exposure:.2f}."
        if st["headroom"] < need:
            return "As operações abertas já comprometem o limite de perda do dia."
        if st["last_trade_at"] is not None and now - st["last_trade_at"] < s.min_interval_s * 1000:
            left = s.min_interval_s - (now - st["last_trade_at"]) // 1000
            return f"Intervalo mínimo entre operações: faltam {left}s."
        if st["available"] < need:
            return "Saldo de simulação insuficiente."
        return None

    @staticmethod
    def refuse_loosening(old: Settings, new: Settings, pnl_today: float) -> str | None:
        """Em dia negativo não se aumenta aposta nem se afrouxa limite (sem recuperação de perdas)."""
        if pnl_today >= 0:
            return None
        raised = [label for f, label in (("stake", "valor por operação"), ("daily_loss_limit", "limite de perda diária"),
                                         ("max_exposure", "limite de exposição"), ("max_trades_day", "operações por dia"))
                  if getattr(new, f) > getattr(old, f)]
        if new.min_interval_s < old.min_interval_s:
            raised.append("intervalo mínimo")
        return f"O dia está negativo; não é permitido afrouxar: {', '.join(raised)}." if raised else None
