import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const FEATURES = [
  { title: "Intelligent Consensus", desc: "Optimization over majority voting." },
  { title: "Explainable Decisions", desc: "Clear reasoning and transparent trade-offs." },
  { title: "Fair Group Outcomes", desc: "Minimizes regret, maximizes satisfaction." },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-screen w-full bg-navy overflow-hidden flex flex-col items-center justify-center text-center px-6 py-24">
      <div className="absolute inset-0 topo-overlay pointer-events-none" />
      <div className="absolute w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full gold-glow pointer-events-none" />

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative font-serif font-bold text-white tracking-wide leading-none"
        style={{ fontSize: "min(18vw, 220px)" }}
      >
        COVE
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="relative text-gold text-lg sm:text-xl tracking-[0.15em] uppercase mt-4"
      >
        Consensus Optimization &amp; Verdict Engine
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="relative w-[120px] h-px bg-gold my-6"
      />

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.5 }}
        className="relative text-slate-300 max-w-xl text-base sm:text-lg mb-10"
      >
        Transform conflicting group preferences into one intelligent, explainable decision.
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.6 }}
        onClick={() => navigate("/setup")}
        className="relative bg-gold hover:bg-gold-dark text-navy font-semibold rounded-xl px-10 py-3.5 shadow-sm transition-all hover:-translate-y-0.5"
      >
        Launch Decision Engine
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.8 }}
        className="relative grid sm:grid-cols-3 gap-8 mt-20 max-w-3xl"
      >
        {FEATURES.map((f) => (
          <div key={f.title}>
            <p className="text-gold text-xs tracking-widest uppercase mb-2">—</p>
            <p className="font-serif font-bold text-white text-base mb-1">{f.title}</p>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 6, 0] }}
        transition={{ opacity: { delay: 1.1, duration: 0.6 }, y: { repeat: Infinity, duration: 2.4, ease: "easeInOut" } }}
        className="relative mt-16 text-slate-500 text-xs tracking-[0.2em] uppercase"
      >
        Scroll to Explore ↓
      </motion.p>
    </section>
  );
}
