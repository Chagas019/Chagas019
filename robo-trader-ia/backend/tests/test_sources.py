"""Os exemplos seguem o formato publicado na documentação oficial de cada API."""
import time

import httpx
import pytest
from conftest import run

from app.models import Candle
from app.sources.base import SourceError, check_quality
from app.sources.live import BinanceSource, CoinbaseSource, KrakenSource
from app.sources.replay import ReplaySource, parse_csv, synthetic_candles

TF = 60_000


def client(handler):
    return httpx.AsyncClient(transport=httpx.MockTransport(handler))


def test_binance_pagina_e_separa_vela_em_formacao():
    base = int(time.time() * 1000) // TF * TF
    calls = []

    def h(req):
        calls.append(req)
        assert req.url.host == "data-api.binance.vision" and req.url.params["symbol"] == "BTCUSDT"
        end, n = int(req.url.params.get("endTime", base)) // TF * TF, int(req.url.params["limit"])
        return httpx.Response(200, json=[[end - (n - 1 - i) * TF, "1.0", "3.0", "0.5", "2.0", "9", 0, "0", 1, "0", "0", "0"] for i in range(n)])

    async def go():
        src = BinanceSource(client(h))
        src.now = lambda: base + 5_000
        closed, forming = await src.fetch("BTC/USDT", "1m")
        assert len(closed) == 299 and forming.t == base and closed[-1] == Candle(base - TF, 1, 3, .5, 2, 9)
        got = await src.history("BTC/USDT", "1m", 2500)
        assert len(got) == 2500 and all(b.t - a.t == TF for a, b in zip(got, got[1:]))
    run(go())
    assert not any("authorization" in r.headers for r in calls)


def test_coinbase_ordem_das_colunas():
    base = int(time.time() * 1000) // TF * TF

    async def go():
        src = CoinbaseSource(client(lambda r: httpx.Response(200, json=[[base // 1000, 1, 4, 2, 3, 7], [base // 1000 - 60, 1, 4, 2, 3, 7]])))
        src.now = lambda: base + 5_000
        closed, forming = await src.fetch("BTC/USD", "1m")
        assert closed == [Candle(base - TF, 2, 4, 1, 3, 7)] and forming.t == base
    run(go())


def test_kraken_formato_e_erro():
    ok = {"error": [], "result": {"last": 1, "XXBTZUSD": [[60, "2", "4", "1", "3", "2.5", "7", 5]]}}

    async def go():
        closed, _ = await KrakenSource(client(lambda r: httpx.Response(200, json=ok))).fetch("BTC/USD", "1m")
        assert closed == [Candle(60_000, 2, 4, 1, 3, 7)]
        with pytest.raises(SourceError, match="EQuery"):
            await KrakenSource(client(lambda r: httpx.Response(200, json={"error": ["EQuery:Unknown"]}))).fetch("BTC/USD", "1m")
    run(go())


@pytest.mark.parametrize("resp", [httpx.Response(451), httpx.Response(200, text="<html>"), httpx.Response(200, json=[["x"]])])
def test_respostas_ruins_viram_erro_claro(resp):
    with pytest.raises(SourceError):
        run(BinanceSource(client(lambda r: resp)).fetch("BTC/USDT", "1m"))


def test_qualidade(candles):
    w = candles[:300]
    now = w[-1].t + TF + 2_000
    assert check_quality(w, TF, now, "A") is None
    assert "desatualizados" in check_quality(w, TF, now + 2 * TF, "A")
    assert "lacuna" in check_quality(w[:200] + w[203:], TF, now, "A")
    assert "mínimo" in check_quality(w[:50], TF, now, "A")
    k = w[-1]
    assert "incoerentes" in check_quality(w[:-1] + [Candle(k.t, k.o, k.l, k.h, k.c)], TF, now, "A")
    flat = [Candle(k.t, 1, 1, 1, 1) for k in w]
    assert "parado" in check_quality(flat, TF, now, "A")


def test_fim_de_semana_do_forex_nao_e_lacuna():
    h = 3_600_000
    fri = 1_760_130_000_000  # sexta, 10/10/2025 21:00 UTC
    a = [Candle(fri - (150 - i) * h, 1, 1.1 + i / 1e4, .9, 1) for i in range(150)]
    b = [Candle(fri + (48 + i) * h, 1, 1.1 + i / 1e4, .9, 1) for i in range(100)]
    now = b[-1].t + h + 2_000
    assert check_quality(a + b, h, now, "EUR/USD") is None
    assert "lacuna" in check_quality(a + b, h, now, "BTC/USD")


def test_reproducao_nao_revela_o_futuro(candles):
    src = ReplaySource("sintetico", "1m", {"A": candles})
    while src.advance():
        closed, forming = run(src.fetch("A", "1m")) if src._i % 200 == 0 else ([], None)
        if closed:
            assert closed[-1].t < forming.t <= src.now()
            assert forming.o == forming.h == forming.l == forming.c


def test_csv():
    c = synthetic_candles("A", "1m", 5)
    text = "time;open;high;low;close\n" + "\n".join(f"{k.t};{k.o};{k.h};{k.l};{k.c}" for k in reversed(c))
    assert [k.t for k in parse_csv(text, "1m")] == [k.t for k in c]
    assert parse_csv("Date,Open,High,Low,Close,Volume\n2024-01-01 00:01:00,1,2,0.5,1.5,3", "1m")[0].t == 1_704_067_260_000
    for bad in ("a,b\n1,2", "time,open,high,low,close\n60,1,0.5,2,1", "time,open,high,low,close\n61,1,2,0.5,1"):
        with pytest.raises(ValueError):
            parse_csv(bad, "1m")
