import numpy as np
import pytest

from app.analysis.indicators import compute
from app.analysis.ml import labels, train
from app.models import Candle
from app.sources.replay import synthetic_candles

TF = 60_000


def test_rotulos_usam_abertura_seguinte_e_fechamento_da_expiracao():
    c = [Candle(i * TF, 10 + i, 20 + i, 5, 10.5 + i) for i in range(6)]
    c[3] = Candle(3 * TF, 13, 20, 1, 2)
    df = compute(synthetic_candles("X", "1m", 100)).iloc[:6].copy()
    for f in "tohlc":
        df[f] = [getattr(k, f) for k in c]
    y = labels(df, 2, TF)
    assert y[1] == 0  # entra em 12 (abertura de 2), sai em 2 (fechamento de 3)
    assert y[0] == 1 and np.isnan(y[4:]).all()


def test_ruido_puro_nao_e_aprovado():
    m = train(compute(synthetic_candles("BTC", "1m", 6000)), 3, TF, 1 / 1.8)
    assert not m.approved
    assert m.prob_up(compute(synthetic_candles("BTC", "1m", 300))) is None  # sem validação, sem probabilidade


def test_padrao_real_e_detectado():
    rng, p, r, out = np.random.default_rng(1), 100.0, 0.0, []
    for i in range(5000):
        r = 0.9 * r + rng.normal(0, 0.02)  # retornos fortemente persistentes
        o, p = p, p + r
        out.append(Candle(i * TF, o, max(o, p) + .01, min(o, p) - .01, p))
    m = train(compute(out), 1, TF, 1 / 1.8)
    assert m.approved
    assert 0 <= m.prob_up(compute(out[-300:])) <= 1


def test_exige_historico():
    with pytest.raises(ValueError, match="velas"):
        train(compute(synthetic_candles("X", "1m", 500)), 3, TF, .55)
