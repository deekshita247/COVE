from __future__ import annotations
from typing import Optional
from pydantic import BaseModel, Field, field_validator
from .models import WEIGHT_TOTAL


class HardConstraints(BaseModel):
    maxBudget: float
    maxTravelTime: float
    preferredClimate: str = "any"  # "any" or one of CLIMATES
    requireVisaFree: bool = False
    requireBeach: bool = False
    requireAdventure: bool = False
    requireNightlife: bool = False
    requireNature: bool = False
    requireShopping: bool = False
    requireLuxury: bool = False


class SoftWeights(BaseModel):
    budget: float = 0
    food: float = 0
    adventure: float = 0
    nature: float = 0
    nightlife: float = 0
    luxury: float = 0
    shopping: float = 0
    weather: float = 0
    travelConvenience: float = 0
    culture: float = 0

    @field_validator("*")
    @classmethod
    def non_negative(cls, v):
        if v < 0:
            raise ValueError("weights must be non-negative")
        return v

    def total(self) -> float:
        return sum(self.model_dump().values())


class Participant(BaseModel):
    id: str
    name: str
    preferredMonth: str = ""
    hardConstraints: HardConstraints
    softWeights: SoftWeights

    @field_validator("softWeights")
    @classmethod
    def weights_sum_to_100(cls, v: SoftWeights):
        total = v.total()
        if abs(total - WEIGHT_TOTAL) > 0.01:
            raise ValueError(f"softWeights must total {WEIGHT_TOTAL}, got {total}")
        return v


class Destination(BaseModel):
    id: str
    name: str
    cost: float
    travelDuration: float
    climate: str = "temperate"
    visaRequired: bool = False
    foodRating: float = 0
    adventureRating: float = 0
    nightlifeRating: float = 0
    natureRating: float = 0
    luxuryRating: float = 0
    shoppingRating: float = 0
    cultureRating: float = 0
    familyFriendly: bool = False
    beach: bool = False
    mountain: bool = False


class DecisionRequest(BaseModel):
    participants: list[Participant] = Field(min_length=2, max_length=10)
    destinations: list[Destination] = Field(min_length=1)


class EliminationReason(BaseModel):
    destinationId: str
    destinationName: str
    participantId: str
    participantName: str
    constraint: str
    detail: str


class ConflictReport(BaseModel):
    status: str = "conflict"
    message: str
    eliminations: list[EliminationReason]
    suggestion: str


class RankedDestination(BaseModel):
    destinationId: str
    destinationName: str
    rank: int
    maxRegret: float
    avgUtility: float
    utilityVariance: float
    estimatedCost: float
    tieBreakReason: Optional[str] = None


class ExplanationCard(BaseModel):
    recommendedDestination: str
    whyChosen: str
    satisfiedConstraints: list[str]
    compromises: list[str]
    averageSatisfaction: float
    maximumRegret: float
    confidence: float


class DecisionResult(BaseModel):
    status: str = "success"
    winner: RankedDestination
    ranking: list[RankedDestination]
    participantIds: list[str]
    participantNames: list[str]
    destinationIds: list[str]
    destinationNames: list[str]
    utilityMatrix: list[list[float]]  # [participant][destination], only survivors
    regretMatrix: list[list[float]]
    confidence: float
    explanation: ExplanationCard
