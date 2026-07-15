import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { SOFT_WEIGHT_KEYS, WEIGHT_LABELS, type Participant, type Destination } from "../types";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="bg-white rounded-2xl shadow-sm border border-navy/10 p-6 transition-shadow hover:shadow-md">
      <h3 className="text-lg font-serif font-bold text-navy mb-3">{title}</h3>
      {children}
    </motion.div>
  );
}

export default function ReviewStep({ participants, destinations }: { participants: Participant[]; destinations: Destination[] }) {
  const avgWeights = SOFT_WEIGHT_KEYS.map((k) => ({
    key: k,
    avg: participants.length ? participants.reduce((s, p) => s + p.softWeights[k], 0) / participants.length : 0,
  })).sort((a, b) => b.avg - a.avg);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Card title={`Participants (${participants.length})`}>
        <ul className="text-sm text-muted space-y-2">
          {participants.map((p) => (
            <li key={p.id} className="flex justify-between">
              <span className="font-medium text-navy">{p.name || "Unnamed"}</span>
              <span>${p.hardConstraints.maxBudget} · {p.hardConstraints.maxTravelTime}h</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={`Destinations (${destinations.length})`}>
        <ul className="text-sm text-muted space-y-2">
          {destinations.map((d) => (
            <li key={d.id} className="flex justify-between">
              <span className="font-medium text-navy">{d.name || "Unnamed"}</span>
              <span>${d.cost} · {d.travelDuration}h</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Group Preference Distribution">
        <div className="space-y-2">
          {avgWeights.map(({ key, avg }) => (
            <div key={key}>
              <div className="flex justify-between text-xs text-muted mb-0.5">
                <span>{WEIGHT_LABELS[key]}</span>
                <span>{avg.toFixed(0)}</span>
              </div>
              <div className="h-1.5 bg-navy/10 rounded-full overflow-hidden">
                <div className="h-full bg-gold rounded-full" style={{ width: `${avg}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Session Statistics">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div><p className="text-2xl font-serif font-bold text-navy">{participants.length}</p><p className="text-xs text-muted uppercase">Participants</p></div>
          <div><p className="text-2xl font-serif font-bold text-navy">{destinations.length}</p><p className="text-xs text-muted uppercase">Destinations</p></div>
          <div><p className="text-2xl font-serif font-bold text-navy">${Math.round(participants.reduce((s, p) => s + p.hardConstraints.maxBudget, 0) / (participants.length || 1))}</p><p className="text-xs text-muted uppercase">Avg Budget</p></div>
          <div><p className="text-2xl font-serif font-bold text-navy">{Math.round(participants.reduce((s, p) => s + p.hardConstraints.maxTravelTime, 0) / (participants.length || 1))}h</p><p className="text-xs text-muted uppercase">Avg Travel Time</p></div>
        </div>
      </Card>
    </div>
  );
}
