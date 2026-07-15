import { useState } from "react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { DecisionResult, Participant } from "../types";
import { whyChosenReasons, whyNotOthers, biggestCompromise } from "../utils/explain";
import StatCard from "./StatCard";

function Matrix({
  title, matrix, rowLabels, colLabels, higherIsBetter,
}: {
  title: string; matrix: number[][]; rowLabels: string[]; colLabels: string[]; higherIsBetter: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-navy/10 p-6 overflow-x-auto">
      <h3 className="text-lg font-serif font-bold text-navy mb-4">{title}</h3>
      <table className="min-w-full text-sm">
        <thead>
          <tr>
            <th className="text-left py-2 pr-4 text-muted font-medium">Participant</th>
            {colLabels.map((c) => <th key={c} className="text-left py-2 px-3 text-muted font-medium">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rowLabels.map((r, i) => {
            const best = higherIsBetter ? Math.max(...matrix[i]) : Math.min(...matrix[i]);
            return (
              <tr key={r} className="border-t border-navy/5">
                <td className="py-2 pr-4 font-medium text-navy">{r}</td>
                {matrix[i].map((v, j) => (
                  <td key={j} className={`py-2 px-3 rounded ${v === best ? "bg-gold/10 text-navy font-semibold" : "text-muted"}`}>{v.toFixed(1)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.5 }} className="bg-white rounded-2xl shadow-sm border border-navy/10 p-6">
      <h3 className="text-lg font-serif font-bold text-navy mb-4">{title}</h3>
      {children}
    </motion.div>
  );
}

function downloadReport(result: DecisionResult) {
  const lines = [
    `COVE Decision Report`,
    `Recommended Destination: ${result.winner.destinationName}`,
    `Consensus Confidence: ${result.explanation.confidence.toFixed(0)}%`,
    `Average Satisfaction: ${result.winner.avgUtility.toFixed(1)}`,
    `Maximum Regret: ${result.winner.maxRegret.toFixed(1)}`,
    ``,
    `Why This Was Chosen:`,
    ...whyChosenReasons(result.winner, result.ranking).map((r) => `- ${r}`),
    ``,
    `Full Ranking:`,
    ...result.ranking.map((r) => `${r.rank}. ${r.destinationName} — avg ${r.avgUtility.toFixed(1)}, max regret ${r.maxRegret.toFixed(1)}`),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cove-decision-report.txt";
  a.click();
  URL.revokeObjectURL(url);
}

interface Props {
  result: DecisionResult;
  participants: Participant[];
  totalDestinationsEvaluated: number;
}

export default function ResultsView({ result, participants, totalDestinationsEvaluated }: Props) {
  const { winner, ranking, explanation, utilityMatrix, regretMatrix, participantNames, destinationNames } = result;
  const maxAvgUtility = Math.max(...ranking.map((r) => r.avgUtility), 1);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      {/* Hero recommendation card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="bg-white rounded-2xl shadow-lg border-2 border-gold p-8 sm:p-10">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <p className="uppercase tracking-[0.15em] text-gold-dark text-xs font-semibold mb-2">Recommended</p>
            <h2 className="text-4xl sm:text-5xl font-serif font-bold text-navy">{winner.destinationName}</h2>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted uppercase tracking-wide">Consensus Confidence</p>
            <p className="text-4xl font-serif font-bold text-gold-dark">{explanation.confidence.toFixed(0)}%</p>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-xs text-muted uppercase tracking-wide mb-1">
            <span>Average Satisfaction</span><span>{winner.avgUtility.toFixed(1)} / 100</span>
          </div>
          <div className="h-2.5 bg-navy/10 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, winner.avgUtility)}%` }} transition={{ duration: 0.8 }} className="h-full bg-gold rounded-full" />
          </div>
        </div>

        <div className="flex flex-wrap gap-8">
          <div><span className="text-muted text-xs uppercase tracking-wide">Max Regret</span><p className="text-xl font-serif font-bold text-navy">{winner.maxRegret.toFixed(1)}</p></div>
        </div>
      </motion.div>

      {/* Decision Statistics — 4 cards matching mockup */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Average Satisfaction" value={winner.avgUtility} decimals={0} suffix="%" />
        <StatCard label="Maximum Regret" value={winner.maxRegret} decimals={0} suffix="%" />
        <StatCard label="Fairness Score" value={Math.max(0, 100 - winner.utilityVariance)} decimals={0} suffix="%" />
        <StatCard label="Destinations Evaluated" value={totalDestinationsEvaluated} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Why This Was Chosen">
          <ul className="text-sm text-muted space-y-1.5">
            {whyChosenReasons(winner, ranking).map((r, i) => <li key={i}>✓ {r}</li>)}
          </ul>
        </Section>

        <Section title="Why Not the Others">
          {whyNotOthers(winner, ranking).length === 0 ? (
            <p className="text-sm text-muted">
              Every other candidate was eliminated during constraint filtering — {winner.destinationName} was the
              only destination that satisfied everyone's hard requirements.
            </p>
          ) : (
            <div className="divide-y divide-navy/10">
              {whyNotOthers(winner, ranking).map((d) => (
                <div key={d.name} className="py-1.5">
                  <button onClick={() => setExpanded(expanded === d.name ? null : d.name)} className="w-full flex items-center justify-between text-left py-1.5">
                    <span className="font-medium text-navy text-sm">{d.name}</span>
                    <span className="text-muted text-sm">{expanded === d.name ? "−" : "+"}</span>
                  </button>
                  {expanded === d.name && (
                    <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="text-sm text-muted space-y-0.5 pb-2 overflow-hidden">
                      {d.reasons.map((r, i) => <li key={i}>· {r}</li>)}
                    </motion.ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Biggest Compromise">
          <p className="text-muted text-sm">{biggestCompromise(result, participants)}</p>
        </Section>

        <Section title="Full Ranking">
          <div className="space-y-3">
            {ranking.map((r) => (
              <div key={r.destinationId}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium text-navy">{r.rank}. {r.destinationName}</span>
                  <span className="text-muted text-xs">{r.avgUtility.toFixed(0)}%</span>
                </div>
                <div className="h-2 bg-navy/10 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} whileInView={{ width: `${(r.avgUtility / maxAvgUtility) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.6 }} className={`h-full rounded-full ${r.destinationId === winner.destinationId ? "bg-gold" : "bg-navy/30"}`} />
                </div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Matrix title="Utility Matrix (higher = happier)" matrix={utilityMatrix} rowLabels={participantNames} colLabels={destinationNames} higherIsBetter />
      <Matrix title="Regret Matrix (lower = better)" matrix={regretMatrix} rowLabels={participantNames} colLabels={destinationNames} higherIsBetter={false} />

      <div className="flex justify-center">
        <button onClick={() => downloadReport(result)} className="bg-gold hover:bg-gold-dark text-navy font-semibold rounded-xl px-8 py-3 transition-all hover:-translate-y-0.5">
          Download Decision Report
        </button>
      </div>
    </div>
  );
}
