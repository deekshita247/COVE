"""STEP 2: Normalize destination attributes to a common 0-1 scale."""
from ..schemas import Destination
from ..models import ATTRIBUTE_MAP

# attribute key -> {destinationId: normalized value in [0,1], higher is always better after this step}
NormalizedTable = dict[str, dict[str, float]]


def normalize_destinations(destinations: list[Destination]) -> NormalizedTable:
    table: NormalizedTable = {}

    for attr, (field, direction) in ATTRIBUTE_MAP.items():
        raw = {d.id: getattr(d, field) for d in destinations}
        values = list(raw.values())
        lo, hi = min(values), max(values)
        span = hi - lo

        normalized: dict[str, float] = {}
        for did, val in raw.items():
            if span == 0:
                score = 1.0  # all destinations equal on this attribute -> no discrimination penalty
            else:
                score = (val - lo) / span
            if direction == "cost":
                score = 1.0 - score
            normalized[did] = score
        table[attr] = normalized

    return table


def weather_match_score(participant_climate: str, destination_climate: str) -> float:
    """Score for the 'weather' soft attribute based on climate alignment."""
    if participant_climate == "any" or not participant_climate:
        return 0.5
    return 1.0 if participant_climate == destination_climate else 0.0
