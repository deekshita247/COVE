import { WEIGHT_LABELS, type DecisionResult, type EliminationReason, type Participant, type RankedDestination } from "../types";

const CONSTRAINT_SUGGESTIONS: Record<string, string> = {
  maxBudget: "Increase the maximum budget for the affected participants",
  maxTravelTime: "Allow more travel time for the affected participants",
  preferredClimate: "Relax the preferred climate requirement",
  requireVisaFree: "Allow destinations that require a visa",
  requireBeach: "Relax the 'must include beach' requirement",
  requireAdventure: "Relax the 'must include adventure' requirement",
  requireNightlife: "Relax the 'must include nightlife' requirement",
  requireNature: "Relax the 'must include nature' requirement",
  requireShopping: "Relax the 'must include shopping' requirement",
  requireLuxury: "Relax the 'must include luxury' requirement",
};

export function relaxationSuggestions(
  eliminations: EliminationReason[],
  totalDestinations: number
): { suggestions: string[]; estimatedConfidence: number } {
  const counts = new Map<string, Set<string>>();
  for (const e of eliminations) {
    if (!counts.has(e.constraint)) counts.set(e.constraint, new Set());
    counts.get(e.constraint)!.add(e.destinationId);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1].size - a[1].size);
  const suggestions = sorted.slice(0, 4).map(([constraint]) => CONSTRAINT_SUGGESTIONS[constraint] ?? `Relax the '${constraint}' requirement`);

  const topAffected = sorted[0]?.[1].size ?? 0;
  const ratio = totalDestinations > 0 ? topAffected / totalDestinations : 0;
  const estimatedConfidence = Math.round(Math.min(95, 40 + ratio * 60));

  return { suggestions, estimatedConfidence };
}


export function whyChosenReasons(winner: RankedDestination, ranking: RankedDestination[]): string[] {
  const reasons: string[] = ["Lowest maximum regret across all participants", "Satisfied every participant's hard constraints"];
  const lowestVariance = Math.min(...ranking.map((r) => r.utilityVariance));
  if (winner.utilityVariance <= lowestVariance) reasons.push("Highest overall fairness (most even satisfaction across the group)");
  const highestAvg = Math.max(...ranking.map((r) => r.avgUtility));
  if (winner.avgUtility >= highestAvg) reasons.push("Highest average satisfaction among all candidates");
  return reasons;
}

export function whyNotOthers(
  winner: RankedDestination,
  ranking: RankedDestination[]
): { name: string; reasons: string[] }[] {
  return ranking
    .filter((d) => d.destinationId !== winner.destinationId)
    .map((d) => {
      const reasons: string[] = [];
      if (d.maxRegret > winner.maxRegret) reasons.push("Produced higher regret for at least one participant");
      if (d.avgUtility < winner.avgUtility) reasons.push("Lower average satisfaction");
      if (d.utilityVariance > winner.utilityVariance) reasons.push("More disagreement among participants");
      if (d.tieBreakReason) reasons.push(d.tieBreakReason);
      if (reasons.length === 0) reasons.push("Ranked lower under the minimax-regret objective");
      return { name: d.destinationName, reasons };
    });
}

export function biggestCompromise(result: DecisionResult, participants: Participant[]): string {
  const colIndex = result.destinationIds.indexOf(result.winner.destinationId);
  if (colIndex === -1) return "No compromise data available for this destination.";

  let maxRegret = -1;
  let worstIdx = -1;
  result.regretMatrix.forEach((row, i) => {
    if (row[colIndex] > maxRegret) {
      maxRegret = row[colIndex];
      worstIdx = i;
    }
  });

  if (worstIdx === -1 || maxRegret <= 0.5) {
    return "No participant had to make a significant compromise — this destination was close to ideal for everyone.";
  }

  const participantId = result.participantIds[worstIdx];
  const participantName = result.participantNames[worstIdx];
  const participant = participants.find((p) => p.id === participantId);

  let topWeightLabel = "their top preference";
  if (participant) {
    const topKey = Object.entries(participant.softWeights).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (topKey) topWeightLabel = WEIGHT_LABELS[topKey as keyof typeof WEIGHT_LABELS].toLowerCase();
  }

  return `${participantName} sacrificed ${topWeightLabel} (giving up ${maxRegret.toFixed(1)} utility points) so the group could maximize overall fairness.`;
}
