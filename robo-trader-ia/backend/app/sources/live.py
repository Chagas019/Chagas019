"""Fontes ao vivo: apenas endpoints públicos oficialmente documentados."""
from __future__ import annotations

from datetime import datetime, timezone

from ..models import TIMEFRAMES_MS, Candle
from .base import LiveSource, SourceError


class BinanceSource(LiveSource):
    id = "binance"
    name = "Binance (dados públicos)"
    docs = "https://developers.binance.com/docs/binance-spot-api-docs/rest-api/market-data-endpoints"
    symbols = {"BTC/USDT": "BTCUSDT", "ETH/USDT": "ETHUSDT", "SOL/USDT": "SOLUSDT", "EUR/USDT": "EURUSDT",
               "BNB/USDT": "BNBUSDT", "XRP/USDT": "XRPUSDT", "BTC/BRL": "BTCBRL"}
    default_assets = ["BTC/USDT", "ETH/USDT", "SOL/USDT", "EUR/USDT"]
    # Domínio oficial da Binance só para dados de mercado; não aceita ordens nem login.
    url = "https://data-api.binance.vision/api/v3/klines"

    async def _page(self, asset, timeframe, limit, end):
        params = {"symbol": self.symbol(asset), "interval": timeframe, "limit": min(limit, 1000)}
        if end is not None:
            params["endTime"] = end
        rows = await self._get(self.url, params)
        return [Candle(int(r[0]), float(r[1]), float(r[2]), float(r[3]), float(r[4]), float(r[5])) for r in rows]


class CoinbaseSource(LiveSource):
    id = "coinbase"
    name = "Coinbase Exchange"
    docs = "https://docs.cdp.coinbase.com/exchange/reference/exchangerestapi_getproductcandles"
    realtime = False  # medido em 25/12/2026: as velas chegam com 80 a 280 s de atraso
    max_history = 10_000
    symbols = {"BTC/USD": "BTC-USD", "ETH/USD": "ETH-USD", "SOL/USD": "SOL-USD", "XRP/USD": "XRP-USD"}
    default_assets = ["BTC/USD", "ETH/USD", "SOL/USD"]

    async def _page(self, asset, timeframe, limit, end):
        tf = TIMEFRAMES_MS[timeframe]
        end = end if end is not None else self.now()
        last = end // tf * tf
        first = last - (min(limit, 300) - 1) * tf  # a API limita a 300 velas por chamada
        iso = lambda ms: datetime.fromtimestamp(ms / 1000, timezone.utc).isoformat()
        rows = await self._get(f"https://api.exchange.coinbase.com/products/{self.symbol(asset)}/candles",
                               {"granularity": tf // 1000, "start": iso(first), "end": iso(last)})
        # Ordem documentada: [time, low, high, open, close, volume]
        return [Candle(int(r[0]) * 1000, float(r[3]), float(r[2]), float(r[1]), float(r[4]), float(r[5])) for r in rows]


class KrakenSource(LiveSource):
    id = "kraken"
    name = "Kraken"
    docs = "https://docs.kraken.com/api/docs/rest-api/get-ohlc-data"
    poll_seconds = 8.0
    max_history = 719  # a API entrega no máximo as 720 velas mais recentes
    symbols = {"EUR/USD": "EURUSD", "GBP/USD": "GBPUSD", "BTC/USD": "XBTUSD", "ETH/USD": "ETHUSD"}
    default_assets = ["EUR/USD", "GBP/USD", "BTC/USD"]

    async def _page(self, asset, timeframe, limit, end):
        if end is not None:
            return []
        data = await self._get("https://api.kraken.com/0/public/OHLC",
                               {"pair": self.symbol(asset), "interval": TIMEFRAMES_MS[timeframe] // 60_000})
        if data.get("error"):
            raise SourceError(f"Kraken: {', '.join(map(str, data['error']))}")
        rows = next(v for k, v in data["result"].items() if k != "last")
        return [Candle(int(r[0]) * 1000, float(r[1]), float(r[2]), float(r[3]), float(r[4]), float(r[6]))
                for r in rows][-limit:]


LIVE_SOURCES: dict[str, type[LiveSource]] = {s.id: s for s in (BinanceSource, CoinbaseSource, KrakenSource)}
