import asyncio

import pytest

from app.db import Database
from app.engine import Engine
from app.models import Candle, Settings
from app.sources.base import SourceError, split_closed
from app.sources.replay import synthetic_candles

TF = 60_000


class FakeLive:
    """Fonte ao vivo controlada pelo teste."""
    id = key = "fake"
    name, kind, poll_seconds, docs = "Fake", "real", 0.01, ""

    def __init__(self, candles, index=250):
        self.data, self.i, self.fail, self.delay = candles, index, False, 2_000

    def now(self):
        return self.data[self.i].t + self.delay

    async def fetch(self, asset, timeframe, limit=300):
        if self.fail:
            raise SourceError("sem conexão com Fake")
        k = self.data[self.i]
        return split_closed(self.data[max(0, self.i - limit):self.i] + [Candle(k.t, k.o, k.o, k.o, k.o)], TF, self.now())

    async def aclose(self): ...


@pytest.fixture
def db():
    d = Database(":memory:")
    yield d
    d.close()


@pytest.fixture(scope="session")
def candles():
    return synthetic_candles("BTC-SINT", "1m", 1500)


@pytest.fixture
def live(db, candles):
    db.set("settings", Settings(assets=["BTC/USDT"], min_score=40, expiry_candles=2, min_interval_s=0).model_dump())
    src = FakeLive(candles)
    eng = Engine(db, source_factory=lambda _: src)
    return eng, src


def run(coro):
    return asyncio.run(coro)
