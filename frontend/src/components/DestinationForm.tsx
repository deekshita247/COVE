import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { CLIMATES, type Destination } from "../types";
import { destinationErrors } from "../types/validation";
import type { FormHandle } from "./ParticipantForm";
import NumberField from "./NumberField";

interface Props {
  destination: Destination;
  index: number;
  onChange: (d: Destination) => void;
  onRemove: () => void;
}

const RATING_FIELDS: { key: keyof Destination; label: string }[] = [
  { key: "foodRating", label: "Food" },
  { key: "adventureRating", label: "Adventure" },
  { key: "nightlifeRating", label: "Nightlife" },
  { key: "natureRating", label: "Nature" },
  { key: "luxuryRating", label: "Luxury" },
  { key: "shoppingRating", label: "Shopping" },
  { key: "cultureRating", label: "Culture" },
];

const BOOL_FIELDS: { key: keyof Destination; label: string }[] = [
  { key: "visaRequired", label: "Visa required" },
  { key: "familyFriendly", label: "Family friendly" },
  { key: "beach", label: "Beach" },
  { key: "mountain", label: "Mountain" },
];

const DestinationForm = forwardRef<FormHandle, Props>(({ destination, index, onChange, onRemove }, ref) => {
  const errors = destinationErrors(destination);
  const avgRating = RATING_FIELDS.reduce((s, f) => s + Number(destination[f.key]), 0) / RATING_FIELDS.length;
  const [touched, setTouched] = useState({ name: false, cost: false, travelDuration: false });
  const controls = useAnimation();
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const costRef = useRef<HTMLInputElement>(null);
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
      setTouched({ name: true, cost: true, travelDuration: true });
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      const target = errors.name ? nameRef : errors.cost ? costRef : travelRef;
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
        <h3 className="text-lg font-serif font-bold text-navy">Destination {index + 1}</h3>
        <button onClick={onRemove} className="text-sm text-rose-500 hover:text-rose-600">
          Remove
        </button>
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <label className="text-sm text-muted sm:col-span-2">
          Name
          <input
            ref={nameRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("name") ? "border-rose-500" : "border-navy/20"}`}
            value={destination.name}
            onChange={(e) => onChange({ ...destination, name: e.target.value })}
            onBlur={() => touch("name")}
            placeholder="e.g. Bali"
          />
          {show("name") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted">
          Estimated Cost ($)
          <NumberField
            ref={costRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("cost") ? "border-rose-500" : "border-navy/20"}`}
            value={destination.cost}
            onChange={(n) => onChange({ ...destination, cost: n })}
            onBlur={() => touch("cost")}
            placeholder="e.g. 1000"
          />
          {show("cost") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted">
          Travel Duration (hrs)
          <NumberField
            ref={travelRef}
            className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold ${show("travelDuration") ? "border-rose-500" : "border-navy/20"}`}
            value={destination.travelDuration}
            onChange={(n) => onChange({ ...destination, travelDuration: n })}
            onBlur={() => touch("travelDuration")}
            placeholder="e.g. 8"
          />
          {show("travelDuration") && <span className="block mt-1 text-xs text-rose-500">This field is required.</span>}
        </label>
        <label className="text-sm text-muted sm:col-span-2">
          Climate
          <select
            className="mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            value={destination.climate}
            onChange={(e) => onChange({ ...destination, climate: e.target.value as Destination["climate"] })}
          >
            {CLIMATES.filter((c) => c !== "any").map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mb-4">
        <p className="text-sm font-medium text-navy mb-2">Ratings (0–10)</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {RATING_FIELDS.map(({ key, label }) => (
            <label key={key} className="text-xs text-muted">
              {label}
              <NumberField
                min={0}
                max={10}
                className="mt-1 w-full rounded-lg border border-navy/20 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
                value={destination[key] as number}
                onChange={(n) => onChange({ ...destination, [key]: n })}
                placeholder="0-10"
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Average rating: {avgRating.toFixed(1)} / 10</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {BOOL_FIELDS.map(({ key, label }) => (
          <label key={key} className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              checked={Boolean(destination[key])}
              onChange={(e) => onChange({ ...destination, [key]: e.target.checked })}
              className="accent-gold"
            />
            {label}
          </label>
        ))}
      </div>
    </motion.div>
  );
});

DestinationForm.displayName = "DestinationForm";
export default DestinationForm;
