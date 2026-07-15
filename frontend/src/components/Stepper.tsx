const STEPS = ["Participants", "Destinations", "Review"];

export default function Stepper({ step }: { step: number }) {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-12">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                i < step ? "bg-gold text-navy" : i === step ? "border-2 border-gold text-gold" : "border border-white/20 text-white/30"
              }`}
            >
              {i < step ? "✓" : i + 1}
            </span>
            <span className={`text-sm hidden sm:inline ${i <= step ? "text-white" : "text-white/40"}`}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <span className={`w-8 sm:w-16 h-px ${i < step ? "bg-gold" : "bg-white/20"}`} />}
        </div>
      ))}
    </div>
  );
}
