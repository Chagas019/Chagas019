import gzip
import json

import pytest
from conftest import FakeLive
from fastapi.testclient import TestClient

from app.analysis.validation import binom_sf
from app.cloud import create_cloud
from app.models import Settings


@pytest.fixture
def cloud(candles):
    src = FakeLive(candles)
    src.key = "kraken"
    c = TestClient(create_cloud(lambda _: src))
    box = {"s": None}

    def call(path="/tick", body=None, method="POST"):
        raw = gzip.compress(json.dumps({"session": box["s"], "method": method, "path": path, "body": body}).encode())
        r = c.post("/api/cloud", content=raw).json()
        if r.get("session"):
            box["s"] = r["session"]
        return r
    return call, src, box, c


def fast(cloud):
    call, *_ = cloud
    r = call("/settings", Settings(live_source="binance", assets=["BTC/USDT"], timeframe="1m", min_score=40, expiry_candles=1,
                                   min_interval_s=0).model_dump(), "PUT")
    assert r["status"] == 200


def test_sessao_sobrevive_entre_pedidos(cloud):
    call, src, box, _ = cloud
    first = call()["state"]
    assert first["settings"]["live_source"] == "kraken" and first["robot"] == "parado" and first["mode"] == "simulacao"
    fast(cloud)
    assert call("/robot/start")["state"]["robot"] == "rodando"
    call("/assist", {"enabled": True})
    alerts = 0
    for _ in range(80):
        src.i += 1
        r = call()
        again = call()  # repetir o pedido na mesma vela não duplica nada
        assert len(again["session"]["trades"]) == len(r["session"]["trades"])
        if r["state"]["assist"]["alerts"] or r["session"]["runtime"]["alerts"]:
            alerts += 1
    st = r["state"]["stats"]
    assert st["wins"] + st["losses"] >= 3 and alerts
    assert len(box["s"]["signals"]) == 60  # recorte mantém os mais novos
    assert all(t["mode"] == "simulacao" for t in box["s"]["trades"])


def test_erros_e_recursos_indisponiveis(cloud):
    call, _, box, c = cloud
    fast(cloud)
    assert call("/settings", {"stake": 9999}, "PUT")["status"] == 422
    assert call("/robot/pause")["status"] == 409
    assert call("/mode", {"mode": "real", "confirmation": "OPERAR COM DINHEIRO REAL"})["status"] == 423
    for path in ("/history/csv", "/demo/replay", "/ml/train", "/xyz"):
        assert "detail" in call(path)
    assert c.post("/api/cloud", content=b"lixo").status_code == 400
    assert c.post("/api/cloud", json={"session": {"trades": [{"mode": "real"}]}}).status_code == 422
    assert c.post("/api/cloud", content=gzip.compress(b" " * 5_000_000)).status_code == 413


def test_cauda_binomial_exata():
    assert binom_sf(8, 10, .5) == pytest.approx(56 / 1024)
    assert binom_sf(0, 10, .5) == 1 and binom_sf(10, 10, .5) == pytest.approx(1 / 1024)
    stats = pytest.importorskip("scipy.stats")
    for k, n, p in ((571, 1005, .5556), (12000, 28000, .5556), (90, 100, .55)):
        assert binom_sf(k, n, p) == pytest.approx(stats.binomtest(k, n, p, alternative="greater").pvalue, rel=1e-6)
