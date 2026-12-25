"""Motor: busca preços, liquida, analisa cada vela fechada e abre operações SIMULADAS."""
from __future__ import annotations

import asyncio
import json
import logging
import sqlite3
import time
from typing import TYPE_CHECKING

from .analysis.explainer import analyze
from .analysis.indicators import compute
from .analysis.validation import verdict
from .assist import Assist
from .brokers.base import real_mode_gates
from .brokers.iqoption import IQOptionAdapter
from .brokers.simulator import SimulatedBroker
from .db import Database
from .models import NO_ENTRY, CALL, TIMEFRAMES_MS, Candle, Settings, breakeven_rate
from .risk import RiskManager
from .sources.base import KIND_LABEL, SourceError, check_quality
from .sources.live import LIVE_SOURCES
from .sources.replay import ReplaySource

if TYPE_CHECKING:
    from .analysis.ml import MLFilter

log = logging.getLogger("robo")


class Conflict(RuntimeError):
    """Comando inválido no estado atual."""


class Engine:
    def __init__(self, db: Database, tz: str = "America/Sao_Paulo", source_factory=None):
        self.db = db
        self.tz = tz
        saved = db.get("settings")
        try:
            self.settings = Settings(**saved) if saved else Settings()
        except ValueError:
            log.warning("configuração salva inválida; usando a padrão")
            self.settings = Settings()
        self.risk = RiskManager(db, tz)
        self.assist = Assist(db, self.risk)
        self.broker = SimulatedBroker(db)
        self.real_broker = IQOptionAdapter()
        self._factory = source_factory or (lambda sid: LIVE_SOURCES[sid]())
        self.robot = "parado"           # parado | rodando | pausado
        self.feed_on = True
        self.ml: dict[tuple, MLFilter] = {}
        self._lock = asyncio.Lock()
        self._wake = asyncio.Event()
        self._subs: set[asyncio.Queue] = set()
        self.rev = 0
        self.broker.void_open("replay-%", "reprodução interrompida")
        self._use_live()

    # ------------------------------------------------------------------ fontes
    def _use(self, source, assets: list[str], timeframe: str, account: str) -> None:
        self.source, self.assets, self.timeframe, self.account = source, assets, timeframe, account
        self.candles: dict[str, list[Candle]] = {a: [] for a in assets}
        self.watch: dict[str, dict] = {a: self._blank() for a in assets}
        self._seen: dict[str, int] = {}
        self.last_ok: int | None = None
        self.connection = "conectando"
        self._primed = False
        self.rev += 1

    @staticmethod
    def _blank() -> dict:
        return {"price": None, "forming": None, "change_pct": None, "quality": "aguardando dados", "error": None, "signal": None}

    def _use_live(self) -> None:
        s = self.settings
        self._use(self._factory(s.live_source), list(s.assets), s.timeframe, f"demo-{self.db.get('demo_account', 1)}")
        self.feed_on = True

    def _require_idle(self) -> None:
        if self.robot != "parado":
            raise Conflict("Pare o robô antes de trocar a fonte, os ativos ou o tempo gráfico.")
        if self._open_count():
            raise Conflict("Aguarde a expiração das operações abertas antes de trocar a fonte.")

    def _open_count(self) -> int:
        return self.db.one("SELECT COUNT(*) AS n FROM trades WHERE account=? AND status='aberta'", (self.account,))["n"]

    async def use_live(self) -> None:
        async with self._lock:
            self._require_idle()
            old = self.source
            self._use_live()
            await old.aclose()
            self.db.event("info", f"Fonte ativa: {self.source.name}")
        self.wake()

    async def use_replay(self, source: str, timeframe: str, assets: list[str]) -> None:
        async with self._lock:
            self._require_idle()
            data = {a: self.db.load_candles(source, a, timeframe) for a in assets}
            new = ReplaySource(source, timeframe, data, self.settings.replay_delay_s)
            old = self.source
            self._use(new, new.default_assets, timeframe, f"replay-{time.time_ns() // 1_000_000}")
            self.feed_on = True
            await old.aclose()
            self.db.event("info", f"Fonte ativa: {new.name} ({KIND_LABEL[new.kind]})")
        self.wake()

    # ---------------------------------------------------------------- comandos
    async def start(self) -> None:
        async with self._lock:
            if getattr(self.source, "finished", False):
                raise Conflict("A reprodução chegou ao fim. Escolha a fonte novamente em Modo demonstração.")
            if self.robot != "rodando":
                self.db.event("info", "Robô iniciado (simulação)")
            self.robot, self.feed_on = "rodando", True
        self.wake()

    async def pause(self) -> None:
        async with self._lock:
            if self.robot != "rodando":
                raise Conflict("O robô não está rodando.")
            self.robot = "pausado"
            self.db.event("info", "Robô pausado: segue analisando, sem novas entradas")
        self.wake()

    async def stop(self) -> None:
        async with self._lock:
            self.robot, self.feed_on = "parado", False
            self.assist.alerts = []
            n = self._open_count()
            self.db.event("aviso", "Tudo parado" + (f"; {n} operação(ões) simulada(s) serão liquidadas na expiração" if n else ""))
        self.wake()

    async def reset_demo(self) -> None:
        async with self._lock:
            self._require_idle()
            if self.source.kind != "real":
                raise Conflict("Cada reprodução já começa com uma conta nova.")
            st = self.risk.status(self.account, self.settings, self.source.now())
            if st["locked"] or st["pnl_today"] < 0:
                raise Conflict("O dia está negativo ou bloqueado; a conta só pode ser reiniciada amanhã.")
            self.db.set("demo_account", self.db.get("demo_account", 1) + 1)
            self.account = f"demo-{self.db.get('demo_account')}"
            self._seen.clear()
            for w in self.watch.values():
                w["signal"] = None
            self.rev += 1
            self.db.event("info", "Conta de simulação reiniciada (histórico anterior preservado)")
        self.publish()

    async def update_settings(self, new: Settings) -> None:
        async with self._lock:
            old = self.settings
            structural = (old.live_source, old.assets, old.timeframe) != (new.live_source, new.assets, new.timeframe)
            unknown = [a for a in new.assets if a not in LIVE_SOURCES[new.live_source].symbols]
            if unknown:
                raise Conflict(f"Ativo indisponível nessa fonte: {', '.join(unknown)}")
            if structural:
                self._require_idle()
            now = self.source.now()
            pnl = min(self.risk.status(self.account, old, now)["pnl_today"], self.assist.status(old, now)["pnl_today"])
            if why := RiskManager.refuse_loosening(old, new, pnl):
                raise Conflict(why)
            self.settings = new
            self.db.set("settings", new.model_dump())
            self.db.event("info", "Configuração atualizada")
            if self.source.kind != "real":
                self.source.poll_seconds = new.replay_delay_s
            elif structural:
                prev = self.source
                self._use_live()
                await prev.aclose()
        self.wake()

    # -------------------------------------------------------------------- ciclo
    async def run(self) -> None:
        while True:
            self._wake.clear()
            try:
                await self.tick()
            except asyncio.CancelledError:
                raise
            except Exception:
                log.exception("falha inesperada no ciclo")
                self.connection = "offline"
                self.db.event("erro", "Falha interna no ciclo do motor; nenhuma operação foi aberta")
            self.publish()
            try:
                await asyncio.wait_for(self._wake.wait(), self.source.poll_seconds if self._active() else None)
            except asyncio.TimeoutError:
                pass

    def _active(self) -> bool:
        busy = self.robot != "parado" or self._open_count() > 0
        if self.source.kind != "real":
            return busy and not (self.source.finished and self.robot == "parado")
        return self.feed_on or busy

    def wake(self) -> None:
        self._wake.set()

    async def tick(self) -> None:
        async with self._lock:
            if self.source.kind != "real":
                if self._primed and not self._active():
                    return
                if self._primed and not self.source.advance():
                    self._finish_replay()
                    return
                self._primed = True
            elif not self._active():
                self.connection = "desligada"
                return
            await self._refresh()
            for a in self.assets:
                if self.watch[a]["error"]:
                    continue
                self._settle(a)
            for a in self.assets:
                if not self.watch[a]["error"]:
                    self._on_candle(a)

    def _finish_replay(self) -> None:
        n = self.broker.void_open(self.account, "fim dos dados da reprodução")
        self.robot = "parado"
        self.rev += 1
        self.db.event("info", "Reprodução concluída" + (f"; {n} operação(ões) sem expiração foram anuladas" if n else ""))

    async def _refresh(self) -> None:
        results = await asyncio.gather(*(self.source.fetch(a, self.timeframe) for a in self.assets), return_exceptions=True)
        failed = 0
        for a, res in zip(self.assets, results):
            w = self.watch[a]
            if isinstance(res, BaseException):
                if not isinstance(res, SourceError):
                    raise res
                failed += 1
                w["error"], w["quality"] = str(res), str(res)
                continue
            closed, forming = res
            if self.source.kind == "real" and closed:
                known = self.candles[a][-1].t if self.candles[a] else 0
                self.db.save_candles(self.source.key, a, self.timeframe, [k for k in closed if k.t > known])
            self.candles[a] = closed
            price = forming.c if forming else closed[-1].c if closed else None
            ref = closed[-min(len(closed), 60)].c if closed else None
            w.update(error=None, price=price, forming=forming.as_dict() if forming else None,
                     change_pct=(price / ref - 1) * 100 if price and ref else None,
                     quality=check_quality(closed, TIMEFRAMES_MS[self.timeframe], self.source.now(), a))
        status = "offline" if failed == len(self.assets) else "instavel" if failed else "online"
        if failed < len(self.assets):
            self.last_ok = int(time.time() * 1000)
        if status != self.connection:
            if status != "online" or self.connection in ("offline", "instavel"):
                self.db.event("erro" if status == "offline" else "aviso" if failed else "info",
                              f"Conexão {status} — {self.source.name}")
            self.connection = status

    def _settle(self, asset: str) -> None:
        for t in self.broker.settle_due(self.account, asset, self.candles[asset], self.db.candle_at):
            self.rev += 1
            self.db.event("info", f"[SIMULAÇÃO] {asset} {t['direction']}: {t['status']} ({t['pnl']:+.2f})")

    def _on_candle(self, asset: str) -> None:
        w, closed, s = self.watch[asset], self.candles[asset], self.settings
        if self.robot == "parado":
            return
        if w["quality"]:  # dados incompletos ou velhos: NENHUM sinal é gerado
            w["signal"] = None
            return
        last, tf, now = closed[-1], TIMEFRAMES_MS[self.timeframe], self.source.now()
        if self._seen.get(asset) == last.t:
            return
        late = now - (last.t + tf)
        max_late = min(20_000, tf // 4)
        if w["forming"] is None and late < max_late and self.source.kind == "real":
            return  # aguarda o primeiro negócio da nova vela para ter preço de entrada
        self._seen[asset] = last.t

        sig = self._analyze(asset)
        action, note = "nenhuma", sig["summary"]
        if sig["direction"] != NO_ENTRY:
            if self.robot == "pausado":
                action, note = "bloqueada", "Robô pausado: sinal registrado sem entrada."
            elif w["forming"] is None:
                action, note = "bloqueada", "Sem preço atual para a entrada."
            elif late > max_late:
                action, note = "bloqueada", f"Entrada atrasada: o sinal nasceu há {late // 1000}s."
            elif why := self.risk.check(self.account, s, now, asset, self.timeframe, last.t):
                action, note = "bloqueada", why
            else:
                action, note = "simulada", "Operação simulada aberta."
        sig.update(asset=asset, timeframe=self.timeframe, source=self.source.key, data_kind=self.source.kind,
                   expiry_candles=s.expiry_candles, expiry_minutes=s.expiry_candles * tf // 60_000,
                   created_at=now, action=action, action_note=note)
        cur = self.db.execute(
            "INSERT OR IGNORE INTO signals(account, source, data_kind, asset, timeframe, candle_time, created_at, strategy, "
            "direction, score, action, action_note, payload) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (self.account, self.source.key, self.source.kind, asset, self.timeframe, last.t, now, sig["strategy"],
             sig["direction"], sig["score"], action, note, json.dumps(sig)))
        w["signal"] = sig
        self.rev += 1
        if cur.rowcount == 0:  # vela já analisada antes de um reinício: não operar de novo
            if action == "simulada":
                sig.update(action="bloqueada", action_note="Esta vela já havia sido analisada.")
            return
        if action == "simulada":
            order = self.broker.build_order(self.account, self.source.key, self.source.kind, cur.lastrowid, sig, asset,
                                            self.timeframe, w["forming"]["c"], now, s)
            try:
                self.broker.place_order(order)
            except sqlite3.IntegrityError:  # última barreira contra duplicidade
                self.db.execute("UPDATE signals SET action='bloqueada', action_note='Operação duplicada' WHERE id=?", (cur.lastrowid,))
                sig.update(action="bloqueada", action_note="Operação duplicada")
                return
            self.db.event("info", f"[SIMULAÇÃO] {asset} {sig['direction']} aberta: {s.stake:.2f}, {sig['score']:.0f} pontos")
            self.assist.offer(cur.lastrowid, sig, s, now)

    # ------------------------------------------------------------------ análise
    def _ml_key(self, source: str, asset: str, timeframe: str) -> tuple:
        s = self.settings
        return source, asset, timeframe, s.expiry_candles, round(breakeven_rate(s.stake, s.payout, s.fee), 6)

    def _analyze(self, asset: str) -> dict:
        df = compute(self.candles[asset])
        sig = analyze(df, self.settings.strategy, self.settings.min_score)
        model = self.ml.get(self._ml_key(self.source.key, asset, self.timeframe))
        sig["ml"] = None
        if model and (p := model.prob_up(df)) is not None:
            sig["ml"] = {"prob_up": round(p, 4), "validation": model.report["text"]}
            if sig["direction"] != NO_ENTRY and (p > .5) != (sig["direction"] == CALL):
                why = f"O filtro estatístico validado discorda do sinal {sig['direction']}."
                sig.update(direction=NO_ENTRY, summary=f"Não operar. {why}", reasons=[why] + sig["reasons"])
        return sig

    async def scan(self) -> list[dict]:
        """ANÁLISE DO MERCADO: leitura imediata de todos os ativos, sem registrar sinal nem operar."""
        async with self._lock:
            await self._refresh()
            out = []
            tf = TIMEFRAMES_MS[self.timeframe]
            for a in self.assets:
                w = self.watch[a]
                if w["quality"]:
                    out.append({"asset": a, "ok": False, "problem": w["quality"]})
                else:
                    out.append({"asset": a, "ok": True, **self._analyze(a), "timeframe": self.timeframe,
                                "expiry_minutes": self.settings.expiry_candles * tf // 60_000, "created_at": self.source.now()})
            self.rev += 1
        self.publish()
        return out

    async def train_ml(self, source: str, asset: str, timeframe: str) -> dict:
        from .analysis.ml import train  # scikit-learn é pesado; só carrega se usado

        candles = self.db.load_candles(source, asset, timeframe, 20_000)
        s, key = self.settings, self._ml_key(source, asset, timeframe)
        be = breakeven_rate(s.stake, s.payout, s.fee)
        if not candles:
            raise ValueError("não há histórico para esse ativo")
        model = await asyncio.to_thread(lambda: train(compute(candles), s.expiry_candles, TIMEFRAMES_MS[timeframe], be))
        self.ml[key] = model
        report = {"source": source, "asset": asset, "timeframe": timeframe, **model.report}
        self.db.save_report("ml", report)
        self.db.event("info", f"Filtro estatístico {asset} {timeframe}: {model.report['status']}")
        return report

    # --------------------------------------------------------------- estatística
    def stats(self) -> dict:
        r = self.db.one(
            "SELECT COUNT(*) AS total, SUM(status='aberta') AS open, SUM(status='vitoria') AS wins, SUM(status='derrota') AS losses, "
            "SUM(status='empate') AS ties, SUM(status='anulada') AS voided, COALESCE(SUM(pnl),0) AS pnl, "
            "SUM(stake+fee) AS cost, SUM(stake*(1+payout)) AS gross FROM trades WHERE account=?", (self.account,))
        out = {k: r[k] or 0 for k in ("total", "open", "wins", "losses", "ties", "voided")}
        s = self.settings
        be = r["cost"] / r["gross"] if r["gross"] else breakeven_rate(s.stake, s.payout, s.fee)
        return {**out, "pnl": round(r["pnl"], 2), "validation": verdict(out["wins"], out["losses"], min(be, 1.0))}

    def performance(self) -> list[dict]:
        """Desempenho por tipo de dado e estratégia. Reproduções repetidas da mesma vela contam uma vez."""
        rows = self.db.query(
            "SELECT data_kind, strategy, COUNT(*) AS trades, SUM(status='vitoria') AS wins, SUM(status='derrota') AS losses, "
            "SUM(status='empate') AS ties, SUM(pnl) AS pnl, SUM(stake+fee) AS cost, SUM(stake*(1+payout)) AS gross FROM trades "
            "WHERE id IN (SELECT MAX(id) FROM trades WHERE status IN ('vitoria','derrota','empate') "
            "GROUP BY source, asset, timeframe, candle_time, strategy) GROUP BY data_kind, strategy ORDER BY data_kind, strategy")
        return [{**{k: r[k] for k in ("data_kind", "strategy", "trades", "wins", "losses", "ties")}, "pnl": round(r["pnl"], 2),
                 "validation": verdict(r["wins"], r["losses"], min(r["cost"] / r["gross"], 1.0), len(rows))} for r in rows]

    def backtest_approved(self) -> bool:
        return bool(self.db.one(
            "SELECT 1 FROM reports, json_each(payload,'$.by_strategy') AS e WHERE kind='backtest' "
            "AND json_extract(payload,'$.data_kind')='historico' AND json_extract(e.value,'$.validation.status')='aprovado'"))

    def real_gates(self, confirmation: str = "") -> list[dict]:
        return real_mode_gates(self.real_broker, self.backtest_approved(), confirmation)

    # ------------------------------------------------------------------- estado
    def snapshot(self) -> dict:
        s, src = self.settings, self.source
        return {
            "type": "state", "at": int(time.time() * 1000), "clock": src.now(), "rev": self.rev,
            "mode": "simulacao", "robot": self.robot, "timeframe": self.timeframe, "assets": self.assets,
            "source": {"id": src.id, "key": src.key, "name": src.name, "kind": src.kind, "label": KIND_LABEL[src.kind],
                       "progress": getattr(src, "progress", None), "finished": getattr(src, "finished", False)},
            "connection": {"status": self.connection, "last_ok": self.last_ok},
            "broker": {"id": self.real_broker.id, "name": self.real_broker.name, "connected": False,
                       "limitation": self.real_broker.limitation},
            "stats": self.stats(), "risk": self.risk.status(self.account, s, src.now()),
            "watch": self.watch, "assist": self.assist.status(s, int(time.time() * 1000)), "settings": s.model_dump(),
        }

    def subscribe(self) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=2)
        self._subs.add(q)
        return q

    def unsubscribe(self, q: asyncio.Queue) -> None:
        self._subs.discard(q)

    def publish(self) -> None:
        if not self._subs:
            return
        snap = self.snapshot()
        for q in self._subs:
            if q.full():
                q.get_nowait()
            q.put_nowait(snap)
