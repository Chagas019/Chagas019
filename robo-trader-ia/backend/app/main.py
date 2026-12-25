"""API HTTP + WebSocket. Serve também o painel compilado, se existir."""
from __future__ import annotations

import asyncio
import json
import os
import re
from contextlib import asynccontextmanager
from contextvars import ContextVar
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, ValidationError
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .analysis.indicators import compute
from .analysis.strategies import STRATEGIES
from .backtest import BacktestRequest, run_backtest
from .db import Database
from .engine import Conflict, Engine
from .models import Settings, Timeframe
from .sources.base import SourceError
from .sources.live import LIVE_SOURCES
from .sources.replay import SYNTHETIC, kind_of, parse_csv, synthetic_candles

ROOT = Path(__file__).resolve().parents[2]
MAX_CSV = 20 * 1024 * 1024
ENGINE: ContextVar[Engine | None] = ContextVar("engine", default=None)  # usado pela versão em nuvem


class ReplayRequest(BaseModel):
    source: str
    timeframe: Timeframe
    assets: list[str] = Field(min_length=1, max_length=6)


class HistoryRequest(BaseModel):
    source: str
    timeframe: Timeframe
    assets: list[str] = Field(min_length=1, max_length=6)
    candles: int = Field(default=5000, ge=300, le=20_000)


class SyntheticRequest(BaseModel):
    timeframe: Timeframe = "1m"
    candles: int = Field(default=3000, ge=300, le=20_000)


class MLRequest(BaseModel):
    source: str
    asset: str
    timeframe: Timeframe


class AssistRequest(BaseModel):
    enabled: bool


class ManualRequest(BaseModel):
    signal_id: int
    took: bool = True


class ResultRequest(BaseModel):
    result: str


class ModeRequest(BaseModel):
    mode: str
    confirmation: str = ""


def _friendly(errors) -> str:
    return "; ".join((".".join(str(p) for p in e["loc"] if p != "body") + ": " if e["loc"] else "")
                     + e["msg"].replace("Value error, ", "") for e in errors)


def chart_payload(asset: str, timeframe: str, candles: list, bars: int) -> dict:
    if len(candles) < 60:
        return {"asset": asset, "candles": [], "series": {}, "trades": []}
    df = compute(candles).tail(max(20, min(bars, 300)))
    keys = ["ema9", "ema21", "sma50", "bb_up", "bb_low", "rsi", "macd", "macd_signal", "macd_hist"]
    return {"asset": asset, "timeframe": timeframe,
            "candles": json.loads(df[["t", "o", "h", "l", "c", "v"]].to_json(orient="records", double_precision=10)),
            "series": {k: [None if x != x else float(x) for x in df[k]] for k in keys},
            "levels": {k: None if df[k].iloc[-1] != df[k].iloc[-1] else float(df[k].iloc[-1]) for k in ("sup", "res")},
            "trades": []}


def create_app(db_path: str | None = None, source_factory=None, run_loop: bool = True) -> FastAPI:
    hosts = [h.strip() for h in os.getenv("ROBO_HOSTS", "localhost,127.0.0.1,testserver").split(",") if h.strip()]

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        db = Database(db_path or os.getenv("ROBO_DB") or ROOT / "backend" / "data" / "robo.db")
        eng = app.state.engine = Engine(db, os.getenv("ROBO_TZ", "America/Sao_Paulo"), source_factory)
        task = asyncio.create_task(eng.run()) if run_loop else None
        yield
        if task:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
        await eng.source.aclose()
        db.close()

    app = FastAPI(title="Robô Trader IA", version="1.0.0", lifespan=lifespan)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=hosts)
    eng = lambda: ENGINE.get() or app.state.engine

    def same_site(origin: str | None) -> bool:
        return origin is None or urlsplit(origin).hostname in hosts

    @app.middleware("http")
    async def origin_guard(request: Request, call_next):
        # Impede que outro site aberto no navegador comande o robô.
        if request.method not in ("GET", "HEAD", "OPTIONS") and not same_site(request.headers.get("origin")):
            return JSONResponse({"detail": "origem não permitida"}, 403)
        return await call_next(request)

    @app.exception_handler(Conflict)
    async def _conflict(_, e):
        return JSONResponse({"detail": str(e)}, 409)

    @app.exception_handler(SourceError)
    async def _source(_, e):
        return JSONResponse({"detail": str(e)}, 502)

    @app.exception_handler(ValueError)
    async def _value(_, e):
        return JSONResponse({"detail": str(e)}, 422)

    @app.exception_handler(RequestValidationError)
    async def _validation(_, e):
        return JSONResponse({"detail": _friendly(e.errors())}, 422)

    # ------------------------------------------------------------- robô
    @app.get("/api/state")
    async def state():
        return eng().snapshot()

    @app.post("/api/robot/{command}")
    async def robot(command: str):
        fn = {"start": eng().start, "pause": eng().pause, "stop": eng().stop}.get(command)
        if not fn:
            raise HTTPException(404, "comando desconhecido")
        await fn()
        eng().publish()
        return eng().snapshot()

    @app.post("/api/analyze")
    async def analyze_market():
        return await eng().scan()

    @app.put("/api/settings")
    async def put_settings(body: dict):
        try:
            new = Settings(**{**eng().settings.model_dump(), **body})
        except ValidationError as e:
            raise HTTPException(422, _friendly(e.errors()))
        await eng().update_settings(new)
        return eng().snapshot()

    # ------------------------------------------------------------- modo
    @app.get("/api/mode")
    async def mode():
        return {"mode": "simulacao", "gates": eng().real_gates()}

    @app.post("/api/mode")
    async def set_mode(body: ModeRequest):
        if body.mode == "simulacao":
            return {"mode": "simulacao"}
        # Mesmo com todas as travas abertas não existe executor real neste projeto.
        gates = eng().real_gates(body.confirmation)
        return JSONResponse({"detail": "Conta real bloqueada: " + "; ".join(g["label"] for g in gates if not g["ok"]),
                             "gates": gates}, 423)

    @app.post("/api/demo/live")
    async def demo_live():
        await eng().use_live()
        return eng().snapshot()

    @app.post("/api/demo/replay")
    async def demo_replay(body: ReplayRequest):
        await eng().use_replay(body.source, body.timeframe, body.assets)
        return eng().snapshot()

    @app.post("/api/demo/reset")
    async def demo_reset():
        await eng().reset_demo()
        return eng().snapshot()

    # ------------------------------------------------------------- modo assistido
    @app.post("/api/assist")
    async def assist(body: AssistRequest):
        eng().assist.set_enabled(body.enabled)
        eng().publish()
        return eng().snapshot()

    @app.get("/api/manual")
    async def manual():
        return eng().assist.entries()

    @app.post("/api/manual")
    async def manual_register(body: ManualRequest):
        if body.took:
            eng().assist.register(body.signal_id, eng().settings, eng().source.now())
        else:
            eng().assist.dismiss(body.signal_id)
        eng().rev += 1
        eng().publish()
        return eng().snapshot()

    @app.post("/api/manual/{entry_id}/result")
    async def manual_result(entry_id: int, body: ResultRequest):
        eng().assist.finish(entry_id, body.result)
        eng().rev += 1
        eng().publish()
        return eng().snapshot()

    # ------------------------------------------------------------- consultas
    @app.get("/api/meta")
    async def meta():
        return {"sources": [{"id": s.id, "name": s.name, "docs": s.docs, "assets": list(s.symbols),
                             "default_assets": s.default_assets, "max_history": s.max_history, "realtime": s.realtime} for s in LIVE_SOURCES.values()],
                "strategies": [{"id": s.id, "name": s.name, "description": s.description} for s in STRATEGIES.values()]}

    @app.get("/api/chart")
    async def chart(asset: str, bars: int = 200):
        if asset not in eng().candles:
            raise HTTPException(404, "ativo não monitorado")
        out = chart_payload(asset, eng().timeframe, eng().candles[asset], bars)
        if out["candles"]:
            out["trades"] = eng().db.query("SELECT * FROM trades WHERE account=? AND asset=? AND opened_at>=? ORDER BY opened_at",
                                           (eng().account, asset, out["candles"][0]["t"]))
        return out

    @app.get("/api/signals")
    async def signals(limit: int = 100, only_entries: bool = False):
        where = " AND direction<>'SEM ENTRADA'" if only_entries else ""
        rows = eng().db.query(f"SELECT id, payload, action, action_note FROM signals WHERE account=?{where} ORDER BY id DESC LIMIT ?",
                              (eng().account, max(1, min(limit, 500))))
        return [{**json.loads(r["payload"]), "id": r["id"], "action": r["action"], "action_note": r["action_note"]} for r in rows]

    @app.get("/api/trades")
    async def trades(limit: int = 200):
        return eng().db.query("SELECT * FROM trades WHERE account=? ORDER BY id DESC LIMIT ?",
                              (eng().account, max(1, min(limit, 1000))))

    @app.get("/api/performance")
    async def performance():
        return eng().performance()

    @app.get("/api/events")
    async def events(limit: int = 100):
        return eng().db.query("SELECT * FROM events ORDER BY id DESC LIMIT ?", (max(1, min(limit, 500)),))

    # ------------------------------------------------------------- histórico
    @app.get("/api/history")
    async def history():
        return [{**d, "data_kind": kind_of(d["source"])} for d in eng().db.datasets()]

    @app.post("/api/history/download")
    async def history_download(body: HistoryRequest):
        if body.source not in LIVE_SOURCES:
            raise HTTPException(422, "fonte desconhecida")
        src = eng()._factory(body.source)
        out = []
        try:
            for a in body.assets:
                got = await src.history(a, body.timeframe, body.candles)
                eng().db.save_candles(src.key, a, body.timeframe, got)
                out.append({"asset": a, "candles": len(got)})
        finally:
            await src.aclose()
        return out

    @app.post("/api/history/synthetic")
    async def history_synthetic(body: SyntheticRequest):
        out = []
        for a in ("BTC-SINT", "ETH-SINT", "EUR-SINT"):
            eng().db.execute("DELETE FROM candles WHERE source=? AND asset=? AND timeframe=?", (SYNTHETIC, a, body.timeframe))
            out.append({"asset": a, "candles": eng().db.save_candles(
                SYNTHETIC, a, body.timeframe, synthetic_candles(a, body.timeframe, body.candles))})
        return out

    @app.post("/api/history/csv")
    async def history_csv(file: UploadFile = File(), asset: str = Form(min_length=2, max_length=20),
                          timeframe: Timeframe = Form(), origin: str = Form(min_length=2, max_length=40)):
        raw = await file.read(MAX_CSV + 1)
        if len(raw) > MAX_CSV:
            raise HTTPException(413, "arquivo maior que 20 MB")
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = raw.decode("latin-1")
        candles = await asyncio.to_thread(parse_csv, text, timeframe)
        if len(candles) < 300:
            raise HTTPException(422, f"o arquivo tem {len(candles)} velas; são necessárias ao menos 300")
        source = "csv:" + re.sub(r"[^\w .-]", "", origin).strip()
        eng().db.save_candles(source, asset.strip().upper(), timeframe, candles)
        return {"source": source, "asset": asset.strip().upper(), "candles": len(candles)}

    # ------------------------------------------------------------- backtest e filtro
    @app.post("/api/backtests")
    async def backtest(body: BacktestRequest):
        data = {a: eng().db.load_candles(body.source, a, body.timeframe) for a in body.assets}
        result = await asyncio.to_thread(run_backtest, data, body, eng().tz)
        result["id"] = eng().db.save_report("backtest", result)
        return result

    @app.get("/api/backtests/latest")
    async def backtest_latest():
        r = eng().db.one("SELECT id, payload FROM reports WHERE kind='backtest' ORDER BY id DESC LIMIT 1")
        return {**json.loads(r["payload"]), "id": r["id"]} if r else None

    @app.post("/api/ml/train")
    async def ml_train(body: MLRequest):
        return await eng().train_ml(body.source, body.asset, body.timeframe)

    @app.websocket("/ws")
    async def ws(sock: WebSocket):
        if not same_site(sock.headers.get("origin")):
            await sock.close(1008)
            return
        await sock.accept()
        q = eng().subscribe()

        async def sender():
            await sock.send_json(eng().snapshot())
            while True:
                await sock.send_json(await q.get())

        async def receiver():
            while True:
                await sock.receive_text()

        tasks = [asyncio.create_task(sender()), asyncio.create_task(receiver())]
        try:
            done, _ = await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
            for t in done:
                if (e := t.exception()) and not isinstance(e, (WebSocketDisconnect, RuntimeError)):
                    raise e
        finally:
            eng().unsubscribe(q)
            for t in tasks:
                t.cancel()
            await asyncio.gather(*tasks, return_exceptions=True)

    dist = ROOT / "frontend" / "dist"
    if dist.is_dir():
        app.mount("/", StaticFiles(directory=dist, html=True), name="painel")
    return app


app = create_app()
