"""Reprodução vela a vela de um conjunto armazenado, com relógio virtual.

A vela em formação mostra apenas a ABERTURA: nada do futuro chega ao motor.
"""
from __future__ import annotations

import bisect
import csv
import io
import math
import random
from datetime import datetime, timezone

from ..models import TIMEFRAMES_MS, Candle
from .base import CLOSE_GRACE_MS, FETCH_CANDLES, MIN_CANDLES, SourceError

SYNTHETIC = "sintetico"


def kind_of(source: str) -> str:
    return "sintetico" if source == SYNTHETIC else "historico"


class ReplaySource:
    def __init__(self, source: str, timeframe: str, data: dict[str, list[Candle]], poll_seconds: float = 0.5):
        data = {a: c for a, c in data.items() if c}
        if not data:
            raise SourceError("nenhum histórico disponível para reproduzir")
        self.origin = source
        self.id = "replay"
        self.key = source
        self.kind = kind_of(source)
        self.name = f"Reprodução de «{source}»"
        self.docs = ""
        self.poll_seconds = poll_seconds
        self.default_assets = list(data)
        self.timeframe = timeframe
        self._tf = TIMEFRAMES_MS[timeframe]
        self._data = data
        self._times = {a: [k.t for k in c] for a, c in data.items()}
        self._grid = sorted({t for ts in self._times.values() for t in ts})
        if len(self._grid) <= MIN_CANDLES:
            raise SourceError(f"o histórico precisa de mais de {MIN_CANDLES} velas (há {len(self._grid)})")
        self._i = MIN_CANDLES

    @property
    def symbols(self) -> dict[str, str]:
        return {a: a for a in self._data}

    def now(self) -> int:
        return self._grid[self._i] + CLOSE_GRACE_MS

    @property
    def finished(self) -> bool:
        return self._i >= len(self._grid) - 1

    @property
    def progress(self) -> float:
        return self._i / (len(self._grid) - 1)

    def advance(self) -> bool:
        if self.finished:
            return False
        self._i += 1
        return True

    async def fetch(self, asset: str, timeframe: str, limit: int = FETCH_CANDLES) -> tuple[list[Candle], Candle | None]:
        if asset not in self._data or timeframe != self.timeframe:
            raise SourceError(f"{asset} {timeframe} não está nesta reprodução")
        cur = self._grid[self._i]
        n = bisect.bisect_left(self._times[asset], cur)
        closed = self._data[asset][max(0, n - limit):n]
        forming = None
        if n < len(self._data[asset]) and self._times[asset][n] == cur:
            o = self._data[asset][n].o
            forming = Candle(cur, o, o, o, o, 0.0)
        return closed, forming

    async def aclose(self) -> None: ...


def synthetic_candles(asset: str, timeframe: str, n: int, seed: int = 7) -> list[Candle]:
    """Passeio aleatório com volatilidade agrupada. Serve para testar o software, não o mercado."""
    rnd = random.Random(f"{asset}-{seed}")
    tf = TIMEFRAMES_MS[timeframe]
    end = 1_767_225_600_000 // tf * tf  # data fixa: resultado reprodutível
    price = {"BTC": 60_000.0, "ETH": 3_000.0, "EUR": 1.1}.get(asset[:3], 100.0)
    base = 0.0006 * math.sqrt(tf / 60_000)
    vol, out = base, []
    for i in range(n):
        vol = max(base * .3, min(base * 4, vol * .94 + base * .06 + abs(rnd.gauss(0, base * .12))))
        o, path = price, [price]
        for _ in range(8):
            path.append(path[-1] * math.exp(rnd.gauss(0, vol / math.sqrt(8))))
        price = path[-1]
        out.append(Candle(end - (n - i) * tf, o, max(path), min(path), price, rnd.uniform(10, 100)))
    return out


_ALIASES = {
    "t": ("time", "timestamp", "date", "datetime", "data", "open_time", "open time", "gmt time", ""),
    "o": ("open", "o", "abertura"), "h": ("high", "h", "maxima", "máxima"),
    "l": ("low", "l", "minima", "mínima"), "c": ("close", "c", "fechamento"), "v": ("volume", "v", "vol"),
}


def _parse_time(text: str) -> int:
    text = text.strip()
    try:
        x = float(text)
        return int(x if x > 1e11 else x * 1000)
    except ValueError:
        pass
    for fmt in (None, "%d.%m.%Y %H:%M:%S.%f", "%d/%m/%Y %H:%M:%S", "%d/%m/%Y %H:%M", "%Y.%m.%d %H:%M"):
        try:
            d = datetime.fromisoformat(text) if fmt is None else datetime.strptime(text, fmt)
            return int((d if d.tzinfo else d.replace(tzinfo=timezone.utc)).timestamp() * 1000)
        except ValueError:
            continue
    raise ValueError(f"data não reconhecida: {text!r}")


def parse_csv(text: str, timeframe: str) -> list[Candle]:
    """Lê CSV OHLC(V) com cabeçalho. Horários sem fuso são tratados como UTC."""
    text = text.lstrip("\ufeff")
    first = text.split("\n", 1)[0]
    rows = csv.reader(io.StringIO(text), delimiter=";" if first.count(";") > first.count(",") else ",")
    header = [h.strip().lower() for h in next(rows, [])]
    idx = {f: next((header.index(a) for a in names if a in header), None) for f, names in _ALIASES.items()}
    if any(idx[f] is None for f in "tohlc"):
        raise ValueError("o CSV precisa das colunas: time, open, high, low, close (volume é opcional)")
    tf, out = TIMEFRAMES_MS[timeframe], {}
    for n, r in enumerate(rows, 2):
        if not r or not any(r):
            continue
        try:
            t = _parse_time(r[idx["t"]])
            o, h, l, c = (float(r[idx[f]]) for f in "ohlc")
            v = float(r[idx["v"]] or 0) if idx["v"] is not None and idx["v"] < len(r) else 0.0
        except (ValueError, IndexError) as e:
            raise ValueError(f"linha {n}: {e}") from e
        if not all(map(math.isfinite, (o, h, l, c, v))) or l <= 0 or h < max(o, c) or l > min(o, c):
            raise ValueError(f"linha {n}: preços incoerentes")
        if t % tf:
            raise ValueError(f"linha {n}: horário não alinhado ao tempo gráfico {timeframe}")
        out[t] = Candle(t, o, h, l, c, v)
    return [out[t] for t in sorted(out)]
