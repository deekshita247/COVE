import type { Participant, Destination, DecisionResponse } from "../types";

const BASE_URL = "http://localhost:8000/api";

export async function runDecisionEngine(
  participants: Participant[],
  destinations: Destination[]
): Promise<DecisionResponse> {
  const res = await fetch(`${BASE_URL}/decide`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ participants, destinations }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Engine request failed: ${detail}`);
  }
  return res.json();
}
