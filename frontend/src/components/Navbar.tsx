import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === "/";
  const [scrolled, setScrolled] = useState(!isLanding);

  useEffect(() => {
    if (!isLanding) {
      setScrolled(true);
      return;
    }
    setScrolled(false);
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [isLanding]);

  function handleLogoClick() {
    if (isLanding) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
    }
  }

  return (
    <motion.nav
      initial={false}
      animate={{ opacity: scrolled ? 1 : 0, y: scrolled ? 0 : -8 }}
      transition={{ duration: 0.4 }}
      className="fixed top-0 left-0 right-0 z-50 h-[70px] bg-navy/95 backdrop-blur border-b border-white/10 flex items-center"
      style={{ pointerEvents: scrolled ? "auto" : "none" }}
    >
      <div className="max-w-[1450px] w-full mx-auto px-8">
        <button
          onClick={handleLogoClick}
          className="font-serif font-bold text-2xl sm:text-3xl text-white tracking-wide transition-[filter] duration-300 hover:[filter:drop-shadow(0_0_8px_rgba(199,162,71,0.8))] hover:text-gold-light"
        >
          COVE
        </button>
      </div>
    </motion.nav>
  );
}
