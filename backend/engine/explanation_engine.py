"""STEP 8: Auto-generate a human-readable explanation. Never hardcoded per-destination."""
from ..schemas import Participant, Destination, ExplanationCard
from ..models import SOFT_WEIGHT_KEYS
from .ranking_engine import DestinationMetrics
from .utility_engine import UtilityMatrix
from .regret_engine import RegretMatrix

COMPROMISE_REGRET_THRESHOLD = 10.0


def _active_hard_constraints(p: Participant) -> list[str]:
    hc = p.hardConstraints
    active = [f"max budget ${hc.maxBudget:.0f}", f"max travel time {hc.maxTravelTime}h"]
    if hc.preferredClimate != "any":
        active.append(f"climate = {hc.preferredClimate}")
    if hc.requireVisaFree:
        active.append("visa-free")
    for flag, label in [
        (hc.requireBeach, "beach required"), (hc.requireAdventure, "adventure required"),
        (hc.requireNightlife, "nightlife required"), (hc.requireNature, "nature required"),
        (hc.requireShopping, "shopping required"), (hc.requireLuxury, "luxury required"),
    ]:
        if flag:
            active.append(label)
    return active


def _top_weight_key(p: Participant) -> str:
    weights = p.softWeights.model_dump()
    return max(weights, key=lambda k: weights[k])


def generate_explanation(
    winner: DestinationMetrics,
    participants: list[Participant],
    destinations: list[Destination],
    utility_matrix: UtilityMatrix,
    regret_matrix: RegretMatrix,
    confidence: float,
) -> ExplanationCard:
    j = winner.index

    satisfied: list[str] = []
    for p in participants:
        constraints = _active_hard_constraints(p)
        satisfied.append(f"{p.name}: {', '.join(constraints)}")

    compromises: list[str] = []
    for i, p in enumerate(participants):
        regret = regret_matrix[i][j]
        if regret > COMPROMISE_REGRET_THRESHOLD:
            top_key = _top_weight_key(p)
            compromises.append(
                f"{p.name} gives up {regret:.1f} utility points vs. their ideal choice "
                f"(their top priority is '{top_key}', which {winner.destination.name} only partially satisfies)."
            )

    if not compromises:
        compromises.append("No participant experiences significant regret with this choice.")

    why_chosen = (
        f"{winner.destination.name} minimizes the worst-case regret across all "
        f"{len(participants)} participants (max regret {winner.max_regret:.1f}), rather than "
        f"simply maximizing average happiness (avg utility {winner.avg_utility:.1f}). "
        "This avoids a solution that thrills the majority while badly failing one person."
    )

    return ExplanationCard(
        recommendedDestination=winner.destination.name,
        whyChosen=why_chosen,
        satisfiedConstraints=satisfied,
        compromises=compromises,
        averageSatisfaction=winner.avg_utility,
        maximumRegret=winner.max_regret,
        confidence=confidence,
    )
