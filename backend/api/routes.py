from fastapi import APIRouter
from ..schemas import DecisionRequest, ConflictReport, DecisionResult
from ..engine.pipeline import run_decision_engine

router = APIRouter(prefix="/api")


@router.post("/decide", response_model=DecisionResult | ConflictReport)
def decide(req: DecisionRequest):
    return run_decision_engine(req)


@router.get("/health")
def health():
    return {"status": "ok"}
