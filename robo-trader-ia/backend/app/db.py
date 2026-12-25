"""Persistência em SQLite (biblioteca padrão, sem ORM)."""
from __future__ import annotations

import json
import sqlite3
import threading
import time
from pathlib import Path
from typing import Iterable

from .models import Candle

SCHEMA = """
CREATE TABLE IF NOT EXISTS candles(
  source TEXT NOT NULL, asset TEXT NOT NULL, timeframe TEXT NOT NULL, t INTEGER NOT NULL,
  o REAL NOT NULL, h REAL NOT NULL, l REAL NOT NULL, c REAL NOT NULL, v REAL NOT NULL,
  PRIMARY KEY(source, asset, timeframe, t)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS signals(
  id INTEGER PRIMARY KEY, account TEXT NOT NULL, source TEXT NOT NULL, data_kind TEXT NOT NULL,
  asset TEXT NOT NULL, timeframe TEXT NOT NULL, candle_time INTEGER NOT NULL, created_at INTEGER NOT NULL,
  strategy TEXT NOT NULL, direction TEXT NOT NULL, score REAL NOT NULL, action TEXT NOT NULL,
  action_note TEXT NOT NULL, payload TEXT NOT NULL,
  UNIQUE(account, asset, timeframe, candle_time));
CREATE TABLE IF NOT EXISTS trades(
  id INTEGER PRIMARY KEY, account TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode='simulacao'),
  source TEXT NOT NULL, data_kind TEXT NOT NULL, signal_id INTEGER REFERENCES signals(id),
  asset TEXT NOT NULL, timeframe TEXT NOT NULL, strategy TEXT NOT NULL, direction TEXT NOT NULL, score REAL NOT NULL,
  candle_time INTEGER NOT NULL, opened_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, closed_at INTEGER,
  stake REAL NOT NULL, payout REAL NOT NULL, fee REAL NOT NULL,
  market_price REAL NOT NULL, entry_price REAL NOT NULL, exit_price REAL,
  status TEXT NOT NULL, pnl REAL, note TEXT NOT NULL DEFAULT '',
  UNIQUE(account, asset, timeframe, candle_time));
CREATE UNIQUE INDEX IF NOT EXISTS one_open_per_asset ON trades(account, asset) WHERE status='aberta';
CREATE INDEX IF NOT EXISTS trades_closed ON trades(account, closed_at);
CREATE TABLE IF NOT EXISTS risk_locks(account TEXT, day TEXT, reason TEXT, created_at INTEGER, PRIMARY KEY(account, day));
CREATE TABLE IF NOT EXISTS manual_entries(
  id INTEGER PRIMARY KEY, signal_id INTEGER NOT NULL UNIQUE REFERENCES signals(id), created_at INTEGER NOT NULL,
  asset TEXT NOT NULL, direction TEXT NOT NULL, stake REAL NOT NULL, payout REAL NOT NULL, result TEXT, pnl REAL);
CREATE TABLE IF NOT EXISTS kv(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, at INTEGER NOT NULL, level TEXT NOT NULL, message TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, kind TEXT NOT NULL, created_at INTEGER NOT NULL, payload TEXT NOT NULL);
"""


class Database:
    def __init__(self, path: str | Path):
        if str(path) != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()
        self._c = sqlite3.connect(str(path), check_same_thread=False)
        self._c.row_factory = sqlite3.Row
        self._c.execute("PRAGMA journal_mode=WAL")
        self._c.execute("PRAGMA foreign_keys=ON")
        self._c.executescript(SCHEMA)
        self._c.commit()

    def close(self) -> None:
        with self._lock:
            self._c.close()

    def query(self, sql: str, args: Iterable = ()) -> list[dict]:
        with self._lock:
            return [dict(r) for r in self._c.execute(sql, tuple(args)).fetchall()]

    def one(self, sql: str, args: Iterable = ()) -> dict | None:
        rows = self.query(sql, args)
        return rows[0] if rows else None

    def execute(self, sql: str, args: Iterable = ()) -> sqlite3.Cursor:
        with self._lock, self._c:
            return self._c.execute(sql, tuple(args))

    # --- velas ---
    def save_candles(self, source: str, asset: str, timeframe: str, candles: Iterable[Candle]) -> int:
        rows = [(source, asset, timeframe, k.t, k.o, k.h, k.l, k.c, k.v) for k in candles]
        with self._lock, self._c:
            self._c.executemany("INSERT OR REPLACE INTO candles VALUES(?,?,?,?,?,?,?,?,?)", rows)
        return len(rows)

    def load_candles(self, source: str, asset: str, timeframe: str, limit: int | None = None) -> list[Candle]:
        sql = "SELECT t,o,h,l,c,v FROM candles WHERE source=? AND asset=? AND timeframe=? ORDER BY t DESC"
        args: list = [source, asset, timeframe]
        if limit:
            sql += " LIMIT ?"
            args.append(limit)
        return [Candle(**r) for r in reversed(self.query(sql, args))]

    def candle_at(self, source: str, asset: str, timeframe: str, t: int) -> Candle | None:
        r = self.one("SELECT t,o,h,l,c,v FROM candles WHERE source=? AND asset=? AND timeframe=? AND t=?",
                     (source, asset, timeframe, t))
        return Candle(**r) if r else None

    def datasets(self) -> list[dict]:
        return self.query("SELECT source, asset, timeframe, COUNT(*) AS candles, MIN(t) AS start, MAX(t) AS end "
                          "FROM candles GROUP BY source, asset, timeframe ORDER BY source, asset, timeframe")

    # --- chave/valor, eventos e relatórios ---
    def get(self, key: str, default=None):
        r = self.one("SELECT value FROM kv WHERE key=?", (key,))
        return json.loads(r["value"]) if r else default

    def set(self, key: str, value) -> None:
        self.execute("INSERT INTO kv VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                     (key, json.dumps(value)))

    def event(self, level: str, message: str) -> None:
        self.execute("INSERT INTO events(at, level, message) VALUES(?,?,?)", (int(time.time() * 1000), level, message))

    def save_report(self, kind: str, payload: dict) -> int:
        return self.execute("INSERT INTO reports(kind, created_at, payload) VALUES(?,?,?)",
                            (kind, int(time.time() * 1000), json.dumps(payload))).lastrowid
