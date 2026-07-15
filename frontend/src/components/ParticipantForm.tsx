import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { CLIMATES, WEIGHT_TOTAL, type Participant } from "../types";
import { participantErrors, hasAnyHardConstraint, weightsTotal } from "../types/validation";
import WeightSliders from "./WeightSliders";
import NumberField from "./NumberField";

export interface FormHandle {
  showErrors: () => void;
}

interface Props {
  participant: Participant;
  index: number;
  onChange: (p: Participant) => void;
  onRemove: () => void;
}

const CHECKBOX_FIELDS: { key: keyof Participant["hardConstraints"]; label: string }[] = [
  { key: "requireVisaFree", label: "Visa-free only" },
  { key: "requireBeach", label: "Must include beaches" },
  { key: "requireAdventure", label: "Must include adventure" },
  { key: "requireNightlife", label: "Must include nightlife" },
  { key: "requireNature", label: "Must include nature" },
  { key: "requireShopping", label: "Must include shopping" },
  { key: "requireLuxury", label: "Must include luxury" },
];

const ParticipantForm = forwardRef<FormHandle, Props>(({ participant, index, onChange, onRemove }, ref) => {
  const errors = participantErrors(participant);
  const weightTotal = weightsTotal(participant);
  const [touched, setTouched] = useState({ name: false, preferredMonth: false, maxBudget: false, maxTravelTime: false });
  const controls = useAnimation();
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const budgetRef = useRef<HTMLInputElement>(null);
  const travelRef = useRef<HTMLInputElement>(null);

  function touch(field: keyof typeof touched) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  useEffect(() => {
    controls.start({ opacity: 1, y: 0, transition: { duration: 0.3 } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    showErrors() {
      setTouched({ name: true, preferredMonth: true, maxBudget: true, maxTravelTime: true });
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      const target = errors.name ? nameRef : errors.preferredMonth ? monthRef : errors.maxBudget ? budgetRef : travelRef;
      setTimeout(() => target.current?.focus(), 350);
      controls.start({ x: [0, -8, 8, -6, 6, 0], transition: { duration: 0.4 } });
    },
  }));

  const show = (field: keyof typeof touched) => touched[field] && errors[field];

  return (
    <motion.div
      ref={rootRef}
      initial={{ opacity: 0, y: 8 }}
      animate={controls}
      whileHover={{ y: -2 }}
      className="bg-white rounded-[20px] shadow-sm border border-navy/10 p-8 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-serif font-bold text-navy">Participant {index + 1}</h3>
        <button onClick={onRemove} className="text-sm text-rose-500 hover:text-rose-600">
          Remove
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <label className="text-sm text-muted">
          Name
          <input
            ref={nameRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("name") ? "border-rose-500" : "border-navy/20"}`}
            value={participant.name}
            onChange={(e) => onChange({ ...participant, name: e.target.value })}
            onBlur={() => touch("name")}
            placeholder="e.g. Alice"
          />
          {show("name") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted">
          Preferred Month
          <input
            ref={monthRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("preferredMonth") ? "border-rose-500" : "border-navy/20"}`}
            value={participant.preferredMonth}
            onChange={(e) => onChange({ ...participant, preferredMonth: e.target.value })}
            onBlur={() => touch("preferredMonth")}
            placeholder="e.g. June"
          />
          {show("preferredMonth") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted">
          Max Budget ($)
          <NumberField
            ref={budgetRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("maxBudget") ? "border-rose-500" : "border-navy/20"}`}
            value={participant.hardConstraints.maxBudget}
            onChange={(n) => onChange({ ...participant, hardConstraints: { ...participant.hardConstraints, maxBudget: n } })}
            onBlur={() => touch("maxBudget")}
            placeholder="e.g. 2000"
          />
          {show("maxBudget") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted">
          Max Travel Time (hrs)
          <NumberField
            ref={travelRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("maxTravelTime") ? "border-rose-500" : "border-navy/20"}`}
            value={participant.hardConstraints.maxTravelTime}
            onChange={(n) => onChange({ ...participant, hardConstraints: { ...participant.hardConstraints, maxTravelTime: n } })}
            onBlur={() => touch("maxTravelTime")}
            placeholder="e.g. 12"
          />
          {show("maxTravelTime") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted sm:col-span-2">
          Preferred Climate
          <select
            className="mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            value={participant.hardConstraints.preferredClimate}
            onChange={(e) => onChange({ ...participant, hardConstraints: { ...participant.hardConstraints, preferredClimate: e.target.value as Participant["hardConstraints"]["preferredClimate"] } })}
          >
            {CLIMATES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-4">
        <p className="text-sm font-medium text-navy mb-2">Hard Constraints</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CHECKBOX_FIELDS.map(({ key, label }) => (
            <label key={key} className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={Boolean(participant.hardConstraints[key])}
                onChange={(e) => onChange({ ...participant, hardConstraints: { ...participant.hardConstraints, [key]: e.target.checked } })}
                className="accent-gold"
              />
              {label}
            </label>
          ))}
        </div>
        {!hasAnyHardConstraint(participant) && (
          <p className="mt-2 text-xs text-gold-dark bg-gold/10 rounded-lg px-3 py-2">
            No hard constraints selected. The engine will optimize using only soft preferences.
          </p>
        )}
      </div>

      <div>
        <p className="text-sm font-medium text-navy mb-2">
          Soft Preferences — distribute exactly {WEIGHT_TOTAL} points
        </p>
        <WeightSliders weights={participant.softWeights} onChange={(softWeights) => onChange({ ...participant, softWeights })} />
      </div>
      {weightTotal !== WEIGHT_TOTAL && (
        <p className="mt-2 text-xs text-rose-500">Fix weight total before running the engine.</p>
      )}
    </motion.div>
  );
});

ParticipantForm.displayName = "ParticipantForm";
export default ParticipantForm;
