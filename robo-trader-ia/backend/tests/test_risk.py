import pytest
from pydantic import ValidationError

from app.models import Settings
from app.risk import RiskManager

NOW = 1_760_000_000_000


def add(db, pnl=None, asset="A", at=NOW - 600_000, stake=10, n=[0]):
    n[0] += 1
    status = "aberta" if pnl is None else "vitoria" if pnl > 0 else "derrota"
    db.execute("INSERT INTO trades(account,mode,source,data_kind,asset,timeframe,strategy,direction,score,candle_time,opened_at,"
               "expires_at,closed_at,stake,payout,fee,market_price,entry_price,status,pnl) "
               "VALUES('c','simulacao','s','real',?,'1m','x','CALL',60,?,?,?,?,?,.8,0,1,1,?,?)",
               (asset, n[0], at, at + 60_000, None if pnl is None else at + 60_000, stake, status, pnl))


def check(db, s=None, asset="Z", now=NOW, ct=999_999):
    return RiskManager(db).check("c", s or Settings(), now, asset, "1m", ct)


def test_livre_quando_nada_aconteceu(db):
    assert check(db) is None


def test_limite_de_perda_bloqueia_ate_o_dia_seguinte(db):
    for _ in range(5):
        add(db, -10)
    assert "Bloqueado até amanhã" in check(db)
    add(db, 40)  # ganho posterior não desbloqueia
    assert "Bloqueado até amanhã" in check(db)
    assert "Bloqueado" in check(db, Settings(daily_loss_limit=500))  # nem aumentar o limite
    assert check(db, now=NOW + 86_400_000) is None


def test_perda_nunca_ultrapassa_o_limite(db):
    for _ in range(4):
        add(db, -10)
    add(db, -5)
    assert "margem de perda" in check(db)


def test_operacoes_abertas_contam_no_pior_caso(db):
    for _ in range(4):
        add(db, -10)
    add(db, None, "B")
    assert "comprometem" in check(db)


def test_demais_limites(db):
    add(db, None, "A")
    assert "aberta em A" in check(db, asset="A")
    assert "exposição" in check(db, Settings(max_exposure=15))
    assert "limite de 1 operações" in check(db, Settings(max_trades_day=1))
    assert "Intervalo mínimo" in check(db, Settings(min_interval_s=3600))
    assert "Saldo" in check(db, Settings(initial_balance=15))


def test_vela_repetida_e_duplicada(db):
    add(db, 8, "A")
    ct = db.one("SELECT candle_time AS t FROM trades")["t"]
    assert "duplicada" in check(db, asset="A", ct=ct)


def test_nao_afrouxa_em_dia_negativo():
    old = Settings()
    f = RiskManager.refuse_loosening
    assert "valor por operação" in f(old, Settings(stake=20), -10)
    assert f(old, Settings(stake=5), -10) is None
    assert f(old, Settings(stake=20), 0) is None


def test_configuracao_incoerente_e_martingale_nao_existem():
    for bad in ({"stake": 60}, {"stake": 40, "daily_loss_limit": 100}, {"fee": 9}, {"martingale": 2}, {"senha": "x"}, {"stake": -1}):
        with pytest.raises(ValidationError):
            Settings(**bad)
