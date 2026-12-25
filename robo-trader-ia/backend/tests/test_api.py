import time

import pytest
from conftest import FakeLive
from fastapi.testclient import TestClient

from app.main import create_app
from app.sources.replay import synthetic_candles


@pytest.fixture
def api(tmp_path):
    src = FakeLive(synthetic_candles("BTC-SINT", "1m", 1500))
    with TestClient(create_app(str(tmp_path / "t.db"), source_factory=lambda _: src)) as c:
        yield c


def wait(fn, timeout=20):
    end = time.time() + timeout
    while time.time() < end:
        if fn():
            return
        time.sleep(.05)
    raise AssertionError("tempo esgotado")


def test_fluxo_completo_de_simulacao(api):
    assert api.get("/api/state").json()["robot"] == "parado"
    assert api.post("/api/history/synthetic", json={"candles": 600}).status_code == 200
    api.put("/api/settings", json={"replay_delay_s": 0.05, "min_score": 40}).raise_for_status()
    s = api.post("/api/demo/replay", json={"source": "sintetico", "timeframe": "1m", "assets": ["BTC-SINT", "ETH-SINT"]}).json()
    assert s["source"]["kind"] == "sintetico" and "NÃO SÃO PREÇOS" in s["source"]["label"]
    with api.websocket_connect("/ws") as ws:
        assert ws.receive_json()["robot"] == "parado"
        api.post("/api/robot/start").raise_for_status()
        states = [ws.receive_json() for _ in range(10)]
        assert states[-1]["clock"] > states[0]["clock"]
    wait(lambda: any(t["status"] != "aberta" for t in api.get("/api/trades").json()))
    sig = api.get("/api/signals?only_entries=true").json()[0]
    for field in ("asset", "direction", "created_at", "factors", "score", "expiry_minutes", "reasons", "action_note"):
        assert sig[field] not in (None, "", [])
    ch = api.get("/api/chart", params={"asset": "BTC-SINT"}).json()
    assert len(ch["candles"]) == len(ch["series"]["rsi"]) == 200
    assert api.post("/api/robot/pause").json()["robot"] == "pausado"
    assert api.post("/api/robot/stop").json()["robot"] == "parado"
    assert api.get("/api/performance").json()[0]["data_kind"] == "sintetico"


def test_analise_sob_demanda_nao_registra(api):
    r = api.post("/api/analyze").json()
    assert r[0]["ok"] and r[0]["direction"] and not api.get("/api/signals").json()


def test_backtest_e_filtro_via_api(api):
    api.post("/api/history/synthetic", json={"candles": 2500})
    r = api.post("/api/backtests", json={"source": "sintetico", "timeframe": "1m", "assets": ["BTC-SINT"]})
    assert r.status_code == 200 and api.get("/api/backtests/latest").json()["id"] == r.json()["id"]
    m = api.post("/api/ml/train", json={"source": "sintetico", "asset": "BTC-SINT", "timeframe": "1m"}).json()
    assert m["status"] != "aprovado"
    assert api.post("/api/backtests", json={"source": "nada", "timeframe": "1m", "assets": ["X"]}).status_code == 422


def test_conta_real_recusada(api):
    r = api.post("/api/mode", json={"mode": "real", "confirmation": "OPERAR COM DINHEIRO REAL"})
    assert r.status_code == 423 and api.get("/api/state").json()["mode"] == "simulacao"


def test_csv_upload(api):
    rows = "\n".join(f"{k.t},{k.o},{k.h},{k.l},{k.c}" for k in synthetic_candles("Z", "1m", 400))
    r = api.post("/api/history/csv", data={"asset": "eur/usd", "timeframe": "1m", "origin": "teste"},
                 files={"file": ("a.csv", "time,open,high,low,close\n" + rows)})
    assert r.json() == {"source": "csv:teste", "asset": "EUR/USD", "candles": 400}
    assert api.get("/api/history").json()[-1]["data_kind"] in ("historico", "sintetico")


def test_validacao_e_origem(api):
    assert api.put("/api/settings", json={"stake": 9999}).status_code == 422
    assert api.put("/api/settings", json={"live_source": "coinbase"}).status_code == 422  # velas atrasadas
    assert api.put("/api/settings", json={"martingale": True}).status_code == 422
    assert api.put("/api/settings", json={"assets": ["NAO/EXISTE"]}).status_code == 409
    assert api.post("/api/robot/start", headers={"origin": "https://site-malicioso.com"}).status_code == 403
    assert api.get("/api/state", headers={"host": "site-malicioso.com"}).status_code == 400
    assert api.post("/api/robot/pause").status_code == 409
