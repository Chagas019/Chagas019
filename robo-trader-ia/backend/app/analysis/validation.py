"""Validação estatística: quando um resultado pode ou não ser levado a sério."""
from __future__ import annotations

import math

from scipy.stats import binomtest

MIN_TRADES = 100
ALPHA = 0.05


def wilson(wins: int, n: int, z: float = 1.959964) -> tuple[float, float] | None:
    if n == 0:
        return None
    p = wins / n
    den = 1 + z * z / n
    mid = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return max(0.0, mid - half), min(1.0, mid + half)


def verdict(wins: int, losses: int, breakeven: float, comparisons: int = 1) -> dict:
    """Testa se a taxa de acerto supera o ponto de equilíbrio (Bonferroni para comparações múltiplas)."""
    n = wins + losses
    ci = wilson(wins, n)
    p = float(binomtest(wins, n, breakeven, alternative="greater").pvalue) if n else 1.0
    p_adj = min(1.0, p * max(1, comparisons))
    if n < MIN_TRADES:
        status, text = "insuficiente", f"Amostra insuficiente: {n} operações decididas, mínimo {MIN_TRADES}."
    elif p_adj < ALPHA:
        status, text = "aprovado", "A taxa de acerto superou o ponto de equilíbrio com significância nesta amostra. " \
                                   "Isso não garante resultados futuros."
    elif ci[1] < breakeven:
        status, text = "reprovado", "Perde dinheiro: a taxa de acerto fica abaixo do ponto de equilíbrio."
    else:
        status, text = "sem_vantagem", "Sem vantagem comprovada: o resultado é compatível com acaso."
    return {"status": status, "text": text, "n": n, "win_rate": wins / n if n else None,
            "ci95": list(ci) if ci else None, "breakeven": breakeven, "p_value": p, "p_adjusted": p_adj,
            "comparisons": comparisons}
