export const CLIMATES = ["any", "tropical", "temperate", "cold", "desert", "mediterranean"] as const;
export type Climate = (typeof CLIMATES)[number];

export const SOFT_WEIGHT_KEYS = [
  "budget", "food", "adventure", "nature", "nightlife",
  "luxury", "shopping", "weather", "travelConvenience", "culture",
] as const;
export type SoftWeightKey = (typeof SOFT_WEIGHT_KEYS)[number];

export const WEIGHT_LABELS: Record<SoftWeightKey, string> = {
  budget: "Budget", food: "Food", adventure: "Adventure", nature: "Nature",
  nightlife: "Nightlife", luxury: "Luxury", shopping: "Shopping", weather: "Weather",
  travelConvenience: "Travel Convenience", culture: "Culture",
};

export const WEIGHT_TOTAL = 100;

export type SoftWeights = Record<SoftWeightKey, number>;

export interface HardConstraints {
  maxBudget: number;
  maxTravelTime: number;
  preferredClimate: Climate;
  requireVisaFree: boolean;
  requireBeach: boolean;
  requireAdventure: boolean;
  requireNightlife: boolean;
  requireNature: boolean;
  requireShopping: boolean;
  requireLuxury: boolean;
}

export interface Participant {
  id: string;
  name: string;
  preferredMonth: string;
  hardConstraints: HardConstraints;
  softWeights: SoftWeights;
}

export interface Destination {
  id: string;
  name: string;
  cost: number;
  travelDuration: number;
  climate: Climate;
  visaRequired: boolean;
  foodRating: number;
  adventureRating: number;
  nightlifeRating: number;
  natureRating: number;
  luxuryRating: number;
  shoppingRating: number;
  cultureRating: number;
  familyFriendly: boolean;
  beach: boolean;
  mountain: boolean;
}

export interface RankedDestination {
  destinationId: string;
  destinationName: string;
  rank: number;
  maxRegret: number;
  avgUtility: number;
  utilityVariance: number;
  estimatedCost: number;
  tieBreakReason: string | null;
}

export interface ExplanationCard {
  recommendedDestination: string;
  whyChosen: string;
  satisfiedConstraints: string[];
  compromises: string[];
  averageSatisfaction: number;
  maximumRegret: number;
  confidence: number;
}

export interface DecisionResult {
  status: "success";
  winner: RankedDestination;
  ranking: RankedDestination[];
  participantIds: string[];
  participantNames: string[];
  destinationIds: string[];
  destinationNames: string[];
  utilityMatrix: number[][];
  regretMatrix: number[][];
  confidence: number;
  explanation: ExplanationCard;
}

export interface EliminationReason {
  destinationId: string;
  destinationName: string;
  participantId: string;
  participantName: string;
  constraint: string;
  detail: string;
}

export interface ConflictReport {
  status: "conflict";
  message: string;
  eliminations: EliminationReason[];
  suggestion: string;
}

export type DecisionResponse = DecisionResult | ConflictReport;

export function makeDefaultWeights(): SoftWeights {
  return {
    budget: 0, food: 0, adventure: 0, nature: 0, nightlife: 0,
    luxury: 0, shopping: 0, weather: 0, travelConvenience: 0, culture: 0,
  };
}

export function makeParticipant(id: string): Participant {
  return {
    id,
    name: "",
    preferredMonth: "",
    hardConstraints: {
      maxBudget: 2000,
      maxTravelTime: 12,
      preferredClimate: "any",
      requireVisaFree: false,
      requireBeach: false,
      requireAdventure: false,
      requireNightlife: false,
      requireNature: false,
      requireShopping: false,
      requireLuxury: false,
    },
    softWeights: makeDefaultWeights(),
  };
}

export function makeDestination(id: string): Destination {
  return {
    id,
    name: "",
    cost: 1000,
    travelDuration: 8,
    climate: "temperate",
    visaRequired: false,
    foodRating: 5,
    adventureRating: 5,
    nightlifeRating: 5,
    natureRating: 5,
    luxuryRating: 5,
    shoppingRating: 5,
    cultureRating: 5,
    familyFriendly: false,
    beach: false,
    mountain: false,
  };
}
