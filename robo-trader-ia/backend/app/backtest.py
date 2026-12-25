"""Backtest sem vazamento de futuro.

Regra temporal: decisão com a vela i FECHADA -> entrada na ABERTURA de i+1 (com deslizamento
contra a operação) -> saída no FECHAMENTO da vela i+expiração.
"""
from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np
from pydantic import BaseModel, Field

from .analysis.indicators import compute
from .analysis.strategies import STRATEGIES, decide
from .analysis.validation import verdict
from .models import CALL, PUT, TIMEFRAMES_MS, Candle, StrategyId, Timeframe, apply_slippage, breakeven_rate, settle
from .sources.base import MIN_CANDLES, find_gaps
from .sources.replay import kind_of


class BacktestRequest(BaseModel):
    model_config = {"extra": "forbid"}
    source: str
    timeframe: Timeframe
    assets: list[str] = Field(min_length=1, max_length=10)
    strategies: list[StrategyId] = Field(default=list(STRATEGIES), min_length=1)
    expiry_candles: int = Field(default=5, ge=1, le=60)
    min_score: float = Field(default=60, ge=40, le=95)
    payout: float = Field(default=0.80, gt=0, le=1)
    fee: float = Field(default=0, ge=0)
    slippage_bps: float = Field(default=0.5, ge=0, le=100)
    stake: float = Field(default=10, gt=0)
    initial_balance: float = Field(default=1000, gt=0)
    apply_risk: bool = False
    daily_loss_limit: float = Field(default=50, gt=0)
    max_trades_day: int = Field(default=20, ge=1)
    min_interval_s: int = Field(default=60, ge=0)


def valid_mask(candles: list[Candle], tf_ms: int, asset: str) -> np.ndarray:
    """Mesmas exigências de qualidade aplicadas ao vivo, vela a vela."""
    n = len(candles)
    bad = np.zeros(n)
    bad[find_gaps([k.t for k in candles], tf_ms, asset)] = 1
    acc = np.concatenate([[0], np.cumsum(bad)])
    ok = np.zeros(n, dtype=bool)
    for i in range(MIN_CANDLES - 1, n):
        ok[i] = acc[i + 1] - acc[i - MIN_CANDLES + 2] == 0
    c = np.array([k.c for k in candles])
    flat = np.array([k.h == k.l for k in candles])
    for i in range(9, n):
        if ok[i] and flat[i - 9:i + 1].all() and (c[i - 9:i + 1] == c[i]).all():
            ok[i] = False
    return ok


def simulate(candles: list[Candle], directions: np.ndarray, asset: str, strategy: str, rq: BacktestRequest,
             tz: str = "America/Sao_Paulo") -> list[dict]:
    tf, zone = TIMEFRAMES_MS[rq.timeframe], ZoneInfo(tz)
    ok = valid_mask(candles, tf, asset)
    trades: list[dict] = []
    free_at = last_open = -(10 ** 15)
    day_count: dict[str, int] = {}
    day_pnl: dict[str, float] = {}
    day = lambda ms: datetime.fromtimestamp(ms / 1000, zone).date().isoformat()
    for i in np.flatnonzero((directions != 0) & ok):
        x = i + rq.expiry_candles
        if x >= len(candles):
            break
        opened, expires = candles[i].t + tf, candles[i].t + tf * (1 + rq.expiry_candles)
        if candles[i + 1].t != opened or candles[x].t + tf != expires:
            continue  # não há preço contínuo entre entrada e saída
        if opened < free_at:
            continue  # uma operação por vez em cada ativo
        if rq.apply_risk:
            d = day(opened)
            if opened - last_open < rq.min_interval_s * 1000 or day_count.get(d, 0) >= rq.max_trades_day \
                    or rq.daily_loss_limit + day_pnl.get(d, 0.0) < rq.stake + rq.fee:
                continue
            day_count[d] = day_count.get(d, 0) + 1
        direction = CALL if directions[i] > 0 else PUT
        entry = apply_slippage(direction, candles[i + 1].o, rq.slippage_bps)
        status, pnl = settle(direction, entry, candles[x].c, rq.stake, rq.payout, rq.fee)
        free_at, last_open = expires, opened
        day_pnl[day(expires)] = day_pnl.get(day(expires), 0.0) + pnl
        trades.append({"asset": asset, "strategy": strategy, "direction": direction, "candle_time": candles[i].t,
                       "opened_at": opened, "closed_at": expires, "entry_price": entry, "exit_price": candles[x].c,
                       "status": status, "pnl": pnl})
    return trades


def metrics(trades: list[dict], rq: BacktestRequest, comparisons: int = 1, curve: bool = False) -> dict:
    trades = sorted(trades, key=lambda t: (t["closed_at"], t["opened_at"]))
    wins = sum(t["status"] == "vitoria" for t in trades)
    losses = sum(t["status"] == "derrota" for t in trades)
    equity = peak = rq.initial_balance
    dd = dd_pct = 0.0
    streak = worst = 0
    ruined_after = None
    points = [[trades[0]["opened_at"], round(equity, 2)]] if trades else []
    for n, t in enumerate(trades):
        if equity < rq.stake + rq.fee:  # saldo acabou: o resultado financeiro para aqui
            ruined_after = n
            break
        equity += t["pnl"]
        peak = max(peak, equity)
        dd, dd_pct = max(dd, peak - equity), max(dd_pct, (peak - equity) / peak * 100)
        streak = streak + 1 if t["status"] == "derrota" else 0 if t["status"] == "vitoria" else streak
        worst = max(worst, streak)
        points.append([t["closed_at"], round(equity, 2)])
    pnl = equity - rq.initial_balance
    out = {"trades": len(trades), "wins": wins, "losses": losses, "ties": len(trades) - wins - losses,
           "win_rate": wins / (wins + losses) if wins + losses else None, "pnl": round(pnl, 2),
           "return_pct": round(pnl / rq.initial_balance * 100, 2), "max_drawdown": round(dd, 2),
           "max_drawdown_pct": round(dd_pct, 2), "max_loss_streak": worst,
           "avg_pnl": round(sum(t["pnl"] for t in trades) / len(trades), 3) if trades else None,
           "ruined_after": ruined_after,
           "validation": verdict(wins, losses, breakeven_rate(rq.stake, rq.payout, rq.fee), comparisons)}
    if curve:
        step = max(1, len(points) // 400)
        out["equity"] = points[::step] + ([points[-1]] if points and (len(points) - 1) % step else [])
    return out


def run_backtest(data: dict[str, list[Candle]], rq: BacktestRequest, tz: str = "America/Sao_Paulo") -> dict:
    short = [a for a in rq.assets if len(data.get(a, [])) <= MIN_CANDLES + rq.expiry_candles]
    if short:
        raise ValueError(f"histórico insuficiente para: {', '.join(short)}")
    strategies = list(dict.fromkeys(rq.strategies))
    assets = list(dict.fromkeys(rq.assets))
    trades: list[dict] = []
    for asset in assets:
        df = compute(data[asset])
        for sid in strategies:
            trades += simulate(data[asset], decide(df, sid, rq.min_score)["dir"].to_numpy(), asset, sid, rq, tz)

    tests = len(strategies)
    by_strategy = []
    for sid in strategies:
        mine = [t for t in trades if t["strategy"] == sid]
        lo = min(data[a][0].t for a in assets)
        hi = max(data[a][-1].t for a in assets)
        cut = lo + (hi - lo) * 0.7
        by_strategy.append({"strategy": sid, "name": STRATEGIES[sid].name, **metrics(mine, rq, tests, curve=True),
                            "first_70": metrics([t for t in mine if t["opened_at"] < cut], rq)["win_rate"],
                            "last_30": metrics([t for t in mine if t["opened_at"] >= cut], rq)["win_rate"]})
    cells = [{"strategy": sid, "asset": a, **metrics([t for t in trades if t["strategy"] == sid and t["asset"] == a],
                                                     rq, tests * len(assets))} for sid in strategies for a in assets]
    return {
        "params": rq.model_dump(), "data_kind": kind_of(rq.source), "breakeven": breakeven_rate(rq.stake, rq.payout, rq.fee),
        "period": {a: {"candles": len(data[a]), "start": data[a][0].t, "end": data[a][-1].t,
                       "gaps": len(find_gaps([k.t for k in data[a]], TIMEFRAMES_MS[rq.timeframe], a))} for a in assets},
        "by_strategy": by_strategy, "by_strategy_asset": cells,
        "trades": sorted(trades, key=lambda t: -t["opened_at"])[:300], "total_trades": len(trades),
        "limitations": [
            "Payout fixo: na corretora ele muda por ativo, horário e expiração.",
            "Os preços vêm da fonte indicada e diferem dos preços da IQ Option, principalmente em ativos OTC.",
            "A entrada usa a abertura da vela seguinte mais o deslizamento; atrasos e recusas de ordem não são modelados.",
            "Cada estratégia é avaliada isoladamente, com uma operação por vez em cada ativo e valor fixo.",
            "O p-valor é corrigido pelas estratégias comparadas nesta execução, não por execuções repetidas com outros parâmetros.",
        ],
    }
