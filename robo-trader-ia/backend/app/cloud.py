"""Versão sem servidor permanente, para abrir por link no celular.

O servidor não guarda nada: o navegador envia a sessão (JSON), o MESMO motor da versão
local executa um ciclo e a sessão atualizada volta para o navegador. Só preços ao vivo.
"""
from __future__ import annotations

import gzip
import json
import zlib
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel

from .db import Database
from .engine import Engine
from .main import ENGINE, chart_payload, create_app
from .models import Settings, Timeframe
from .sources.base import SourceError
from .sources.live import LIVE_SOURCES

MAX_BODY = 4 * 1024 * 1024
MAX_BACKTEST = 5_000
# tabela -> (linhas mantidas, colunas aceitas)
TABLES = {
    "signals": (60, "id account source data_kind asset timeframe candle_time created_at strategy direction score action action_note payload"),
    "trades": (300, "id account mode source data_kind signal_id asset timeframe strategy direction score candle_time opened_at "
                    "expires_at closed_at stake payout fee market_price entry_price exit_price status pnl note"),
    "risk_locks": (60, "account day reason created_at"),
    "manual_entries": (200, "id signal_id created_at asset direction stake payout result pnl"),
    "events": (40, "id at level message"),
}
KV = ("settings", "demo_account", "assist")
# Pensado para uso com a IQ Option pelo celular: câmbio e 5 minutos dão tempo de agir.
DEFAULTS = Settings(live_source="kraken", assets=["EUR/USD", "GBP/USD"], timeframe="5m", expiry_candles=1)
NO_TICK = ("/analyze", "/performance", "/mode", "/backtests")
ALLOWED = ("/tick", "/robot/", "/settings", "/assist", "/manual", "/demo/reset", *NO_TICK)


class Call(BaseModel):
    session: dict[str, Any] | None = None
    method: str = "POST"
    path: str = "/tick"
    body: Any = None


def restore(session: dict | None, factory=None) -> Engine:
    db = Database(":memory:")
    db.execute("PRAGMA foreign_keys=OFF")
    s = session or {}
    kv = s.get("kv") or {"settings": DEFAULTS.model_dump()}
    for k in KV:
        if k in kv:
            db.set(k, kv[k])
    for table, (_, cols) in TABLES.items():
        names = cols.split()
        rows = [[r.get(c) for c in names] for r in s.get(table, [])]
        for r in rows:
            db.execute(f"INSERT INTO {table}({', '.join(names)}) VALUES({', '.join('?' * len(names))})", r)
    eng = Engine(db, source_factory=factory)
    rt = s.get("runtime") or {}
    if rt.get("robot") in ("parado", "rodando", "pausado"):
        eng.robot = rt["robot"]
    eng.feed_on = bool(rt.get("feed_on", True))
    eng.connection = str(rt.get("connection", "conectando"))
    eng.last_ok, eng.rev = rt.get("last_ok"), int(rt.get("rev", 0))
    if rt.get("key") == [eng.source.key, eng.timeframe, eng.account]:
        eng._seen = {a: t for a, t in rt.get("seen", {}).items() if a in eng.assets}
        for a, sig in rt.get("signals", {}).items():
            if a in eng.watch:
                eng.watch[a]["signal"] = sig
    eng.assist.alerts = list(rt.get("alerts", []))
    return eng


def dump(eng: Engine) -> dict:
    out: dict[str, Any] = {"v": 1, "kv": {k: v for k in KV if (v := eng.db.get(k)) is not None}}
    for table, (keep, cols) in TABLES.items():
        # Operações e entradas ainda abertas nunca são descartadas.
        extra = {"trades": "status='aberta' OR ", "manual_entries": "result IS NULL OR "}.get(table, "")
        rows = eng.db.query(f"SELECT {', '.join(cols.split())} FROM {table} WHERE {extra}"
                            f"rowid IN (SELECT rowid FROM {table} ORDER BY rowid DESC LIMIT {keep}) ORDER BY rowid")
        out[table] = rows
    out["runtime"] = {"robot": eng.robot, "feed_on": eng.feed_on, "connection": eng.connection, "last_ok": eng.last_ok,
                      "rev": eng.rev, "seen": eng._seen, "key": [eng.source.key, eng.timeframe, eng.account],
                      "signals": {a: w["signal"] for a, w in eng.watch.items() if w["signal"]}, "alerts": eng.assist.alerts}
    return out


def create_cloud(factory=None) -> FastAPI:
    app = FastAPI(title="Robô Trader IA (celular)", docs_url=None, redoc_url=None, openapi_url=None)
    inner = create_app(run_loop=False)
    make = factory or (lambda sid: LIVE_SOURCES[sid]())

    async def body_of(request: Request) -> Call:
        raw = await request.body()
        try:
            if raw[:2] == b"\x1f\x8b":
                d = zlib.decompressobj(31)
                raw = d.decompress(raw, MAX_BODY + 1)
            if len(raw) > MAX_BODY:
                raise HTTPException(413, "sessão grande demais")
            return Call(**json.loads(raw))
        except (ValueError, TypeError, zlib.error, gzip.BadGzipFile):
            raise HTTPException(400, "pedido inválido")

    @app.post("/api/cloud")
    async def cloud(request: Request):
        call = await body_of(request)
        if not call.path.startswith(ALLOWED) or ".." in call.path or call.method not in ("GET", "POST", "PUT"):
            raise HTTPException(404, "recurso não disponível na versão para celular")
        try:
            eng = restore(call.session, make)
        except Exception:
            raise HTTPException(422, "sessão salva inválida")
        token = ENGINE.set(eng)
        try:
            status, data = 200, None
            if call.path == "/backtests" and isinstance(call.body, dict):
                await _prepare_backtest(eng, call.body, make)
            if call.path != "/tick":
                async with httpx.AsyncClient(transport=httpx.ASGITransport(app=inner), base_url="http://localhost", timeout=55) as c:
                    r = await c.request(call.method, "/api" + call.path, json=call.body)
                status, data = r.status_code, r.json()
            if not call.path.startswith(NO_TICK):
                await eng.tick()
            return {"status": status, "data": data, "state": eng.snapshot(), "session": dump(eng)}
        except SourceError as e:
            return {"status": 502, "data": {"detail": str(e)}, "state": None, "session": None}
        finally:
            ENGINE.reset(token)
            await eng.source.aclose()
            eng.db.close()

    async def _prepare_backtest(eng: Engine, body: dict, make) -> None:
        sid, assets, tf = body.get("source"), body.get("assets"), body.get("timeframe")
        if sid not in LIVE_SOURCES or not isinstance(assets, list) or not 1 <= len(assets) <= 6:
            return  # a validação normal responde com o erro
        src = make(sid)
        try:
            for a in assets:
                if a in LIVE_SOURCES[sid].symbols and tf in ("1m", "5m", "15m", "1h"):
                    eng.db.save_candles(sid, a, tf, await src.history(a, tf, MAX_BACKTEST))
        finally:
            await src.aclose()

    async def _fetch(source: str, assets: list[str], tf: str):
        if source not in LIVE_SOURCES or not 1 <= len(assets) <= 6 or any(a not in LIVE_SOURCES[source].symbols for a in assets):
            raise HTTPException(422, "fonte ou ativo desconhecido")
        src, out = make(source), {}
        try:
            for a in assets:
                try:
                    out[a] = await src.fetch(a, tf)
                except SourceError:
                    pass
        finally:
            await src.aclose()
        return out

    @app.get("/api/quote")
    async def quote(source: str, timeframe: Timeframe, assets: str):
        got = await _fetch(source, assets.split(","), timeframe)
        return {a: f.as_dict() for a, (_, f) in got.items() if f}

    @app.get("/api/chart")
    async def chart(source: str, timeframe: Timeframe, asset: str):
        got = await _fetch(source, [asset], timeframe)
        if asset not in got:
            raise HTTPException(502, "sem conexão com a fonte de preços")
        return chart_payload(asset, timeframe, got[asset][0], 200)

    @app.get("/api/meta")
    async def meta():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=inner), base_url="http://localhost") as c:
            return (await c.get("/api/meta")).json()

    return app


app = create_cloud()
