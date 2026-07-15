# COVE — Consensus Optimization & Voting Engine

A generic multi-participant decision engine (group vacation planning is just the demo domain).
Same pipeline works for restaurants, laptops, meeting scheduling, feature prioritization, etc. —
only the `Destination`/attribute schema changes, the algorithm is domain-agnostic.

## Run

Backend:
```
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --app-dir ..
```
(from repo root: `uvicorn backend.main:app --reload`, runs on http://localhost:8000)

Frontend:
```
cd frontend
npm install
npm run dev
```
Runs on http://localhost:5173, calls the API at http://localhost:8000/api.

## Algorithm pipeline (backend/engine/)

1. **constraint_engine** — eliminates destinations violating any participant's hard constraints (budget, travel time, climate, visa, must-include flags). Empty result → conflict report + relaxation suggestion.
2. **normalization** — min-max normalizes each numeric attribute across surviving destinations; benefit vs. cost attributes handled distinctly.
3. **utility_engine** — per participant, per destination: `Σ(weight × normalized attribute)`, producing the Utility Matrix.
4. **regret_engine** — `regret = participant's best utility − utility at this destination`, producing the Regret Matrix.
5. **ranking_engine** — primary objective: **minimize the maximum regret** across participants (not average happiness).
6. **tie_breaker** — deterministic cascade: highest avg utility → lowest satisfaction variance → lowest cost → alphabetical.
7. **confidence_engine** — 0–100 score from avg utility, max regret, variance, constraint pass rate, and separation from runner-up.
8. **explanation_engine** — auto-generates why-chosen text, satisfied constraints, and compromises per participant — no hardcoded copy.

Frontend never computes scores; it only collects input and renders whatever the API returns.
