import pytest
from conftest import run

from app.engine import Conflict


async def next_alert(eng, src):
    while True:
        src.i += 1
        eng.assist.alerts = []
        await eng.tick()
        if eng.assist.alerts:
            return eng.assist.alerts[-1]


def test_avisa_registra_e_respeita_limite(live, db):
    eng, src = live
    eng.assist.set_enabled(True)

    async def go():
        await eng.update_settings(eng.settings.model_copy(update={"daily_loss_limit": 20, "initial_balance": 1e6}))
        # A conta simulada não deve travar antes das entradas manuais neste teste.
        eng.risk.check = lambda *a: None
        await eng.start()
        for _ in range(2):
            a = await next_alert(eng, src)
            sig = db.one("SELECT * FROM signals WHERE id=?", (a["signal_id"],))
            assert a["direction"] == sig["direction"] and sig["action"] == "simulada" and a["stake"] == 10
            assert a["valid_until"] == sig["candle_time"] + 80_000
            eng.assist.register(a["signal_id"], eng.settings, src.now())
            with pytest.raises(ValueError, match="já foi"):
                eng.assist.register(a["signal_id"], eng.settings, src.now())
            eng.assist.finish(eng.assist.entries()[0]["id"], "derrota")
        st = eng.assist.status(eng.settings, src.now())
        assert st["pnl_today"] == -20 and "limite de perda" in st["blocked"]
        for _ in range(60):
            src.i += 1
            await eng.tick()
        assert not eng.assist.alerts
        with pytest.raises(Conflict):  # sem recuperar perda aumentando o valor
            await eng.update_settings(eng.settings.model_copy(update={"stake": 15}))
    run(go())


def test_desligado_ou_sem_preco_real_nao_avisa(live, db):
    eng, src = live
    sig = {"data_kind": "real", "timeframe": "1m", "asset": "A", "direction": "CALL", "score": 60, "expiry_minutes": 1,
           "price": 1, "candle_time": src.now()}
    eng.assist.offer(1, sig, eng.settings, src.now())
    eng.assist.set_enabled(True)
    for kind in ("historico", "sintetico"):
        eng.assist.offer(1, {**sig, "data_kind": kind}, eng.settings, src.now())
    assert not eng.assist.alerts
    eng.assist.offer(1, sig, eng.settings, src.now())
    assert len(eng.assist.alerts) == 1


def test_resultado_so_uma_vez(live, db):
    eng, src = live
    with pytest.raises(ValueError):
        eng.assist.register(999, eng.settings, src.now())
    with pytest.raises(ValueError):
        eng.assist.finish(1, "vitoria")
