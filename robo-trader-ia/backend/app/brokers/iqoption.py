"""Ponto de encaixe da IQ Option — deliberadamente SEM implementação.

Não foi encontrada API oficial, documentada e autorizada para clientes consultarem
dados ou enviarem ordens. As bibliotecas da comunidade reproduzem o WebSocket interno
da plataforma e pedem e-mail e senha: isso é engenharia reversa e está fora do projeto.
Detalhes: docs/INTEGRACAO_IQOPTION.md
"""
from .base import BrokerAdapter, IntegrationUnavailable

LIMITATION = ("Não foi encontrada API oficial e documentada da IQ Option para enviar ordens ou ler saldo. "
              "Este sistema não se conecta à corretora e não pede sua senha.")


class IQOptionAdapter(BrokerAdapter):
    id = "iqoption"
    name = "IQ Option"
    is_real_money = True
    officially_authorized = False
    limitation = LIMITATION

    def balance(self) -> float:
        raise IntegrationUnavailable(LIMITATION)

    def place_order(self, order: dict) -> int:
        raise IntegrationUnavailable(LIMITATION)
