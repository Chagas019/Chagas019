import numpy as np
import pytest
from conftest import run

from app.backtest import BacktestRequest, metrics, run_backtest, simulate, valid_mask
from app.engine import Engine
from app.models import CALL, PUT, Candle, Settings, breakeven_rate, settle
from app.sources.replay import synthetic_candles

TF = 60_000


def rq(**k):
    return BacktestRequest(**{"source": "sintetico", "timeframe": "1m", "assets": ["A"], "slippage_bps": 0, **k})


def test_liquidacao():
    assert settle(CALL, 10, 11, 10, .8, 0) == ("vitoria", 8.0)
    assert settle(CALL, 10, 9, 10, .8, 1) == ("derrota", -11.0)
    assert settle(PUT, 10, 9, 10, .8, .5) == ("vitoria", 7.5)
    assert settle(PUT, 10, 10, 10, .8, 0) == ("empate", 0)
    assert breakeven_rate(10, .8, 0) == pytest.approx(1 / 1.8)


def test_entrada_na_abertura_seguinte_e_saida_na_expiracao(candles):
    d = np.zeros(len(candles), int)
    d[300] = 1
    t, = simulate(candles, d, "A", "x", rq(expiry_candles=3))
    assert t["entry_price"] == candles[301].o and t["exit_price"] == candles[303].c
    assert t["opened_at"] == candles[301].t and t["closed_at"] == candles[303].t + TF


def test_sem_sobreposicao_e_sem_vela_faltando(candles):
    d = np.ones(len(candles), int)
    ts = simulate(candles, d, "A", "x", rq(expiry_candles=5))
    assert all(b["opened_at"] >= a["closed_at"] for a, b in zip(ts, ts[1:]))
    broken = candles[:600] + candles[610:]
    for t in simulate(broken, np.ones(len(broken), int), "A", "x", rq(expiry_candles=5)):
        assert not (candles[600].t - 5 * TF < t["opened_at"] < candles[610].t + 199 * TF)


def test_mascara_de_qualidade(candles):
    ok = valid_mask(candles, TF, "A")
    assert not ok[198] and ok[199:].all()


def test_metricas_calculadas_a_mao():
    seq = [8, 8, -10, -10, -10, 8, 0]
    names = {8: "vitoria", -10: "derrota", 0: "empate"}
    m = metrics([{"pnl": p, "status": names[p], "opened_at": i, "closed_at": i + 1} for i, p in enumerate(seq)],
                rq(initial_balance=100), curve=True)
    assert (m["trades"], m["wins"], m["losses"], m["ties"]) == (7, 3, 3, 1)
    assert m["win_rate"] == .5 and m["pnl"] == -6 and m["return_pct"] == -6
    assert m["max_drawdown"] == 30 and m["max_drawdown_pct"] == pytest.approx(30 / 116 * 100, abs=.01)
    assert m["max_loss_streak"] == 3 and m["equity"][-1][1] == 94


def test_saldo_nunca_fica_negativo():
    m = metrics([{"pnl": -10, "status": "derrota", "opened_at": i, "closed_at": i + 1} for i in range(50)], rq(initial_balance=95))
    assert m["ruined_after"] == 9 and m["pnl"] == -90 and m["losses"] == 50


def test_limites_de_risco_reduzem_operacoes(candles):
    data = {"A": candles}
    free = run_backtest(data, rq(min_score=40, strategies=["momentum"]))
    capped = run_backtest(data, rq(min_score=40, strategies=["momentum"], apply_risk=True, max_trades_day=3))
    assert 0 < capped["total_trades"] < free["total_trades"]


def test_relatorio_por_ativo_e_estrategia():
    r = run_backtest({a: synthetic_candles(a, "1m", 900) for a in "AB"}, rq(assets=["A", "B"], min_score=50))
    assert len(r["by_strategy"]) == 5 and len(r["by_strategy_asset"]) == 10
    for s in r["by_strategy"]:
        assert s["trades"] == sum(c["trades"] for c in r["by_strategy_asset"] if c["strategy"] == s["strategy"])
    assert r["data_kind"] == "sintetico" and r["limitations"]


def test_robo_em_reproducao_opera_igual_ao_backtest(db, candles):
    """O motor ao vivo e o backtest precisam ser o mesmo sistema."""
    candles = candles[:700]
    db.save_candles("sintetico", "A", "1m", candles)
    db.set("settings", Settings(min_score=50, expiry_candles=3, daily_loss_limit=1e5, max_trades_day=500,
                                max_exposure=1e5, min_interval_s=0, initial_balance=1e6, slippage_bps=1).model_dump())

    async def go():
        eng = Engine(db)
        await eng.use_replay("sintetico", "1m", ["A"])
        await eng.start()
        while eng.robot == "rodando":
            await eng.tick()
        await eng.source.aclose()
    run(go())
    robot = db.query("SELECT * FROM trades WHERE status<>'anulada' ORDER BY opened_at")
    bt = run_backtest({"A": candles}, rq(min_score=50, expiry_candles=3, slippage_bps=1, strategies=["confluencia"]))
    ref = sorted((t for t in bt["trades"] if t["closed_at"] <= robot[-1]["expires_at"]), key=lambda t: t["opened_at"])
    # A reprodução começa após 200 velas; a primeira decisão do robô é a vela 199.
    key = lambda t: (t["candle_time"], t["direction"], round(t["entry_price"], 8), t["exit_price"], t["status"], t["pnl"])
    assert len(robot) > 20 and [key(t) for t in robot] == [key(t) for t in ref]
    assert {t["data_kind"] for t in robot} == {"sintetico"} and {t["mode"] for t in robot} == {"simulacao"}
