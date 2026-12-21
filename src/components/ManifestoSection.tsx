"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";

const LINES = [
  "Every thread is a quiet prayer.",
  "Every stitch, a sacred offering.",
  "Handwoven in silk, zari & bhakti,",
  "to adorn our beloved Thakurji.",
];

function DeityArchFrame({
  src,
  alt,
  title,
  reverseSpin = false,
}: {
  src: string;
  alt: string;
  title: string;
  reverseSpin?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="relative flex items-center justify-center">
        {/* Layer 1: Breathing Divine Golden Aura Glow Behind Photo */}
        <div
          aria-hidden="true"
          className="animate-halo-breathe pointer-events-none absolute -inset-6 sm:-inset-8 rounded-full bg-[radial-gradient(circle,rgba(243,199,138,0.72)_0%,rgba(217,119,54,0.34)_38%,rgba(114,47,55,0.20)_60%,transparent_76%)] blur-xl"
        />

        {/* Layer 2: Rotating Sacred Prabhamandal Sunburst Rays Behind Photo */}
        <div
          aria-hidden="true"
          style={{
            background:
              "repeating-conic-gradient(from 0deg, rgba(243,199,138,0.44) 0deg 8deg, transparent 8deg 24deg)",
            WebkitMaskImage:
              "radial-gradient(circle, rgba(0,0,0,0.95) 35%, transparent 74%)",
            maskImage:
              "radial-gradient(circle, rgba(0,0,0,0.95) 35%, transparent 74%)",
          }}
          className={`pointer-events-none absolute -inset-7 sm:-inset-9 rounded-full ${
            reverseSpin ? "animate-spin-reverse-slow" : "animate-spin-slow"
          }`}
        />

        {/* Layer 3: Outer Filigree Chakra Halo Ring + Twinkling Star Pearls Behind Photo */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-4 sm:-inset-5 rounded-full border border-dashed border-[#722F37]/40 ${
            reverseSpin ? "animate-spin-slow" : "animate-spin-reverse-slow"
          }`}
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: "0.1s" }}
          className="animate-twinkle pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFF8EC] shadow-[0_0_12px_3px_rgba(243,199,138,0.95)]"
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: "0.9s" }}
          className="animate-twinkle pointer-events-none absolute top-1/3 -left-3.5 w-2 h-2 rounded-full bg-[#F3C78A] shadow-[0_0_10px_2px_rgba(243,199,138,0.85)]"
        />
        <span
          aria-hidden="true"
          style={{ animationDelay: "1.5s" }}
          className="animate-twinkle pointer-events-none absolute top-1/3 -right-3.5 w-2 h-2 rounded-full bg-[#F3C78A] shadow-[0_0_10px_2px_rgba(243,199,138,0.85)]"
        />

        {/* Layer 4 (Front): Completely Static, Upright & Crisp Temple Jharokha Deity Frame */}
        <div className="relative z-10 w-36 h-44 sm:w-44 sm:h-52 lg:w-52 lg:h-64 rounded-t-[140px] rounded-b-[28px] p-1.5 bg-gradient-to-b from-[#722F37] via-[#4E1D24] to-[#0C0709] shadow-[0_24px_60px_rgba(78,29,36,0.48),0_0_40px_rgba(243,199,138,0.35)] border border-[#F3C78A]/65">
          <div className="w-full h-full rounded-t-[132px] rounded-b-[22px] p-1 bg-[#FAF3E7]">
            <div className="relative w-full h-full rounded-t-[126px] rounded-b-[18px] overflow-hidden bg-[#12090C]">
              <img
                src={src}
                alt={alt}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0709]/25 via-transparent to-[#F3C78A]/10"
              />
            </div>
          </div>
        </div>
      </div>

      <span className="relative z-10 font-royal text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#722F37] bg-[#FAF3E7]/95 px-4 py-1 rounded-full border border-[#722F37]/25 shadow-sm">
        {title}
      </span>
    </div>
  );
}

export function ManifestoSection() {
  const { settings } = useStore();
  const krishnaSrc = settings.brandImages?.krishna || "/images/krishna.jpg";
  const radhaSrc = settings.brandImages?.radha || "/images/radha.jpg";

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#F4EBDC] via-[#E8DCC6] to-[#DFCEB2] text-[#4E1D24] py-16 sm:py-24 px-4 sm:px-6 border-y border-[#B7A89A]">
      {/* Subtle Sacred Radial Light Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_45%,rgba(243,199,138,0.28),rgba(114,47,55,0.08)_55%,transparent_78%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Mobile Prominent Darshan Pair Above Verse (100% Static Portraits, Glowing Aura Behind) */}
        <div className="flex md:hidden items-center justify-center gap-5 sm:gap-8 mb-10 pt-2">
          <DeityArchFrame
            src={krishnaSrc}
            alt="Shri Krishna"
            title="Shri Krishna"
          />
          <DeityArchFrame
            src={radhaSrc}
            alt="Shri Radha Rani"
            title="Radha Rani"
            reverseSpin
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-center">
          {/* Desktop Left Sanctuary Arch (Static Upright Portrait) */}
          <div className="hidden md:flex md:col-span-3 justify-center">
            <DeityArchFrame
              src={krishnaSrc}
              alt="Shri Krishna"
              title="Shri Krishna"
            />
          </div>

          {/* Center Sanctuary Verse Card */}
          <div className="md:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-[32px] bg-[#FAF3E7]/72 backdrop-blur-xl border border-[#722F37]/20 p-6 sm:p-9 text-center shadow-[0_24px_60px_rgba(78,29,36,0.12)]"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#722F37]/10 border border-[#722F37]/20 text-[#722F37] font-mono text-[10px] font-bold uppercase tracking-[0.22em] mb-4">
                <Sparkles className="w-3 h-3 animate-cute-heartbeat" />
                <span>Yugal Sarkar Inspiration</span>
              </div>

              <p className="font-display italic font-semibold text-2xl sm:text-3xl mb-4">
                <span className="text-[#4E1D24]">Jai Shri Krishna • </span>
                <span className="text-[#8E4B18]">Radhe Radhe</span>
              </p>

              <div className="space-y-2 sm:space-y-2.5">
                {LINES.map((line, i) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.11,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`font-serif text-[22px] sm:text-[34px] leading-tight font-bold tracking-tight ${
                      i === 3 ? "italic text-[#722F37]" : "text-[#0C0709]"
                    }`}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>

              <p className="mt-5 pt-4 border-t border-[#722F37]/15 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#722F37]/80">
                ✦ Braj Poshak • Sacred Seva Tradition ✦
              </p>
            </motion.div>
          </div>

          {/* Desktop Right Sanctuary Arch (Static Upright Portrait) */}
          <div className="hidden md:flex md:col-span-3 justify-center">
            <DeityArchFrame
              src={radhaSrc}
              alt="Shri Radha Rani"
              title="Shri Radha Rani"
              reverseSpin
            />
          </div>
        </div>
      </div>
    </section>
  );
}
