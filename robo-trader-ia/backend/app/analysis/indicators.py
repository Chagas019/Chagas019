"""Indicadores técnicos (TA-Lib) e fatores de voto.

Tudo aqui é CAUSAL: o valor na vela i usa somente velas <= i. O teste
tests/test_analysis.py garante isso comparando séries truncadas.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
import talib

from ..models import Candle

PIVOT = 3           # velas de cada lado para confirmar um topo/fundo
LEVEL_WINDOW = 100  # alcance dos níveis de suporte e resistência

PATTERNS = {
    "CDLENGULFING": "Engolfo", "CDLHAMMER": "Martelo", "CDLSHOOTINGSTAR": "Estrela cadente",
    "CDLINVERTEDHAMMER": "Martelo invertido", "CDLHANGINGMAN": "Enforcado",
    "CDLMORNINGSTAR": "Estrela da manhã", "CDLEVENINGSTAR": "Estrela da noite",
    "CDLPIERCING": "Linha de perfuração", "CDLDARKCLOUDCOVER": "Nuvem negra",
    "CDL3WHITESOLDIERS": "Três soldados brancos", "CDL3BLACKCROWS": "Três corvos negros",
    "CDLHARAMI": "Harami",
}


def to_frame(candles: list[Candle]) -> pd.DataFrame:
    return pd.DataFrame({
        "t": np.array([k.t for k in candles], dtype=np.int64),
        **{f: np.array([getattr(k, f) for k in candles], dtype=float) for f in "ohlcv"},
    })


def _levels(h: np.ndarray, l: np.ndarray, c: np.ndarray, atr: np.ndarray):
    """Suporte/resistência a partir de pivôs já confirmados, com contagem de toques."""
    n = len(c)
    sup, res = np.full(n, np.nan), np.full(n, np.nan)
    sup_n, res_n = np.zeros(n), np.zeros(n)
    structure = np.zeros(n)
    pivots: list[tuple[int, float]] = []
    prices = np.empty(0)
    highs: list[float] = []
    lows: list[float] = []
    for i in range(2 * PIVOT, n):
        p = i - PIVOT  # só agora o pivô em p está confirmado
        seg = slice(p - PIVOT, i + 1)
        before = len(pivots), pivots[0][0] if pivots else -1
        if h[p] == h[seg].max():
            pivots.append((p, h[p]))
            highs = (highs + [h[p]])[-2:]
        if l[p] == l[seg].min():
            pivots.append((p, l[p]))
            lows = (lows + [l[p]])[-2:]
        while pivots and pivots[0][0] < i - LEVEL_WINDOW:
            pivots.pop(0)
        if before != (len(pivots), pivots[0][0] if pivots else -1):
            prices = np.array([x[1] for x in pivots])
        if len(highs) == 2 and len(lows) == 2:
            if highs[1] > highs[0] and lows[1] > lows[0]:
                structure[i] = 1
            elif highs[1] < highs[0] and lows[1] < lows[0]:
                structure[i] = -1
        if not pivots or np.isnan(atr[i]):
            continue
        below, above = prices[prices <= c[i]], prices[prices > c[i]]
        tol = 0.35 * atr[i]
        if below.size:
            sup[i] = below.max()
            sup_n[i] = (np.abs(prices - sup[i]) <= tol).sum()
        if above.size:
            res[i] = above.min()
            res_n[i] = (np.abs(prices - res[i]) <= tol).sum()
    return sup, res, sup_n, res_n, structure


def compute(candles: list[Candle]) -> pd.DataFrame:
    df = to_frame(candles)
    o, h, l, c = (df[x].to_numpy() for x in "ohlc")
    df["ema9"], df["ema21"], df["sma50"] = talib.EMA(c, 9), talib.EMA(c, 21), talib.SMA(c, 50)
    df["rsi"] = talib.RSI(c, 14)
    df["macd"], df["macd_signal"], df["macd_hist"] = talib.MACD(c, 12, 26, 9)
    df["bb_up"], df["bb_mid"], df["bb_low"] = talib.BBANDS(c, 20, 2, 2)
    atr = talib.ATR(h, l, c, 14)
    df["atr"], df["adx"] = atr, talib.ADX(h, l, c, 14)
    df["atr_pct"] = atr / c * 100
    df["vol_rank"] = df["atr_pct"].rolling(100).rank(pct=True) * 100
    df["range_atr"] = (df["h"] - df["l"]) / df["atr"].shift(1)
    df["sup"], df["res"], df["sup_n"], df["res_n"], df["structure"] = _levels(h, l, c, atr)

    pats = np.stack([getattr(talib, fn)(o, h, l, c) for fn in PATTERNS])
    df["pat_score"] = np.sign(pats).sum(axis=0)
    df["pat_bits_up"] = ((pats > 0) * (1 << np.arange(len(PATTERNS)))[:, None]).sum(axis=0)
    df["pat_bits_dn"] = ((pats < 0) * (1 << np.arange(len(PATTERNS)))[:, None]).sum(axis=0)
    _factors(df)
    return df


def pattern_names(bits: int) -> list[str]:
    return [name for i, name in enumerate(PATTERNS.values()) if int(bits) >> i & 1]


def _factors(df: pd.DataFrame) -> None:
    """Cada fator vota de -1 (PUT) a +1 (CALL); 0 é neutro."""
    c, atr = df["c"], df["atr"]
    spread = (df["ema9"] - df["ema21"]) / atr
    df["f_ema"] = np.where(spread.abs() < 0.10, 0, np.sign(spread) * np.where(spread.abs() > 0.30, 1, 0.5))

    slope = df["sma50"].diff(5) / atr
    side = np.sign(c - df["sma50"])
    df["f_sma"] = np.where((side == np.sign(slope)) & (slope.abs() > 0.05), side, side * 0.3)

    hist, dh = df["macd_hist"], df["macd_hist"].diff()
    df["f_macd"] = np.where(np.sign(hist) == np.sign(dh), np.sign(hist), np.sign(hist) * 0.3)

    rsi = df["rsi"]
    df["f_rsi_mom"] = np.select([rsi.between(55, 70), rsi.between(30, 45)], [1.0, -1.0], 0.0)
    df["f_rsi_ext"] = np.select([rsi < 25, rsi < 30, rsi > 75, rsi > 70], [1.0, 0.7, -1.0, -0.7], 0.0)
    df["f_bb"] = np.select([c < df["bb_low"], c > df["bb_up"]], [1.0, -1.0], 0.0)

    # Rejeição no nível: a vela tocou a zona e fechou a favor do afastamento.
    tol = 0.35 * atr
    at_sup = (df["l"] <= df["sup"] + tol) & (c > df["o"]) & (df["sup_n"] >= 2)
    at_res = (df["h"] >= df["res"] - tol) & (c < df["o"]) & (df["res_n"] >= 2)
    df["f_sr"] = at_sup.astype(float) - at_res.astype(float)

    df["f_velas"] = np.sign(df["pat_score"]).astype(float)
    df["f_estrutura"] = df["structure"]
    cols = [k for k in df if k.startswith("f_")]
    df[cols] = df[cols].fillna(0.0)
