"""STEP 1: Constraint Satisfaction - eliminate destinations violating any hard constraint."""
from ..schemas import Participant, Destination, EliminationReason
from ..models import INCLUDE_THRESHOLD


def _violations(p: Participant, d: Destination) -> list[tuple[str, str]]:
    """Return list of (constraint, detail) violations of participant p by destination d."""
    hc = p.hardConstraints
    v: list[tuple[str, str]] = []

    if d.cost > hc.maxBudget:
        v.append(("maxBudget", f"cost {d.cost} exceeds budget {hc.maxBudget}"))
    if d.travelDuration > hc.maxTravelTime:
        v.append(("maxTravelTime", f"travel time {d.travelDuration} exceeds limit {hc.maxTravelTime}"))
    if hc.preferredClimate != "any" and d.climate != hc.preferredClimate:
        v.append(("preferredClimate", f"climate '{d.climate}' != required '{hc.preferredClimate}'"))
    if hc.requireVisaFree and d.visaRequired:
        v.append(("requireVisaFree", "destination requires a visa"))
    if hc.requireBeach and not d.beach:
        v.append(("requireBeach", "destination has no beach"))
    if hc.requireAdventure and d.adventureRating < INCLUDE_THRESHOLD:
        v.append(("requireAdventure", f"adventureRating {d.adventureRating} below threshold {INCLUDE_THRESHOLD}"))
    if hc.requireNightlife and d.nightlifeRating < INCLUDE_THRESHOLD:
        v.append(("requireNightlife", f"nightlifeRating {d.nightlifeRating} below threshold {INCLUDE_THRESHOLD}"))
    if hc.requireNature and d.natureRating < INCLUDE_THRESHOLD:
        v.append(("requireNature", f"natureRating {d.natureRating} below threshold {INCLUDE_THRESHOLD}"))
    if hc.requireShopping and d.shoppingRating < INCLUDE_THRESHOLD:
        v.append(("requireShopping", f"shoppingRating {d.shoppingRating} below threshold {INCLUDE_THRESHOLD}"))
    if hc.requireLuxury and d.luxuryRating < INCLUDE_THRESHOLD:
        v.append(("requireLuxury", f"luxuryRating {d.luxuryRating} below threshold {INCLUDE_THRESHOLD}"))
    return v


def apply_constraints(
    participants: list[Participant], destinations: list[Destination]
) -> tuple[list[Destination], list[EliminationReason]]:
    """Return (surviving destinations, all elimination reasons for every destination/participant pair)."""
    survivors: list[Destination] = []
    reasons: list[EliminationReason] = []

    for d in destinations:
        d_violations: list[EliminationReason] = []
        for p in participants:
            for constraint, detail in _violations(p, d):
                d_violations.append(
                    EliminationReason(
                        destinationId=d.id, destinationName=d.name,
                        participantId=p.id, participantName=p.name,
                        constraint=constraint, detail=detail,
                    )
                )
        if d_violations:
            reasons.extend(d_violations)
        else:
            survivors.append(d)

    return survivors, reasons


def suggest_relaxation(reasons: list[EliminationReason]) -> str:
    """Suggest which single constraint, if relaxed, would unblock the most destinations."""
    if not reasons:
        return "No eliminations recorded."
    counts: dict[str, set[str]] = {}
    for r in reasons:
        counts.setdefault(r.constraint, set()).add(r.destinationId)
    worst = max(counts.items(), key=lambda kv: len(kv[1]))
    constraint, dest_ids = worst
    return (
        f"Relaxing '{constraint}' would re-admit {len(dest_ids)} destination(s). "
        "Consider raising this limit or making it a soft preference instead."
    )
