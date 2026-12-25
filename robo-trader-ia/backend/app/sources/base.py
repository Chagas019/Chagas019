"""Contrato das fontes de preço e verificação de qualidade dos dados."""
from __future__ import annotations

import math
import time
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

import httpx

from ..models import TIMEFRAMES_MS, Candle

CLOSE_GRACE_MS = 1_500  # espera a corretora consolidar a vela antes de tratá-la como fechada
MIN_CANDLES = 200
FETCH_CANDLES = 300

KIND_LABEL = {
    "real": "PREÇOS REAIS AO VIVO",
    "historico": "PREÇOS HISTÓRICOS (REPRODUÇÃO)",
    "sintetico": "DADOS SINTÉTICOS — NÃO SÃO PREÇOS DE MERCADO",
}


class SourceError(RuntimeError):
    """Falha ao obter dados de mercado."""


def split_closed(candles: list[Candle], tf_ms: int, now: int) -> tuple[list[Candle], Candle | None]:
    closed = [k for k in candles if k.t + tf_ms + CLOSE_GRACE_MS <= now]
    rest = [k for k in candles if k.t + tf_ms + CLOSE_GRACE_MS > now]
    forming = rest[-1] if rest and rest[-1].t <= now < rest[-1].t + tf_ms else None
    return closed, forming


class LiveSource:
    """Fonte REST pública, documentada e sem credenciais."""
    id = ""
    name = ""
    kind = "real"
    docs = ""
    poll_seconds = 3.0
    symbols: dict[str, str] = {}
    default_assets: list[str] = []
    max_history = 20_000
    realtime = True  # False: só serve para baixar histórico

    def __init__(self, client: httpx.AsyncClient | None = None):
        self._client = client or httpx.AsyncClient(timeout=10, headers={"User-Agent": "market-data-client/1.0"})
        self._offset = 0

    @property
    def key(self) -> str:
        return self.id

    def now(self) -> int:
        return int(time.time() * 1000) + self._offset

    async def aclose(self) -> None:
        await self._client.aclose()

    async def _get(self, url: str, params: dict) -> object:
        try:
            r = await self._client.get(url, params=params)
            r.raise_for_status()
            data = r.json()
        except httpx.HTTPStatusError as e:
            raise SourceError(f"{self.name} respondeu HTTP {e.response.status_code}") from e
        except (httpx.HTTPError, ValueError) as e:
            raise SourceError(f"sem conexão com {self.name} ({type(e).__name__})") from e
        # Corrige relógio local desajustado pelo horário do servidor (resolução de 1 s).
        if date := r.headers.get("date"):
            try:
                drift = int(parsedate_to_datetime(date).timestamp() * 1000) + 500 - int(time.time() * 1000)
                self._offset = drift if abs(drift) > 2_500 else 0
            except (TypeError, ValueError):
                pass
        return data

    def symbol(self, asset: str) -> str:
        if asset not in self.symbols:
            raise SourceError(f"ativo {asset} não disponível em {self.name}")
        return self.symbols[asset]

    async def _page(self, asset: str, timeframe: str, limit: int, end: int | None) -> list[Candle]:
        raise NotImplementedError

    async def fetch(self, asset: str, timeframe: str, limit: int = FETCH_CANDLES) -> tuple[list[Candle], Candle | None]:
        try:
            page = await self._page(asset, timeframe, limit, None)
        except (KeyError, IndexError, TypeError, ValueError) as e:
            raise SourceError(f"resposta inesperada de {self.name}") from e
        return split_closed(sorted(page, key=lambda k: k.t), TIMEFRAMES_MS[timeframe], self.now())

    async def history(self, asset: str, timeframe: str, total: int) -> list[Candle]:
        """Baixa histórico fechado, paginando do presente para o passado."""
        total = min(total, self.max_history)
        found: dict[int, Candle] = {}
        end: int | None = None
        while len(found) < total:
            try:
                page = await self._page(asset, timeframe, 1000, end)
            except (KeyError, IndexError, TypeError, ValueError) as e:
                raise SourceError(f"resposta inesperada de {self.name}") from e
            fresh = [k for k in page if k.t not in found]
            if not fresh:
                break
            found.update((k.t, k) for k in fresh)
            end = min(found) - 1
        closed, _ = split_closed([found[t] for t in sorted(found)], TIMEFRAMES_MS[timeframe], self.now())
        return closed[-total:]


def is_forex(asset: str) -> bool:
    fiat = {"EUR", "USD", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"}
    parts = asset.upper().replace("-", "/").split("/")
    if len(parts) == 1 and len(parts[0]) == 6:
        parts = [parts[0][:3], parts[0][3:]]
    return len(parts) == 2 and all(p in fiat for p in parts)


def _market_closed_gap(prev_end: int, nxt: int) -> bool:
    """Fechamento semanal do Forex: não é falha de dados."""
    a = datetime.fromtimestamp(prev_end / 1000, timezone.utc)
    b = datetime.fromtimestamp(nxt / 1000, timezone.utc)
    return a.weekday() in (4, 5) and b.weekday() in (6, 0) and (nxt - prev_end) <= 80 * 3_600_000


def find_gaps(times: list[int], tf_ms: int, asset: str) -> list[int]:
    """Índices i em que falta vela entre i-1 e i (ignora o fim de semana do Forex)."""
    fx = is_forex(asset)
    return [i for i in range(1, len(times))
            if times[i] - times[i - 1] != tf_ms and not (fx and _market_closed_gap(times[i - 1] + tf_ms, times[i]))]


def check_quality(candles: list[Candle], tf_ms: int, now: int, asset: str) -> str | None:
    """Devolve o motivo pelo qual NÃO se pode analisar, ou None se os dados servem."""
    if len(candles) < MIN_CANDLES:
        return f"dados incompletos: {len(candles)} velas fechadas, mínimo {MIN_CANDLES}"
    window = candles[-MIN_CANDLES:]
    for k in window:
        if not all(math.isfinite(x) for x in (k.o, k.h, k.l, k.c)) or k.l <= 0 \
                or k.h < max(k.o, k.c, k.l) or k.l > min(k.o, k.c):
            return "dados inválidos: vela com preços incoerentes"
    gaps = find_gaps([k.t for k in window], tf_ms, asset)
    if gaps:
        return f"dados incompletos: {len(gaps)} lacuna(s) nas últimas {MIN_CANDLES} velas"
    age = now - (window[-1].t + tf_ms)
    if age < 0:
        return "dados inválidos: vela marcada como fechada no futuro"
    if age >= tf_ms + CLOSE_GRACE_MS + 3_000:
        return f"dados desatualizados: última vela fechou há {age // 1000}s"
    if all(k.h == k.l == window[-1].c for k in window[-10:]):
        return "mercado parado: preço sem variação nas últimas 10 velas"
    return None
