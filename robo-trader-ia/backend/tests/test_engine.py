import pytest
from conftest import run

from app.brokers.base import IntegrationUnavailable, real_mode_gates
from app.brokers.iqoption import IQOptionAdapter
from app.engine import Conflict, Engine
from app.models import Settings


async def advance(eng, src, n):
    for _ in range(n):
        src.i += 1
        await eng.tick()


def trades(db, where="1"):
    return db.query(f"SELECT * FROM trades WHERE {where}")


def test_parado_nao_gera_sinal(live, db):
    eng, src = live
    run(advance(eng, src, 30))
    assert not db.query("SELECT * FROM signals") and not trades(db)
    assert eng.snapshot()["connection"]["status"] == "online"


def test_rodando_opera_e_liquida(live, db):
    eng, src = live

    async def go():
        await eng.start()
        await advance(eng, src, 150)
    run(go())
    done = trades(db, "status IN ('vitoria','derrota')")
    assert done and {t["stake"] for t in trades(db)} == {10.0}  # valor sempre fixo, mesmo após perdas
    by_t = {k.t: k for k in src.data}
    for t in done:
        assert t["market_price"] == by_t[t["candle_time"] + 60_000].o
        assert t["exit_price"] == by_t[t["expires_at"] - 60_000].c
    sigs = db.query("SELECT direction FROM signals")
    assert len(sigs) == 150 and any(s["direction"] == "SEM ENTRADA" for s in sigs)


def test_mesma_vela_nao_repete_nem_apos_reinicio(live, db):
    eng, src = live

    async def go():
        await eng.start()
        while not trades(db):
            await advance(eng, src, 1)
        n = len(trades(db)), len(db.query("SELECT id FROM signals"))
        for _ in range(5):
            await eng.tick()
        again = Engine(db, source_factory=lambda _: src)
        await again.start()
        await again.tick()
        assert (len(trades(db)), len(db.query("SELECT id FROM signals"))) == n
    run(go())


def test_pausado_registra_sinal_sem_operar(live, db):
    eng, src = live

    async def go():
        await eng.start()
        await eng.pause()
        await advance(eng, src, 80)
    run(go())
    assert not trades(db)
    assert db.query("SELECT 1 FROM signals WHERE action='bloqueada' AND action_note LIKE 'Robô pausado%'")


def test_parar_tudo_liquida_abertas_e_desliga(live, db):
    eng, src = live

    async def go():
        await eng.start()
        while not trades(db, "status='aberta'"):
            await advance(eng, src, 1)
        await eng.stop()
        n = len(db.query("SELECT id FROM signals"))
        await advance(eng, src, 6)
        assert len(db.query("SELECT id FROM signals")) == n
    run(go())
    assert not trades(db, "status='aberta'") and eng.connection == "desligada"


@pytest.mark.parametrize("breakage", ["atraso", "lacuna", "queda", "velho"])
def test_dados_ruins_nao_geram_entrada(live, db, breakage):
    eng, src = live

    async def go():
        await eng.start()
        if breakage == "atraso":
            src.delay = 40_000
        elif breakage == "lacuna":
            src.data = src.data[:240] + src.data[245:]
        elif breakage == "queda":
            src.fail = True
        else:
            src.now = lambda: src.data[src.i].t + 10 * 60_000
        await advance(eng, src, 60)
    run(go())
    assert not trades(db)
    if breakage != "atraso":
        assert not db.query("SELECT 1 FROM signals")
        assert eng.watch["BTC/USDT"]["quality"]


def test_reconexao_retoma(live):
    eng, src = live

    async def go():
        src.fail = True
        await eng.tick()
        assert eng.connection == "offline"
        src.fail = False
        await eng.tick()
        assert eng.connection == "online"
    run(go())


def test_troca_de_estrutura_exige_robo_parado(live):
    eng, _ = live

    async def go():
        await eng.start()
        with pytest.raises(Conflict):
            await eng.update_settings(eng.settings.model_copy(update={"timeframe": "5m"}))
        await eng.update_settings(eng.settings.model_copy(update={"stake": 5}))
        assert eng.settings.stake == 5
    run(go())


def test_conta_real_permanece_bloqueada():
    a = IQOptionAdapter()
    for call in (a.balance, lambda: a.place_order({})):
        with pytest.raises(IntegrationUnavailable):
            call()
    assert not all(g["ok"] for g in real_mode_gates(a, True, "OPERAR COM DINHEIRO REAL"))


def test_banco_recusa_operacao_que_nao_seja_simulada(db):
    import sqlite3
    with pytest.raises(sqlite3.IntegrityError):
        db.execute("INSERT INTO trades(account,mode,source,data_kind,asset,timeframe,strategy,direction,score,candle_time,"
                   "opened_at,expires_at,stake,payout,fee,market_price,entry_price,status) "
                   "VALUES('c','real','s','real','A','1m','x','CALL',1,1,1,1,1,1,1,1,1,'aberta')")


def test_configuracao_padrao_inicia_em_simulacao(db):
    eng = Engine(db, source_factory=lambda _: type("S", (), {"id": "x", "key": "x", "name": "x", "kind": "real", "now": lambda s: 0})())
    snap = eng.snapshot()
    assert snap["mode"] == "simulacao" and snap["robot"] == "parado" and not snap["broker"]["connected"]
    assert eng.settings == Settings()
