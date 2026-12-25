import json

import numpy as np
import pandas as pd
import pytest

from app.analysis.explainer import analyze
from app.analysis.indicators import compute
from app.analysis.strategies import STRATEGIES, decide
from app.analysis.validation import verdict, wilson
from app.models import CALL, NO_ENTRY, PUT, Candle
from app.sources.replay import synthetic_candles


def trend(sign, n=260):
    rng, p, out = np.random.default_rng(3), 100.0, []
    for i in range(n):
        o = p
        p += sign * 0.05 + rng.normal(0, 0.06)
        out.append(Candle(i * 60_000, o, max(o, p) + .03, min(o, p) - .03, p, 1))
    return out


@pytest.mark.parametrize("cut", [260, 401, 777, 1200])
def test_nenhum_indicador_usa_o_futuro(candles, cut):
    full, part = compute(candles).iloc[:cut], compute(candles[:cut])
    pd.testing.assert_frame_equal(full, part, check_exact=False, rtol=1e-9, atol=1e-9)


def test_alterar_o_futuro_nao_muda_decisao(candles):
    shocked = candles[:800] + [Candle(k.t, k.o * 3, k.h * 3, k.l * 3, k.c * 3, k.v) for k in candles[800:]]
    for sid in STRATEGIES:
        a, b = (decide(compute(x), sid, 50).iloc[:800] for x in (candles, shocked))
        pd.testing.assert_frame_equal(a, b)


def test_janela_ao_vivo_decide_igual_ao_historico_completo(candles):
    full = decide(compute(candles), "confluencia", 55)
    for i in range(400, 1500, 37):
        assert decide(compute(candles[i - 299:i + 1]), "confluencia", 55)["dir"].iloc[-1] == full["dir"].iloc[i]


def test_rsi_e_medias_conferem_com_calculo_manual(candles):
    df = compute(candles)
    c = df["c"]
    assert df["sma50"].iloc[-1] == pytest.approx(c.iloc[-50:].mean())
    d = c.diff().iloc[1:]
    gain, loss = d.clip(lower=0), -d.clip(upper=0)
    g, l = gain.iloc[:14].mean(), loss.iloc[:14].mean()
    for x, y in zip(gain.iloc[14:], loss.iloc[14:]):
        g, l = (g * 13 + x) / 14, (l * 13 + y) / 14
    assert df["rsi"].iloc[-1] == pytest.approx(100 - 100 / (1 + g / l))
    assert df["bb_up"].iloc[-1] == pytest.approx(c.iloc[-20:].mean() + 2 * c.iloc[-20:].std(ddof=0))


def test_tendencias_geram_a_direcao_correta():
    up = decide(compute(trend(1)), "tendencia", 60)["dir"]
    down = decide(compute(trend(-1)), "tendencia", 60)["dir"]
    assert (up == 1).any() and not (up == -1).any()
    assert (down == -1).any() and not (down == 1).any()


def test_explicacao_completa_e_serializavel(candles):
    df = compute(candles)
    seen = set()
    for i in range(250, 1500, 5):
        a = analyze(df.iloc[:i], "confluencia", 55)
        seen.add(a["direction"])
        json.dumps(a, allow_nan=False)
        assert a["reasons"] and a["summary"] and 0 <= a["score"] <= 100
        assert sum(f["contribution"] for f in a["factors"]) == pytest.approx(a["bias"], abs=0.6)
        if a["direction"] == NO_ENTRY:
            assert a["summary"].startswith("Não operar")
    assert seen == {CALL, PUT, NO_ENTRY}


def test_bloqueios_impedem_entrada(candles):
    d = decide(compute(candles), "confluencia", 40)
    assert (d.loc[d["block"] > 0, "dir"] == 0).all()
    assert {2, 4, 6} <= set(d["block"])


def test_contradicao_bloqueia():
    df = compute(synthetic_candles("X", "1m", 300))
    df[["f_ema", "f_sma", "f_macd"]] = 1.0
    df[["f_rsi_mom", "f_estrutura", "f_velas", "f_sr"]] = -1.0
    df[["vol_rank", "range_atr"]] = [50.0, 1.0]
    assert decide(df, "confluencia", 40).iloc[-1]["block"] == 6


def test_validacao_estatistica():
    lo, hi = wilson(50, 100)
    assert lo == pytest.approx(0.4038, abs=1e-3) and hi == pytest.approx(0.5962, abs=1e-3)
    assert verdict(20, 5, .55)["status"] == "insuficiente"
    assert verdict(700, 300, .55)["status"] == "aprovado"
    assert verdict(400, 600, .55)["status"] == "reprovado"
    assert verdict(560, 440, .55)["status"] == "sem_vantagem"
    # Testar muitas estratégias torna o critério mais rígido
    assert verdict(590, 410, .55, 1)["status"] == "aprovado"
    assert verdict(590, 410, .55, 20)["status"] == "sem_vantagem"
