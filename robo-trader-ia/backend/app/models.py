"""Tipos centrais compartilhados por todo o motor."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

CALL, PUT, NO_ENTRY = "CALL", "PUT", "SEM ENTRADA"

TIMEFRAMES_MS = {"1m": 60_000, "5m": 300_000, "15m": 900_000, "1h": 3_600_000}
Timeframe = Literal["1m", "5m", "15m", "1h"]
StrategyId = Literal["confluencia", "tendencia", "momentum", "reversao", "price_action"]


@dataclass(frozen=True, slots=True)
class Candle:
    """Vela OHLCV. `t` é o horário de ABERTURA em milissegundos UTC."""
    t: int
    o: float
    h: float
    l: float
    c: float
    v: float = 0.0

    def as_dict(self) -> dict:
        return {"t": self.t, "o": self.o, "h": self.h, "l": self.l, "c": self.c, "v": self.v}


class Settings(BaseModel):
    """Configuração editável pelo painel. Não existe campo de senha nem de Martingale."""
    model_config = {"extra": "forbid"}

    live_source: Literal["binance", "kraken"] = "binance"
    assets: list[str] = Field(default=["BTC/USDT", "ETH/USDT", "SOL/USDT", "EUR/USDT"], min_length=1, max_length=6)
    timeframe: Timeframe = "1m"
    expiry_candles: int = Field(default=5, ge=1, le=60)
    strategy: StrategyId = "confluencia"
    min_score: float = Field(default=60, ge=40, le=95)
    # Condições hipotéticas da operação
    payout: float = Field(default=0.80, gt=0, le=1.0)
    fee: float = Field(default=0.0, ge=0, le=1000)
    slippage_bps: float = Field(default=0.5, ge=0, le=100)
    initial_balance: float = Field(default=1000, gt=0, le=10_000_000)
    # Risco
    stake: float = Field(default=10, gt=0, le=1_000_000)
    daily_loss_limit: float = Field(default=50, gt=0, le=1_000_000)
    max_trades_day: int = Field(default=20, ge=1, le=500)
    max_exposure: float = Field(default=30, gt=0, le=1_000_000)
    min_interval_s: int = Field(default=60, ge=0, le=86_400)
    # Ritmo da reprodução histórica (segundos por vela)
    replay_delay_s: float = Field(default=0.5, ge=0.05, le=10)

    @field_validator("assets")
    @classmethod
    def _unique(cls, v: list[str]) -> list[str]:
        if len(set(v)) != len(v):
            raise ValueError("ativos repetidos")
        return v

    @model_validator(mode="after")
    def _coherent(self):
        if self.stake + self.fee > self.daily_loss_limit:
            raise ValueError("o valor por operação (mais custo) não pode ser maior que o limite de perda diária")
        if self.stake > self.max_exposure:
            raise ValueError("o valor por operação não pode ser maior que o limite de exposição")
        if self.fee >= self.stake * self.payout:
            raise ValueError("o custo por operação anula todo o ganho possível")
        return self


def settle(direction: str, entry: float, exit_: float, stake: float, payout: float, fee: float) -> tuple[str, float]:
    """Liquidação de uma opção de valor fixo. Usada IGUALMENTE no simulador e no backtest."""
    if exit_ == entry:
        return "empate", round(-fee, 2)  # valor devolvido; o custo permanece
    won = exit_ > entry if direction == CALL else exit_ < entry
    return ("vitoria", round(stake * payout - fee, 2)) if won else ("derrota", round(-stake - fee, 2))


def apply_slippage(direction: str, price: float, bps: float) -> float:
    """Desliza a entrada sempre CONTRA a operação."""
    return price * (1 + bps / 10_000) if direction == CALL else price * (1 - bps / 10_000)


def breakeven_rate(stake: float, payout: float, fee: float) -> float:
    """Taxa de acerto mínima para não perder dinheiro com este payout e custo."""
    return (stake + fee) / (stake * (1 + payout))
