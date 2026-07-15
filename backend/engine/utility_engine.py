"""STEP 3: Weighted utility = sum(weight * normalized attribute), scaled 0-100."""
from ..schemas import Participant, Destination
from ..models import SOFT_WEIGHT_KEYS, WEIGHT_TOTAL
from .normalization import NormalizedTable, weather_match_score

UtilityMatrix = list[list[float]]  # [participant_index][destination_index]


def compute_utility_matrix(
    participants: list[Participant],
    destinations: list[Destination],
    normalized: NormalizedTable,
) -> UtilityMatrix:
    matrix: UtilityMatrix = []

    for p in participants:
        row: list[float] = []
        weights = p.softWeights.model_dump()
        for d in destinations:
            score = 0.0
            for key in SOFT_WEIGHT_KEYS:
                w = weights.get(key, 0.0) / WEIGHT_TOTAL
                if w == 0:
                    continue
                if key == "weather":
                    attr_score = weather_match_score(p.hardConstraints.preferredClimate, d.climate)
                else:
                    attr_score = normalized[key][d.id]
                score += w * attr_score
            row.append(round(score * 100, 2))
        matrix.append(row)

    return matrix
