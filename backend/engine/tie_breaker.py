"""STEP 6: Deterministic tie breaking cascade.

Order: highest avg utility -> lowest satisfaction variance -> lowest cost -> alphabetical.
"""
from .ranking_engine import DestinationMetrics

REGRET_EPSILON = 0.01


def _group_ties(sorted_metrics: list[DestinationMetrics]) -> list[list[DestinationMetrics]]:
    groups: list[list[DestinationMetrics]] = []
    for m in sorted_metrics:
        if groups and abs(groups[-1][0].max_regret - m.max_regret) <= REGRET_EPSILON:
            groups[-1].append(m)
        else:
            groups.append([m])
    return groups


def _cascade_key(m: DestinationMetrics):
    return (
        -m.avg_utility,             # highest avg utility first
        m.variance,                 # lowest variance first
        m.destination.cost,         # lowest cost first
        m.destination.name.lower(), # alphabetical
    )


def _tie_reason(group: list[DestinationMetrics]) -> str | None:
    if len(group) < 2:
        return None
    avg_utils = {round(m.avg_utility, 2) for m in group}
    if len(avg_utils) > 1:
        return "Tied on maximum regret; won on higher average utility."
    variances = {round(m.variance, 2) for m in group}
    if len(variances) > 1:
        return "Tied on regret and average utility; won on lower satisfaction variance."
    costs = {round(m.destination.cost, 2) for m in group}
    if len(costs) > 1:
        return "Tied on regret, utility, and variance; won on lower estimated cost."
    return "Tied on all metrics; resolved alphabetically for determinism."


def break_ties(sorted_metrics: list[DestinationMetrics]) -> list[tuple[DestinationMetrics, str | None]]:
    """Return final ordering with an optional human-readable tie-break reason per item."""
    result: list[tuple[DestinationMetrics, str | None]] = []
    for group in _group_ties(sorted_metrics):
        ordered = sorted(group, key=_cascade_key)
        reason = _tie_reason(ordered)
        for i, m in enumerate(ordered):
            result.append((m, reason if i > 0 else None))
    return result
