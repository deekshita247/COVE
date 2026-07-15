import { createContext, useContext, useState } from "react";
import type { Participant, Destination, DecisionResponse } from "../types";

interface SessionStore {
  participants: Participant[];
  destinations: Destination[];
  result: DecisionResponse | null;
  setParticipants: (p: Participant[]) => void;
  setDestinations: (d: Destination[]) => void;
  setResult: (r: DecisionResponse | null) => void;
}

export const SessionContext = createContext<SessionStore | null>(null);

export function useSession(): SessionStore {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

export function useSessionState(): SessionStore {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [result, setResult] = useState<DecisionResponse | null>(null);
  return { participants, destinations, result, setParticipants, setDestinations, setResult };
}
