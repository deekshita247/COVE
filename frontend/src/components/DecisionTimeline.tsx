import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const STEPS = [
  "Validating Inputs",
  "Applying Constraints",
  "Normalizing Attributes",
  "Computing Utility Matrix",
  "Calculating Regret Matrix",
  "Running Minimax Optimization",
  "Applying Tie Breakers",
  "Selecting Optimal Destination",
  "Building Decision Report",
];

const STEP_DELAY_MS = 780; // 9 steps * 780ms ≈ 7s
const RADIUS = 58;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DecisionTimeline({ onComplete }: { onComplete: () => void }) {
  const [activeStep, setActiveStep] = useState(0);
  const percent = Math.min(100, Math.round((activeStep / STEPS.length) * 100));
  const currentLabel = STEPS[Math.min(activeStep, STEPS.length - 1)];

  useEffect(() => {
    if (activeStep >= STEPS.length) {
      const t = setTimeout(onComplete, 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setActiveStep((s) => s + 1), STEP_DELAY_MS);
    return () => clearTimeout(t);
  }, [activeStep, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-navy flex flex-col items-center justify-center px-6 overflow-y-auto py-12">
      <div className="absolute inset-0 topo-overlay pointer-events-none" />

      <p className="relative font-serif font-bold text-2xl sm:text-3xl text-white tracking-wide">COVE Decision Engine</p>
      <p className="relative text-slate-400 text-sm mt-2 mb-10">Computing consensus. Please wait…</p>

      <div className="relative w-40 h-40 mb-4">
        <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
          <circle cx="64" cy="64" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
          <motion.circle
            cx="64" cy="64" r={RADIUS} fill="none" stroke="#C7A247" strokeWidth="8" strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            animate={{ strokeDashoffset: CIRCUMFERENCE * (1 - percent / 100) }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-serif font-bold text-3xl text-white">{percent}%</span>
        </div>
      </div>
      <p className="relative text-gold text-sm font-medium mb-10">{currentLabel}</p>

      <div className="relative space-y-3 max-w-sm w-full mb-8">
        {STEPS.map((step, i) => {
          const done = i < activeStep;
          const active = i === activeStep;
          return (
            <div key={step}>
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: done || active ? 1 : 0.35, x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3"
              >
                <span
                  className={`w-5 h-5 flex items-center justify-center rounded-full text-xs shrink-0 ${
                    done ? "bg-gold text-navy" : active ? "border-2 border-gold text-gold" : "border border-white/20 text-white/30"
                  }`}
                >
                  {done ? "✓" : ""}
                </span>
                <span className={`text-sm ${done || active ? "text-white" : "text-white/40"}`}>{step}</span>
              </motion.div>
              {active && (
                <div className="h-1 rounded-full bg-white/10 overflow-hidden ml-8 mt-1.5">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: STEP_DELAY_MS / 1000, ease: "linear" }}
                    className="h-full bg-gold"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="relative text-white/30 text-xs tracking-wide">Do not close this window while processing.</p>
    </div>
  );
}
