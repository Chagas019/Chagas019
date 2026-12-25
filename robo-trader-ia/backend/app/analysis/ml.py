"""Filtro de aprendizado de máquina, validado fora da amostra antes de poder opinar.

Regressão logística treinada em janelas que avançam no tempo, com intervalo de
segurança entre treino e teste. Só atua se for APROVADO e só pode VETAR sinais:
nunca cria uma entrada nem altera o valor da operação.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import TimeSeriesSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from .validation import verdict

MIN_ROWS = 1_500
EDGE = 0.02  # margem acima do ponto de equilíbrio exigida para contar uma previsão


def features(df: pd.DataFrame) -> pd.DataFrame:
    x = df[[c for c in df if c.startswith("f_")]].copy()
    atr = df["atr"]
    x["rsi"], x["adx"], x["vol"] = df["rsi"], df["adx"], df["vol_rank"]
    x["hist"] = df["macd_hist"] / atr
    x["ema"] = (df["ema9"] - df["ema21"]) / atr
    x["dist50"] = (df["c"] - df["sma50"]) / atr
    x["bb"] = (df["c"] - df["bb_mid"]) / (df["bb_up"] - df["bb_low"])
    for n in (1, 3, 10):
        x[f"ret{n}"] = df["c"].diff(n) / atr
    return x.replace([np.inf, -np.inf], np.nan)


def labels(df: pd.DataFrame, expiry: int, tf_ms: int) -> np.ndarray:
    """1 = subiu, 0 = caiu, NaN = sem resultado. Entrada na abertura seguinte, saída no fechamento da expiração."""
    o, c, t = df["o"].to_numpy(), df["c"].to_numpy(), df["t"].to_numpy()
    y = np.full(len(df), np.nan)
    m = len(df) - expiry
    if m > 0:
        entry, exit_ = o[1:m + 1], c[expiry:expiry + m]
        ok = (t[expiry:expiry + m] - t[:m] == expiry * tf_ms) & (entry != exit_)
        y[:m] = np.where(ok, exit_ > entry, np.nan)
    return y


def _model():
    return make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))


class MLFilter:
    def __init__(self, model, report: dict):
        self._model, self.report = model, report

    @property
    def approved(self) -> bool:
        return self.report["status"] == "aprovado"

    def prob_up(self, df: pd.DataFrame) -> float | None:
        """Probabilidade de alta; None enquanto o modelo não estiver aprovado."""
        x = features(df.iloc[-60:]).iloc[[-1]]
        if not self.approved or x.isna().any(axis=None):
            return None
        return float(self._model.predict_proba(x)[0, 1])


def train(df: pd.DataFrame, expiry: int, tf_ms: int, breakeven: float) -> MLFilter:
    x, y = features(df), labels(df, expiry, tf_ms)
    keep = x.notna().all(axis=1).to_numpy() & np.isfinite(y)
    x, y, pos = x[keep], y[keep].astype(int), np.flatnonzero(keep)
    if len(x) < MIN_ROWS:
        raise ValueError(f"são necessárias ao menos {MIN_ROWS} velas utilizáveis (há {len(x)})")
    wins = losses = 0
    briers, base = [], []
    next_free = -1
    for tr, te in TimeSeriesSplit(n_splits=5, gap=expiry).split(x):
        if len(set(y[tr])) < 2:
            continue
        p = _model().fit(x.iloc[tr], y[tr]).predict_proba(x.iloc[te])[:, 1]
        briers += list((p - y[te]) ** 2)
        base += list((y[tr].mean() - y[te]) ** 2)
        for prob, real, at in zip(p, y[te], pos[te]):
            if at < next_free or max(prob, 1 - prob) < breakeven + EDGE:
                continue
            next_free = at + expiry  # sem sobreposição: resultados sobrepostos não são independentes
            hit = (prob > .5) == bool(real)
            wins, losses = wins + hit, losses + (not hit)
    v = verdict(int(wins), int(losses), breakeven)
    brier, brier_base = float(np.mean(briers)), float(np.mean(base))
    if v["status"] == "aprovado" and brier >= brier_base:
        v["status"], v["text"] = "sem_vantagem", "Probabilidades mal calibradas: piores que a média histórica."
    report = {**v, "rows": len(x), "brier": brier, "brier_base": brier_base,
              "start": int(df["t"].iloc[0]), "end": int(df["t"].iloc[-1]), "expiry_candles": expiry}
    return MLFilter(_model().fit(x, y), report)
