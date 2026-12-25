"""Analista: interpreta os indicadores e escreve por que entrar ou não entrar.

É um sistema especialista determinístico. Não prevê preço nem emite probabilidade;
a pontuação mede apenas quanto os indicadores concordam entre si.
"""
from __future__ import annotations

import math

import pandas as pd

from ..models import NO_ENTRY
from .strategies import BLOCKS, STRATEGIES, decide, direction_name
from .indicators import pattern_names

SCORE_NOTE = "A pontuação mede a concordância entre indicadores. Não é probabilidade nem garantia de acerto."


def num(x: float) -> str:
    if x is None or not math.isfinite(x):
        return "—"
    a = abs(x)
    d = 2 if a >= 100 else 4 if a >= 10 else 5
    return f"{x:,.{d}f}".replace(",", " ").replace(".", ",")


def regime(r: pd.Series) -> tuple[str, str]:
    up = r.ema9 > r.ema21 and r.c > r.sma50
    down = r.ema9 < r.ema21 and r.c < r.sma50
    strength = "forte" if r.adx >= 25 else "moderada" if r.adx >= 20 else "fraca"
    if (up or down) and r.adx >= 20:
        return ("alta" if up else "baixa"), f"Tendência de {'alta' if up else 'baixa'} {strength} (ADX {r.adx:.0f})"
    return "lateral", f"Mercado lateral ou indefinido (ADX {r.adx:.0f})"


def volatility(r: pd.Series) -> tuple[str, str]:
    level = "alta" if r.vol_rank > 80 else "baixa" if r.vol_rank < 20 else "normal"
    return level, f"Volatilidade {level}: ATR de {r.atr_pct:.3f}% do preço".replace(".", ",") \
        + f", percentil {r.vol_rank:.0f} das últimas 100 velas"


def _describe(key: str, r: pd.Series) -> tuple[str, str, str]:
    v = r[key]
    side = "compra" if v > 0 else "venda"
    if key == "f_ema":
        return "EMA 9 / EMA 21", f"{num(r.ema9)} / {num(r.ema21)}", \
            "médias praticamente coladas" if v == 0 else f"EMA 9 {'acima' if v > 0 else 'abaixo'} da EMA 21"
    if key == "f_sma":
        pos = "acima" if r.c > r.sma50 else "abaixo"
        return "SMA 50", num(r.sma50), f"preço {pos} da SMA 50" + \
            (", com a média na mesma direção" if abs(v) == 1 else ", sem inclinação que confirme")
    if key == "f_macd":
        return "MACD", num(r.macd_hist), f"histograma {'positivo' if r.macd_hist > 0 else 'negativo'}" + \
            (" e ganhando força" if abs(v) == 1 else ", mas perdendo força")
    if key == "f_rsi_mom":
        return "RSI (força)", f"{r.rsi:.1f}".replace(".", ","), \
            "fora da zona de força" if v == 0 else f"RSI na zona de força de {side}"
    if key == "f_rsi_ext":
        return "RSI (extremo)", f"{r.rsi:.1f}".replace(".", ","), \
            "sem sobrecompra ou sobrevenda" if v == 0 else "sobrevendido" if v > 0 else "sobrecomprado"
    if key == "f_bb":
        return "Bandas de Bollinger", f"{num(r.bb_low)} – {num(r.bb_up)}", \
            "preço dentro das bandas" if v == 0 else f"fechou {'abaixo da banda inferior' if v > 0 else 'acima da banda superior'}"
    if key == "f_sr":
        return "Suporte / Resistência", f"{num(r['sup'])} / {num(r['res'])}", \
            "sem rejeição em nível relevante" if v == 0 else f"rejeição {'no suporte' if v > 0 else 'na resistência'}"
    if key == "f_velas":
        names = pattern_names(r.pat_bits_up) + pattern_names(r.pat_bits_dn)
        return "Padrões de velas", ", ".join(names) or "—", \
            "nenhum padrão com direção clara" if v == 0 else f"padrão favorável à {side}"
    return "Price Action", {1: "topos e fundos ascendentes", -1: "topos e fundos descendentes"}.get(int(v), "sem estrutura"), \
        "estrutura indefinida" if v == 0 else f"estrutura de {'alta' if v > 0 else 'baixa'}"


def _clean(x) -> float | None:
    return float(x) if pd.notna(x) and math.isfinite(x) else None


INDICATOR_KEYS = ["rsi", "macd", "macd_signal", "macd_hist", "ema9", "ema21", "sma50", "bb_up", "bb_mid", "bb_low",
                  "sup", "res", "atr", "atr_pct", "adx", "vol_rank"]


def analyze(df: pd.DataFrame, strategy_id: str, min_score: float) -> dict:
    """Decisão e explicação para a ÚLTIMA vela fechada de `df`."""
    d = decide(df, strategy_id, min_score).iloc[-1]
    r = df.iloc[-1]
    s = STRATEGIES[strategy_id]
    total = sum(s.weights.values())
    direction = direction_name(d.dir)
    lean = "CALL" if d.bias > 0 else "PUT" if d.bias < 0 else "nenhum lado"

    factors = []
    for key, w in s.weights.items():
        label, value, text = _describe(key, r)
        factors.append({"key": key, "label": label, "value": value, "text": text,
                        "vote": round(float(r[key]), 2), "weight": round(w / total * 100, 1),
                        "contribution": round(float(r[key]) * w / total * 100, 1)})
    factors.sort(key=lambda f: -abs(f["contribution"]))

    reg_id, reg_text = regime(r)
    vol_id, vol_text = volatility(r)
    favor = [f for f in factors if f["contribution"] * d.bias > 0]
    against = [f for f in factors if f["contribution"] * d.bias < 0]
    cautions = []
    if direction != NO_ENTRY:
        up = d.dir > 0
        reasons = [f"{f['label']}: {f['text']}" for f in favor]
        summary = f"{direction}: {len(favor)} de {len(factors)} fatores concordam ({d.score:.0f} pontos, mínimo {min_score:.0f})."
        if (reg_id == "baixa" and up) or (reg_id == "alta" and not up):
            cautions.append("A operação vai contra a tendência principal.")
        if vol_id == "alta":
            cautions.append("Volatilidade acima do normal: o resultado fica mais aleatório.")
        dist = (r["res"] - r.c if up else r.c - r["sup"]) / r.atr
        if pd.notna(dist) and dist < 0.5:
            cautions.append(f"{'Resistência' if up else 'Suporte'} muito perto, pode barrar o movimento.")
        cautions += [f"{f['label']} discorda: {f['text']}" for f in against]
    elif d.block:
        reasons = [BLOCKS[int(d.block)]]
        summary = f"Não operar. {BLOCKS[int(d.block)]}"
    else:
        reasons = [f"A pontuação chegou a {d.score:.0f} e o mínimo configurado é {min_score:.0f} (inclinação: {lean})."]
        neutral = [f["label"] for f in factors if f["contribution"] == 0]
        if neutral:
            reasons.append("Sem confirmação de: " + ", ".join(neutral[:4]) + ".")
        reasons += [f"{f['label']} discorda: {f['text']}" for f in against]
        summary = f"Não operar. Confluência insuficiente: {d.score:.0f} de {min_score:.0f} pontos."
    return {
        "strategy": strategy_id, "direction": direction, "score": float(d.score), "bias": round(float(d.bias), 1),
        "min_score": min_score, "summary": summary, "reasons": reasons, "cautions": cautions, "factors": factors,
        "regime": {"id": reg_id, "text": reg_text}, "volatility": {"id": vol_id, "text": vol_text},
        "indicators": {k: _clean(r[k]) for k in INDICATOR_KEYS},
        "patterns": {"up": pattern_names(r.pat_bits_up), "down": pattern_names(r.pat_bits_dn)},
        "price": float(r.c), "candle_time": int(r.t), "score_note": SCORE_NOTE,
    }
