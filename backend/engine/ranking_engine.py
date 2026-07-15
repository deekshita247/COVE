"""STEP 5: Optimization - primary objective is MINIMIZE MAXIMUM REGRET (not average happiness)."""
import statistics
from ..schemas import Destination
from .utility_engine import UtilityMatrix
from .regret_engine import RegretMatrix


class DestinationMetrics:
    def __init__(self, index: int, destination: Destination, max_regret: float,
                 avg_utility: float, variance: float):
        self.index = index
        self.destination = destination
        self.max_regret = max_regret
        self.avg_utility = avg_utility
        self.variance = variance


def compute_metrics(
    destinations: list[Destination], utility_matrix: UtilityMatrix, regret_matrix: RegretMatrix
) -> list[DestinationMetrics]:
    metrics: list[DestinationMetrics] = []
    n_destinations = len(destinations)

    for j in range(n_destinations):
        utils_j = [row[j] for row in utility_matrix]
        regrets_j = [row[j] for row in regret_matrix]
        avg_utility = round(sum(utils_j) / len(utils_j), 2) if utils_j else 0.0
        variance = round(statistics.pvariance(utils_j), 2) if len(utils_j) > 1 else 0.0
        max_regret = round(max(regrets_j), 2) if regrets_j else 0.0
        metrics.append(DestinationMetrics(j, destinations[j], max_regret, avg_utility, variance))

    return metrics


def primary_sort(metrics: list[DestinationMetrics]) -> list[DestinationMetrics]:
    """Sort ascending by max_regret only. Ties are resolved by tie_breaker separately."""
    return sorted(metrics, key=lambda m: m.max_regret)
