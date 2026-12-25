"""Estratégias: perfis de peso sobre os mesmos fatores, mais filtros de condição de mercado.

`decide` é a ÚNICA função de decisão: ao vivo, reprodução e backtest passam por ela.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
import pandas as pd

from ..models import CALL, NO_ENTRY, PUT


@dataclass(frozen=True)
class Strategy:
    id: str
    name: str
    description: str
    weights: dict[str, float]
    needs_trend: bool = False


STRATEGIES = {s.id: s for s in (
    Strategy("confluencia", "Confluência", "Combina todos os indicadores; exige acordo amplo.",
             {"f_ema": 18, "f_sma": 16, "f_macd": 16, "f_rsi_mom": 12, "f_estrutura": 12,
              "f_velas": 8, "f_sr": 8, "f_rsi_ext": 5, "f_bb": 5}),
    Strategy("tendencia", "Seguir tendência", "EMAs, SMA 50 e estrutura de topos e fundos, só com ADX forte.",
             {"f_ema": 30, "f_sma": 30, "f_estrutura": 25, "f_macd": 15}, needs_trend=True),
    Strategy("momentum", "Momentum", "Aceleração do MACD com RSI na zona de força.",
             {"f_macd": 45, "f_rsi_mom": 35, "f_ema": 20}),
    Strategy("reversao", "Reversão", "RSI extremo fora das Bandas de Bollinger, perto de um nível.",
             {"f_rsi_ext": 35, "f_bb": 30, "f_sr": 20, "f_velas": 15}),
    Strategy("price_action", "Price Action", "Padrões de velas, suporte/resistência e estrutura.",
             {"f_velas": 40, "f_sr": 30, "f_estrutura": 30}),
)}

# código do bloqueio -> explicação (ordem = prioridade)
BLOCKS = {
    1: "Indicadores ainda sem histórico suficiente.",
    2: "Volatilidade muito alta: o movimento atual está entre os 5% mais intensos das últimas 100 velas.",
    3: "Choque de preço: a última vela foi mais de 3 vezes maior que o normal.",
    4: "Volatilidade muito baixa: o preço quase não se move e o ruído domina.",
    5: "Mercado sem tendência definida (ADX abaixo de 20) para uma estratégia de tendência.",
    6: "Sinais contraditórios: há indicadores relevantes apontando para lados opostos.",
}


def decide(df: pd.DataFrame, strategy_id: str, min_score: float) -> pd.DataFrame:
    s = STRATEGIES[strategy_id]
    contrib = np.column_stack([df[k].to_numpy() * w for k, w in s.weights.items()])
    total = sum(s.weights.values())
    up = np.where(contrib > 0, contrib, 0).sum(axis=1) / total * 100
    down = -np.where(contrib < 0, contrib, 0).sum(axis=1) / total * 100
    bias = up - down
    ready = df[["sma50", "adx", "vol_rank", "macd_hist", "bb_up", "range_atr"]].notna().all(axis=1).to_numpy()
    block = np.select(
        [~ready, df["vol_rank"] > 95, df["range_atr"] > 3, df["vol_rank"] <= 5,
         s.needs_trend & (df["adx"] < 20).to_numpy(), np.minimum(up, down) >= 20],
        [1, 2, 3, 4, 5, 6], 0)
    score = np.round(np.abs(bias), 1)
    enter = (block == 0) & (score >= min_score)
    return pd.DataFrame({"up": up, "down": down, "bias": bias, "score": score, "block": block,
                         "dir": np.where(enter, np.sign(bias), 0).astype(int)}, index=df.index)


def direction_name(d: int) -> str:
    return {1: CALL, -1: PUT}.get(int(d), NO_ENTRY)
