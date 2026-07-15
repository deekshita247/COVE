"""STEP 7: Confidence score (0-100) for the winning destination."""
from .ranking_engine import DestinationMetrics

WEIGHTS = {
    "utility": 0.30,
    "regret": 0.25,
    "variance": 0.15,
    "constraints": 0.10,
    "separation": 0.20,
}


def _clip(v: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, v))


def compute_confidence(
    winner: DestinationMetrics,
    runner_up: DestinationMetrics | None,
    survivor_count: int,
    total_count: int,
) -> float:
    utility_component = _clip(winner.avg_utility)
    regret_component = _clip(100 - winner.max_regret)
    variance_component = _clip(100 - winner.variance)
    constraint_component = _clip((survivor_count / total_count) * 100 if total_count else 100)

    if runner_up is None:
        separation_component = 100.0
    else:
        gap = runner_up.max_regret - winner.max_regret
        separation_component = _clip(gap * 10 + 50)  # scale gap into a 0-100 band centered at 50

    score = (
        WEIGHTS["utility"] * utility_component
        + WEIGHTS["regret"] * regret_component
        + WEIGHTS["variance"] * variance_component
        + WEIGHTS["constraints"] * constraint_component
        + WEIGHTS["separation"] * separation_component
    )
    return round(_clip(score), 1)
