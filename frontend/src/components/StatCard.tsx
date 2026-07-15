import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Props {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
}

export default function StatCard({ label, value, suffix = "", decimals = 0 }: Props) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 700;
    const start = performance.now();
    let frame: number;
    function tick(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(value * progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-2xl shadow-sm border border-navy/10 p-5 text-center transition-shadow hover:shadow-md"
    >
      <p className="text-2xl font-serif font-bold text-navy">
        {display.toFixed(decimals)}
        {suffix}
      </p>
      <p className="text-xs text-muted mt-1 uppercase tracking-wide">{label}</p>
    </motion.div>
  );
}
