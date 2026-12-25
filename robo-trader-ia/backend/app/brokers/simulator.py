"""Corretora simulada: registra operações fictícias no SQLite."""
from __future__ import annotations

from ..db import Database
from ..models import Candle, Settings, TIMEFRAMES_MS, apply_slippage, settle
from .base import BrokerAdapter


class SimulatedBroker(BrokerAdapter):
    id = "simulador"
    name = "Simulador interno"
    is_real_money = False
    officially_authorized = True

    def __init__(self, db: Database):
        self.db = db
        self.account = ""
        self.initial_balance = 0.0

    def balance(self) -> float:
        r = self.db.one("SELECT COALESCE(SUM(pnl),0) AS x FROM trades WHERE account=?", (self.account,))
        return round(self.initial_balance + r["x"], 2)

    def place_order(self, order: dict) -> int:
        cols = ", ".join(order)
        cur = self.db.execute(f"INSERT INTO trades({cols}, mode, status) VALUES({', '.join('?' * len(order))}, 'simulacao', 'aberta')",
                              order.values())
        return cur.lastrowid

    @staticmethod
    def build_order(account: str, source: str, kind: str, signal_id: int, signal: dict, asset: str, timeframe: str,
                    price: float, now: int, s: Settings) -> dict:
        tf = TIMEFRAMES_MS[timeframe]
        return {
            "account": account, "source": source, "data_kind": kind, "signal_id": signal_id, "asset": asset,
            "timeframe": timeframe, "strategy": signal["strategy"], "direction": signal["direction"],
            "score": signal["score"], "candle_time": signal["candle_time"], "opened_at": now,
            "expires_at": signal["candle_time"] + tf * (1 + s.expiry_candles),
            "stake": s.stake, "payout": s.payout, "fee": s.fee, "market_price": price,
            "entry_price": apply_slippage(signal["direction"], price, s.slippage_bps),
        }

    def settle_due(self, account: str, asset: str, candles: list[Candle], lookup) -> list[dict]:
        """Liquida pelo fechamento da vela que termina exatamente na expiração."""
        if not candles:
            return []
        done, by_time = [], {k.t: k for k in candles}
        for tr in self.db.query("SELECT * FROM trades WHERE account=? AND asset=? AND status='aberta'", (account, asset)):
            exit_t = tr["expires_at"] - TIMEFRAMES_MS[tr["timeframe"]]
            if candles[-1].t < exit_t:
                continue
            k = by_time.get(exit_t) or lookup(tr["source"], asset, tr["timeframe"], exit_t)
            if k is None:
                self.void(tr["id"], "sem preço de fechamento na expiração")
                done.append({**tr, "status": "anulada", "pnl": 0.0})
                continue
            status, pnl = settle(tr["direction"], tr["entry_price"], k.c, tr["stake"], tr["payout"], tr["fee"])
            self.db.execute("UPDATE trades SET status=?, pnl=?, exit_price=?, closed_at=expires_at WHERE id=? AND status='aberta'",
                            (status, pnl, k.c, tr["id"]))
            done.append({**tr, "status": status, "pnl": pnl, "exit_price": k.c})
        return done

    def void(self, trade_id: int, note: str) -> None:
        self.db.execute("UPDATE trades SET status='anulada', pnl=0, closed_at=expires_at, note=? WHERE id=? AND status='aberta'",
                        (note, trade_id))

    def void_open(self, account_like: str, note: str) -> int:
        rows = self.db.query("SELECT id FROM trades WHERE account LIKE ? AND status='aberta'", (account_like,))
        for r in rows:
            self.void(r["id"], note)
        return len(rows)
