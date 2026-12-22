"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";

export function Preloader() {
  const { settings } = useStore();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      setVisible(false);
      return;
    }

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const start = performance.now();
    const duration = 1350;
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic for silky counter feel
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);

    const hideTimer = setTimeout(() => {
      setVisible(false);
      document.documentElement.style.overflow = prevOverflow;
    }, 1500);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hideTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  const dismissNow = () => {
    setVisible(false);
    document.documentElement.style.overflow = "";
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="braj-preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          onClick={dismissNow}
          aria-label="Loading Braj Poshak Atelier"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#090507] text-[#E8DCC6] px-6 select-none overflow-hidden cursor-pointer"
        >
          {/* Ambient Deep Burgundy + Cream Radial Light */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.7, opacity: 0.2 }}
            animate={{ scale: 1.15, opacity: 0.85 }}
            transition={{ duration: 1.3, ease: "easeOut" }}
            className="pointer-events-none absolute w-[420px] h-[420px] sm:w-[580px] sm:h-[580px] rounded-full bg-[radial-gradient(circle,rgba(114,47,55,0.48)_0%,rgba(183,168,154,0.12)_48%,transparent_72%)] blur-2xl"
          />

          {/* Orbiting Constellation Medallion Crest */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.68, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center mb-7"
            >
              {/* Outer Spinning Dashed Golden Halo */}
              <div className="absolute -inset-3 rounded-full border border-dashed border-[#B7A89A]/45 animate-spin-slow" />
              {/* Conic Refractive Halo */}
              <div className="absolute inset-0 rounded-full refractive-ring opacity-90 animate-spin-reverse-slow" />

              {/* Orbiting Star Pearl */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-3 pointer-events-none"
              >
                <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#FAF3E7] shadow-[0_0_14px_#E8DCC6]" />
              </motion.div>

              {/* Center Emblem */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-[#722F37] via-[#FAF3E7] to-[#B7A89A] shadow-[0_0_48px_rgba(232,220,198,0.28)]">
                <img
                  src={settings.brandImages?.logo || "/images/logo.jpg"}
                  alt="Braj Poshak"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </motion.div>

            {/* Masked 2-Shade Brand Wordmark Reveal */}
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "105%", letterSpacing: "0.22em", opacity: 0 }}
                animate={{ y: 0, letterSpacing: "0.06em", opacity: 1 }}
                transition={{
                  duration: 0.65,
                  delay: 0.14,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-display font-bold text-4xl sm:text-6xl tracking-tight"
              >
                <span className="text-[#FFF8EC]">Braj </span>
                <span className="italic text-two-shade-gold animate-gold-shimmer">
                  Poshak
                </span>
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-2.5 space-y-1"
            >
              <p className="font-script text-2xl sm:text-3xl text-[#F3C78A] drop-shadow-[0_4px_12px_rgba(243,199,138,0.3)]">
                Divine Luxury Attire for Thakurji
              </p>
              <p className="font-royal text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#B7A89A] flex items-center justify-center gap-1.5">
                <Sparkles className="w-3 h-3 text-[#F3C78A]" />
                <span>By Shaurya Bhatia • Vrindavan Atelier</span>
              </p>
            </motion.div>

            {/* Center-Expanding Silk Progress Line & Counter */}
            <div className="mt-8 w-52 sm:w-64 space-y-2">
              <div className="h-[2px] w-full rounded-full bg-[#B7A89A]/20 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full origin-center bg-gradient-to-r from-[#722F37] via-[#FAF3E7] to-[#722F37] shadow-[0_0_12px_#E8DCC6]"
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#B7A89A]">
                <span>Crafting Seva</span>
                <span className="tabular-nums text-[#FAF3E7]">{progress}%</span>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Decorative Arch Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 font-mono text-[9px] uppercase tracking-[0.24em] text-[#B7A89A]/60"
          >
            Tap anywhere to enter
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
