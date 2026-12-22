"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Crown,
  MessageCircle,
  Ruler,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ShaderActionButton } from "./ShaderActionButton";

export function HeroSection() {
  const { settings, setActiveCategory, setBestSellersOnly } = useStore();

  const openCustomWhatsApp = () => {
    const clean = settings.whatsappNumber.replace(/\D/g, "");
    window.open(
      `https://wa.me/${clean}?text=${encodeURIComponent(
        "Jai Shri Krishna! Hi Shaurya, I want a custom Thakurji Poshak from Braj Poshak 🪷"
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#0C0709] text-[#E8DCC6] pt-6 pb-12 sm:pt-14 sm:pb-20"
    >
      {/* Dynamic Atmospheric Nebula (Warm Default Aarti Glow) + Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 futuristic-grid opacity-40 [mask-image:radial-gradient(ellipse_78%_70%_at_50%_35%,#000_25%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(243,199,138,0.20),rgba(114,47,55,0.34)_52%,transparent_75%)] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-[360px] h-[360px] rounded-full bg-[#B7A89A]/14 blur-[110px]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center space-y-4 sm:space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-gold-rim font-royal text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E8DCC6]"
          >
            <span className="w-2 h-2 rounded-full bg-[#F3C78A] animate-pulse shadow-[0_0_8px_#F3C78A]" />
            <span>
              Sacred Seva Atelier •{" "}
              <span className="text-[#F3C78A]">Braj Poshak</span> by Shaurya
              Bhatia
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="space-y-3 sm:space-y-4"
          >
            <h1 className="font-display font-bold text-[clamp(2.85rem,12vw,6.2rem)] leading-[0.95] tracking-tight drop-shadow-[0_10px_36px_rgba(0,0,0,0.65)]">
              <span className="text-[#FFF8EC]">Braj </span>
              <span className="italic font-bold text-two-shade-gold animate-gold-shimmer pr-2">
                Poshak
              </span>
            </h1>

            <div className="flex items-center justify-center gap-3">
              <span className="h-[1px] w-7 sm:w-14 bg-gradient-to-r from-transparent to-[#F3C78A]/70" />
              <p className="font-serif italic font-semibold text-xl sm:text-3xl tracking-wide">
                <span className="text-[#FAF3E7]">Divine Luxury </span>
                <span className="text-[#F3C78A]">Attire for Thakurji</span>
              </p>
              <span className="h-[1px] w-7 sm:w-14 bg-gradient-to-r from-[#F3C78A]/70 to-transparent" />
            </div>

            <p className="text-[13px] sm:text-[16px] text-[#B7A89A] max-w-xl mx-auto leading-relaxed font-sans">
              Heirloom Katan silk, luminous LED aarti poshaks, and feather-soft
              mulmul woven with devotion for{" "}
              <span className="text-[#E8DCC6] font-medium">
                Laddu Gopal &amp; Yugal Sarkar
              </span>
              .
            </p>
          </motion.div>

          {/* Dual Signature WebGL ShaderActionButton CTAs */}
          <div className="pt-1 grid grid-cols-2 sm:inline-flex items-center justify-center gap-2.5 sm:gap-3.5 w-full sm:w-auto">
            <ShaderActionButton
              variant="cream"
              useWebGL
              onClick={() => {
                setBestSellersOnly(false);
                setActiveCategory("all");
                document
                  .getElementById("catalog")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full sm:w-auto h-11 sm:h-12 px-3 sm:px-7 text-[11px] sm:text-sm font-extrabold whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-cute-heartbeat shrink-0" />
              <span>Collections</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </ShaderActionButton>

            <ShaderActionButton
              variant="dark"
              useWebGL
              onClick={openCustomWhatsApp}
              className="w-full sm:w-auto h-11 sm:h-12 px-3 sm:px-7 text-[11px] sm:text-sm font-semibold whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3C78A] shrink-0" />
              <span>WhatsApp Order</span>
            </ShaderActionButton>
          </div>

          {/* Subtle Front-Page Creator Signature */}
          <div className="pt-1 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#160C10]/85 border border-[#F3C78A]/28 text-[11px] font-sans text-[#B7A89A] shadow-sm">
              <Sparkles className="w-3 h-3 text-[#F3C78A] shrink-0" />
              <span>
                Designed &amp; created by{" "}
                <span className="font-script text-[#F3C78A] text-[19px] leading-none ml-0.5">
                  Shaurya Bhatia
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Luxury 2-Shade Champagne-Rimmed Promise Strip */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            {
              icon: Crown,
              lead: "Pure Handcrafted ",
              accent: "Zari & Silk",
              sub: "Temple-grade fabrics woven in small studio batches",
            },
            {
              icon: Ruler,
              lead: "1–6 No. & ",
              accent: "Yugal Tailoring",
              sub: "Exact custom sizing confirmed directly on WhatsApp",
            },
            {
              icon: Truck,
              lead: "Crush-Safe ",
              accent: "Pan-India Seva",
              sub: "Complimentary delivery in Muzaffarnagar & Noida",
            },
          ].map((feat) => (
            <motion.div
              key={feat.accent}
              whileHover={{ y: -3 }}
              className="rounded-2xl glass-gold-rim px-4 py-4 flex items-center gap-3.5 transition-all"
            >
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F3C78A]/22 to-[#722F37]/65 border border-[#F3C78A]/40 flex items-center justify-center text-[#F3C78A] shrink-0 shadow-[0_6px_18px_rgba(243,199,138,0.16)]">
                <feat.icon className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <p className="font-serif text-[15px] sm:text-base font-bold leading-snug truncate">
                  <span className="text-[#FFF8EC]">{feat.lead}</span>
                  <span className="italic text-[#F3C78A]">{feat.accent}</span>
                </p>
                <p className="font-sans text-[11px] text-[#B7A89A] truncate mt-0.5">
                  {feat.sub}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
