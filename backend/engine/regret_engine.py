"""STEP 4: Regret = participant's best achievable utility - utility at this destination."""
from .utility_engine import UtilityMatrix

RegretMatrix = list[list[float]]


def compute_regret_matrix(utility_matrix: UtilityMatrix) -> RegretMatrix:
    regret: RegretMatrix = []
    for row in utility_matrix:
        best = max(row) if row else 0.0
        regret.append([round(best - u, 2) for u in row])
    return regret
