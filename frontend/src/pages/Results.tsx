import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useSession } from "../hooks/useSessionStore";
import ResultsView from "../components/ResultsView";
import AppBackground from "../components/AppBackground";
import { relaxationSuggestions } from "../utils/explain";

export default function Results() {
  const { result, participants, destinations, setParticipants, setDestinations, setResult } = useSession();
  const navigate = useNavigate();

  function startNewSession() {
    setParticipants([]);
    setDestinations([]);
    setResult(null);
    navigate("/setup");
  }

  if (!result) {
    return (
      <AppBackground>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">
          <p className="text-slate-400">No results yet. Start a session first.</p>
          <button onClick={() => navigate("/setup")} className="text-gold-light font-medium underline">
            Go to Session Setup
          </button>
        </div>
      </AppBackground>
    );
  }

  if (result.status === "conflict") {
    const { suggestions, estimatedConfidence } = relaxationSuggestions(result.eliminations, destinations.length);
    return (
      <AppBackground>
        <div className="max-w-3xl mx-auto px-6 pt-28 pb-16">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[20px] shadow-lg border border-navy/10 p-10 text-center">
            <h1 className="text-3xl font-serif font-bold text-navy mb-2">Consensus Could Not Be Reached</h1>
            <p className="text-muted mb-10 max-w-xl mx-auto">{result.message}</p>

            {suggestions.length > 0 && (
              <>
                <p className="text-sm font-semibold text-navy mb-4 text-left">Suggested Adjustments</p>
                <div className="grid sm:grid-cols-2 gap-4 mb-8 text-left">
                  {suggestions.map((s, i) => (
                    <div key={i} className="bg-cream rounded-xl border border-navy/10 p-4 text-sm text-navy">
                      {s}
                    </div>
                  ))}
                </div>
                <div className="bg-gold/10 rounded-xl p-5 mb-10 inline-block">
                  <p className="text-xs uppercase tracking-wide text-gold-dark mb-1">Estimated Consensus After Relaxation</p>
                  <p className="text-3xl font-serif font-bold text-navy">{estimatedConfidence}%</p>
                </div>
              </>
            )}

            <details className="text-left mb-8">
              <summary className="text-sm font-medium text-navy cursor-pointer">View elimination details</summary>
              <ul className="text-sm text-muted space-y-1 mt-3 max-h-64 overflow-y-auto">
                {result.eliminations.map((e, i) => (
                  <li key={i}><span className="font-medium">{e.destinationName}</span> failed for {e.participantName}: {e.detail}</li>
                ))}
              </ul>
            </details>

            <button
              onClick={() => navigate("/setup")}
              className="bg-gold hover:bg-gold-dark text-navy rounded-xl px-10 py-4 font-semibold text-lg transition-all hover:-translate-y-0.5"
            >
              Adjust Session
            </button>
          </motion.div>
        </div>
      </AppBackground>
    );
  }

  return (
    <AppBackground>
      <div className="max-w-[1450px] mx-auto px-8 pt-28 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-serif font-bold text-white">Decision Report</h1>
          <div className="flex gap-3">
            <button onClick={() => navigate("/setup")} className="text-sm border border-white/30 text-white rounded-xl px-4 py-2 transition-all hover:border-gold">
              Edit Session
            </button>
            <button onClick={startNewSession} className="text-sm bg-gold hover:bg-gold-dark text-navy font-semibold rounded-xl px-4 py-2 transition-all hover:-translate-y-0.5">
              New Session
            </button>
          </div>
        </div>
        <div className="max-w-5xl mx-auto">
          <ResultsView result={result} participants={participants} totalDestinationsEvaluated={destinations.length} />
        </div>
      </div>
    </AppBackground>
  );
}
