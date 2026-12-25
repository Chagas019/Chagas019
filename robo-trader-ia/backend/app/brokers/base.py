"""Contrato de corretora. Um adaptador real só pode existir com API oficial e autorizada."""
from __future__ import annotations

from abc import ABC, abstractmethod


class IntegrationUnavailable(RuntimeError):
    """Não há integração oficial; nenhuma chamada foi feita à corretora."""


class BrokerAdapter(ABC):
    id: str
    name: str
    is_real_money: bool
    officially_authorized: bool = False
    limitation: str = ""

    @abstractmethod
    def balance(self) -> float: ...

    @abstractmethod
    def place_order(self, order: dict) -> int: ...


def real_mode_gates(adapter: BrokerAdapter, backtest_approved: bool, confirmation: str) -> list[dict]:
    """As três travas da conta real. Todas precisam estar satisfeitas."""
    return [
        {"id": "integracao", "label": "Integração oficialmente autorizada pela corretora",
         "ok": bool(adapter.is_real_money and adapter.officially_authorized), "detail": adapter.limitation},
        {"id": "testes", "label": "Estratégia aprovada em backtest com significância estatística",
         "ok": backtest_approved, "detail": "" if backtest_approved else "Nenhum backtest histórico foi aprovado."},
        {"id": "confirmacao", "label": "Confirmação manual explícita do usuário",
         "ok": confirmation == "OPERAR COM DINHEIRO REAL", "detail": "Só é solicitada quando as outras travas forem satisfeitas."},
    ]
