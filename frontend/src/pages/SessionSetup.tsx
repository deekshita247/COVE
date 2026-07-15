import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import ParticipantForm, { type FormHandle } from "../components/ParticipantForm";
import DestinationForm from "../components/DestinationForm";
import AppBackground from "../components/AppBackground";
import DecisionTimeline from "../components/DecisionTimeline";
import Stepper from "../components/Stepper";
import ReviewStep from "../components/ReviewStep";
import { useSession } from "../hooks/useSessionStore";
import { runDecisionEngine } from "../api/client";
import { makeParticipant, makeDestination } from "../types";
import { isParticipantValid, isDestinationValid } from "../types/validation";
import type { DecisionResponse } from "../types";

const MIN_PARTICIPANTS = 2;
const MAX_PARTICIPANTS = 10;

let idCounter = 0;
const nextId = (prefix: string) => `${prefix}-${++idCounter}-${Date.now()}`;

export default function SessionSetup() {
  const navigate = useNavigate();
  const { participants, setParticipants, destinations, setDestinations, setResult } = useSession();
  const [step, setStep] = useState(0);
  const [pIndex, setPIndex] = useState(0);
  const [dIndex, setDIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [pendingErrorId, setPendingErrorId] = useState<string | null>(null);

  const participantRef = useRef<FormHandle | null>(null);
  const destinationRef = useRef<FormHandle | null>(null);
  const pendingResult = useRef<Promise<DecisionResponse> | null>(null);

  const allParticipantsValid = participants.every(isParticipantValid);
  const allDestinationsValid = destinations.every(isDestinationValid);
  const canRun =
    participants.length >= MIN_PARTICIPANTS && destinations.length >= 1 && allParticipantsValid && allDestinationsValid;

  const currentParticipant = participants[Math.min(pIndex, participants.length - 1)];
  const currentDestination = destinations[Math.min(dIndex, destinations.length - 1)];

  useEffect(() => {
    if (!pendingErrorId) return;
    if (currentParticipant?.id === pendingErrorId) {
      const t = setTimeout(() => participantRef.current?.showErrors(), 50);
      setPendingErrorId(null);
      return () => clearTimeout(t);
    }
    if (currentDestination?.id === pendingErrorId) {
      const t = setTimeout(() => destinationRef.current?.showErrors(), 50);
      setPendingErrorId(null);
      return () => clearTimeout(t);
    }
  }, [pendingErrorId, currentParticipant, currentDestination]);

  function addParticipant() {
    if (participants.length >= MAX_PARTICIPANTS) return;
    if (!allParticipantsValid) {
      const bad = participants.find((p) => !isParticipantValid(p))!;
      setPIndex(participants.indexOf(bad));
      setPendingErrorId(bad.id);
      return;
    }
    const np = makeParticipant(nextId("p"));
    setParticipants([...participants, np]);
    setPIndex(participants.length);
  }

  function addDestination() {
    if (!allDestinationsValid) {
      const bad = destinations.find((d) => !isDestinationValid(d))!;
      setDIndex(destinations.indexOf(bad));
      setPendingErrorId(bad.id);
      return;
    }
    const nd = makeDestination(nextId("d"));
    setDestinations([...destinations, nd]);
    setDIndex(destinations.length);
  }

  function goNextStep() {
    if (step === 0) {
      if (participants.length < MIN_PARTICIPANTS) return;
      if (!allParticipantsValid) {
        const bad = participants.find((p) => !isParticipantValid(p))!;
        setPIndex(participants.indexOf(bad));
        setPendingErrorId(bad.id);
        return;
      }
    }
    if (step === 1) {
      if (destinations.length < 1) return;
      if (!allDestinationsValid) {
        const bad = destinations.find((d) => !isDestinationValid(d))!;
        setDIndex(destinations.indexOf(bad));
        setPendingErrorId(bad.id);
        return;
      }
    }
    setStep((s) => Math.min(2, s + 1));
  }

  function handleRunClick() {
    setError(null);
    if (!canRun) return;
    pendingResult.current = runDecisionEngine(participants, destinations);
    setShowTimeline(true);
  }

  async function handleTimelineComplete() {
    try {
      const result = await pendingResult.current!;
      setResult(result);
      navigate("/results");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong running the engine.");
      setShowTimeline(false);
    }
  }

  const btn = "bg-gold hover:bg-gold-dark text-navy font-semibold rounded-xl px-6 py-3 transition-all hover:-translate-y-0.5";
  const btnOutline = "border border-white/30 text-white rounded-xl px-6 py-3 transition-all hover:-translate-y-0.5 hover:border-gold";

  return (
    <AppBackground>
      {showTimeline && <DecisionTimeline onComplete={handleTimelineComplete} />}
      <div className="max-w-[1450px] mx-auto px-8 pt-28 pb-16">
        <Stepper step={step} />

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="participants" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-4xl font-serif font-bold text-white">Participants ({participants.length})</h2>
                <button onClick={addParticipant} className={`text-sm ${btn} ${participants.length >= MAX_PARTICIPANTS ? "opacity-50" : ""}`} disabled={participants.length >= MAX_PARTICIPANTS}>
                  + Add Participant
                </button>
              </div>

              <div className="max-w-5xl mx-auto">
              {currentParticipant ? (
                <ParticipantForm
                  ref={participantRef}
                  participant={currentParticipant}
                  index={pIndex}
                  onChange={(np) => setParticipants(participants.map((x) => (x.id === np.id ? np : x)))}
                  onRemove={() => {
                    setParticipants(participants.filter((x) => x.id !== currentParticipant.id));
                    setPIndex((i) => Math.max(0, i - 1));
                  }}
                />
              ) : (
                <p className="text-slate-400 italic">Add at least {MIN_PARTICIPANTS} participants to continue.</p>
              )}

              {participants.length > 0 && (
                <div className="flex justify-between mt-6">
                  <button onClick={() => setPIndex((i) => Math.max(0, i - 1))} disabled={pIndex === 0} className={`${btnOutline} ${pIndex === 0 ? "opacity-30" : ""}`}>
                    ← Previous
                  </button>
                  <span className="text-white/50 text-sm self-center">{pIndex + 1} / {participants.length}</span>
                  <button onClick={() => setPIndex((i) => Math.min(participants.length - 1, i + 1))} disabled={pIndex >= participants.length - 1} className={`${btnOutline} ${pIndex >= participants.length - 1 ? "opacity-30" : ""}`}>
                    Next →
                  </button>
                </div>
              )}
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="destinations" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-4xl font-serif font-bold text-white">Destinations ({destinations.length})</h2>
                <button onClick={addDestination} className={`text-sm ${btn}`}>+ Add Destination</button>
              </div>

              <div className="max-w-5xl mx-auto">
              {currentDestination ? (
                <DestinationForm
                  ref={destinationRef}
                  destination={currentDestination}
                  index={dIndex}
                  onChange={(nd) => setDestinations(destinations.map((x) => (x.id === nd.id ? nd : x)))}
                  onRemove={() => {
                    setDestinations(destinations.filter((x) => x.id !== currentDestination.id));
                    setDIndex((i) => Math.max(0, i - 1));
                  }}
                />
              ) : (
                <p className="text-slate-400 italic">Add at least 1 candidate destination.</p>
              )}

              {destinations.length > 0 && (
                <div className="flex justify-between mt-6">
                  <button onClick={() => setDIndex((i) => Math.max(0, i - 1))} disabled={dIndex === 0} className={`${btnOutline} ${dIndex === 0 ? "opacity-30" : ""}`}>
                    ← Previous
                  </button>
                  <span className="text-white/50 text-sm self-center">{dIndex + 1} / {destinations.length}</span>
                  <button onClick={() => setDIndex((i) => Math.min(destinations.length - 1, i + 1))} disabled={dIndex >= destinations.length - 1} className={`${btnOutline} ${dIndex >= destinations.length - 1 ? "opacity-30" : ""}`}>
                    Next →
                  </button>
                </div>
              )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="review" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.3 }}>
              <h2 className="text-4xl font-serif font-bold text-white mb-6">Review Session</h2>
              <ReviewStep participants={participants} destinations={destinations} />
            </motion.div>
          )}
        </AnimatePresence>

        {error && <p className="text-rose-400 text-sm mt-6">{error}</p>}

        <div className="flex justify-between mt-10 pt-6 border-t border-white/10">
          <button onClick={() => setStep((s) => Math.max(0, s - 1))} className={`${btnOutline} ${step === 0 ? "opacity-30 pointer-events-none" : ""}`}>
            ← Back
          </button>
          {step < 2 ? (
            <button onClick={goNextStep} className={btn}>Continue →</button>
          ) : (
            <button onClick={handleRunClick} className={`${btn} ${!canRun ? "opacity-50" : ""}`}>
              Launch Consensus Engine
            </button>
          )}
        </div>
      </div>
    </AppBackground>
  );
}
