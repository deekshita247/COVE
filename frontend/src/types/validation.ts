import { SOFT_WEIGHT_KEYS, WEIGHT_TOTAL, type Participant, type Destination } from "./index";

export const HARD_CONSTRAINT_FLAGS: (keyof Participant["hardConstraints"])[] = [
  "requireVisaFree", "requireBeach", "requireAdventure",
  "requireNightlife", "requireNature", "requireShopping", "requireLuxury",
];

export const hasAnyHardConstraint = (p: Participant): boolean =>
  HARD_CONSTRAINT_FLAGS.some((k) => Boolean(p.hardConstraints[k]));

export const weightsTotal = (p: Participant): number =>
  SOFT_WEIGHT_KEYS.reduce((s, k) => s + p.softWeights[k], 0);

export interface ParticipantErrors {
  name: boolean;
  preferredMonth: boolean;
  maxBudget: boolean;
  maxTravelTime: boolean;
  weights: boolean;
}

// Zero hard constraints is informational only, never a blocking error.
export function participantErrors(p: Participant): ParticipantErrors {
  return {
    name: !p.name.trim(),
    preferredMonth: !p.preferredMonth.trim(),
    maxBudget: !(p.hardConstraints.maxBudget > 0),
    maxTravelTime: !(p.hardConstraints.maxTravelTime > 0),
    weights: weightsTotal(p) !== WEIGHT_TOTAL,
  };
}

export const isParticipantValid = (p: Participant): boolean =>
  Object.values(participantErrors(p)).every((e) => !e);

export interface DestinationErrors {
  name: boolean;
  cost: boolean;
  travelDuration: boolean;
}

export function destinationErrors(d: Destination): DestinationErrors {
  return {
    name: !d.name.trim(),
    cost: !(d.cost > 0),
    travelDuration: !(d.travelDuration > 0),
  };
}

export const isDestinationValid = (d: Destination): boolean =>
  Object.values(destinationErrors(d)).every((e) => !e);
