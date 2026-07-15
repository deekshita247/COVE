"""Orchestrates the full consensus decision pipeline (STEP 1-8)."""
from ..schemas import DecisionRequest, ConflictReport, DecisionResult, RankedDestination
from .constraint_engine import apply_constraints, suggest_relaxation
from .normalization import normalize_destinations
from .utility_engine import compute_utility_matrix
from .regret_engine import compute_regret_matrix
from .ranking_engine import compute_metrics, primary_sort
from .tie_breaker import break_ties
from .confidence_engine import compute_confidence
from .explanation_engine import generate_explanation


def run_decision_engine(req: DecisionRequest) -> DecisionResult | ConflictReport:
    participants = req.participants
    all_destinations = req.destinations

    # STEP 1: Constraint satisfaction
    survivors, eliminations = apply_constraints(participants, all_destinations)
    if not survivors:
        return ConflictReport(
            message="Every destination violates at least one hard constraint.",
            eliminations=eliminations,
            suggestion=suggest_relaxation(eliminations),
        )

    # STEP 2: Normalize
    normalized = normalize_destinations(survivors)

    # STEP 3: Weighted utility matrix
    utility_matrix = compute_utility_matrix(participants, survivors, normalized)

    # STEP 4: Regret matrix
    regret_matrix = compute_regret_matrix(utility_matrix)

    # STEP 5: Optimization (minimize max regret)
    metrics = compute_metrics(survivors, utility_matrix, regret_matrix)
    sorted_metrics = primary_sort(metrics)

    # STEP 6: Deterministic tie breaking
    final_order = break_ties(sorted_metrics)

    ranking: list[RankedDestination] = []
    for rank, (m, tie_reason) in enumerate(final_order, start=1):
        ranking.append(
            RankedDestination(
                destinationId=m.destination.id,
                destinationName=m.destination.name,
                rank=rank,
                maxRegret=m.max_regret,
                avgUtility=m.avg_utility,
                utilityVariance=m.variance,
                estimatedCost=m.destination.cost,
                tieBreakReason=tie_reason,
            )
        )

    winner_metrics = final_order[0][0]
    runner_up_metrics = final_order[1][0] if len(final_order) > 1 else None

    # STEP 7: Confidence
    confidence = compute_confidence(
        winner_metrics, runner_up_metrics, len(survivors), len(all_destinations)
    )

    # STEP 8: Explanation
    explanation = generate_explanation(
        winner_metrics, participants, survivors, utility_matrix, regret_matrix, confidence
    )

    return DecisionResult(
        winner=ranking[0],
        ranking=ranking[:5],
        participantIds=[p.id for p in participants],
        participantNames=[p.name for p in participants],
        destinationIds=[d.id for d in survivors],
        destinationNames=[d.name for d in survivors],
        utilityMatrix=utility_matrix,
        regretMatrix=regret_matrix,
        confidence=confidence,
        explanation=explanation,
    )
