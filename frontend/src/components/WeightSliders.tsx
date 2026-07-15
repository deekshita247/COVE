import { SOFT_WEIGHT_KEYS, WEIGHT_LABELS, WEIGHT_TOTAL, type SoftWeights } from "../types";

const STEP = 5;

interface Props {
  weights: SoftWeights;
  onChange: (weights: SoftWeights) => void;
}

export default function WeightSliders({ weights, onChange }: Props) {
  const total = SOFT_WEIGHT_KEYS.reduce((sum, k) => sum + weights[k], 0);
  const isValid = total === WEIGHT_TOTAL;

  function update(key: (typeof SOFT_WEIGHT_KEYS)[number], value: number) {
    onChange({ ...weights, [key]: value });
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
        {SOFT_WEIGHT_KEYS.map((key) => (
          <div key={key}>
            <div className="flex justify-between text-sm text-muted mb-1">
              <span>{WEIGHT_LABELS[key]}</span>
              <span className="font-semibold text-navy">{weights[key]}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={STEP}
              value={weights[key]}
              onChange={(e) => update(key, Number(e.target.value))}
              className="w-full accent-gold"
            />
          </div>
        ))}
      </div>
      <p className={`mt-3 text-sm font-medium ${isValid ? "text-emerald-600" : "text-rose-600"}`}>
        Total: {total} / {WEIGHT_TOTAL} {isValid ? "✓" : "— must equal 100 to continue"}
      </p>
    </div>
  );
}
