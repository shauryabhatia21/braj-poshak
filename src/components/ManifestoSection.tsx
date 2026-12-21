"use client";

import React from "react";
import { motion } from "framer-motion";

const LINES = [
  "Every thread is a quiet prayer.",
  "Every stitch, a sacred offering.",
  "Handwoven in silk, zari & bhakti,",
  "to adorn our beloved Thakurji.",
];

export function ManifestoSection() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#F1E7D6] via-[#E8DCC6] to-[#DFD0B6] text-[#4E1D24] py-16 sm:py-24 px-4 sm:px-6 border-y border-[#B7A89A]">
      {/* Subtle Sacred Ambient Halo Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_50%,rgba(114,47,55,0.08),transparent_72%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-center">
        {/* Shri Krishna Grand Medallion (Desktop Left) */}
        <div className="hidden md:flex md:col-span-3 flex-col items-center justify-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="animate-spin-slow absolute -inset-3 rounded-full border border-dashed border-[#722F37]/45" />
            <div className="animate-float-gentle w-44 h-44 lg:w-52 lg:h-52 rounded-full p-1.5 bg-gradient-to-br from-[#722F37] via-[#0C0709] to-[#B7A89A] shadow-[0_26px_64px_rgba(78,29,36,0.45)]">
              <div className="w-full h-full rounded-full p-1 bg-[#FAF3E7]">
                <img
                  src="/images/krishna.jpg"
                  alt="Shri Krishna"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>
          <span className="font-royal text-[11px] font-bold uppercase tracking-[0.22em] text-[#722F37] bg-[#FAF3E7]/80 px-3.5 py-1 rounded-full border border-[#722F37]/25 shadow-sm">
            Shri Krishna
          </span>
        </div>

        {/* Center Manifesto Poetry */}
        <div className="md:col-span-6 text-center">
          <p className="font-display italic font-semibold text-2xl sm:text-3xl text-[#722F37] mb-3">
            Jai Shri Krishna • Radhe Radhe
          </p>

          <div className="space-y-2 sm:space-y-2.5">
            {LINES.map((line, i) => (
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.38, delay: i * 0.08 }}
                className={`font-serif text-[23px] sm:text-4xl leading-tight font-bold tracking-tight ${
                  i === 3 ? "italic text-[#722F37]" : "text-[#0C0709]"
                }`}
              >
                {line}
              </motion.p>
            ))}
          </div>

          {/* Prominent Mobile Darshan Pair (Much Larger!) */}
          <div className="mt-8 flex md:hidden flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-5 sm:gap-8">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-float-gentle w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-br from-[#722F37] to-[#0C0709] shadow-[0_20px_48px_rgba(78,29,36,0.4)]">
                  <div className="w-full h-full rounded-full p-0.5 bg-[#FAF3E7]">
                    <img
                      src="/images/krishna.jpg"
                      alt="Shri Krishna"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <span className="font-royal text-[10px] font-bold uppercase tracking-[0.18em] text-[#722F37]">
                  Shri Krishna
                </span>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="animate-float-gentle-alt w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-br from-[#0C0709] to-[#722F37] shadow-[0_20px_48px_rgba(78,29,36,0.4)]">
                  <div className="w-full h-full rounded-full p-0.5 bg-[#FAF3E7]">
                    <img
                      src="/images/radha.jpg"
                      alt="Radha Rani"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <span className="font-royal text-[10px] font-bold uppercase tracking-[0.18em] text-[#722F37]">
                  Radha Rani
                </span>
              </div>
            </div>

            <span className="font-sans text-[11px] font-bold uppercase tracking-[0.22em] text-[#722F37]/90">
              ✦ Yugal Sarkar Inspiration ✦
            </span>
          </div>
        </div>

        {/* Radha Rani Grand Medallion (Desktop Right) */}
        <div className="hidden md:flex md:col-span-3 flex-col items-center justify-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="animate-spin-reverse-slow absolute -inset-3 rounded-full border border-dashed border-[#722F37]/45" />
            <div className="animate-float-gentle-alt w-44 h-44 lg:w-52 lg:h-52 rounded-full p-1.5 bg-gradient-to-br from-[#0C0709] via-[#722F37] to-[#B7A89A] shadow-[0_26px_64px_rgba(78,29,36,0.45)]">
              <div className="w-full h-full rounded-full p-1 bg-[#FAF3E7]">
                <img
                  src="/images/radha.jpg"
                  alt="Radha Rani"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
          </div>
          <span className="font-royal text-[11px] font-bold uppercase tracking-[0.22em] text-[#722F37] bg-[#FAF3E7]/80 px-3.5 py-1 rounded-full border border-[#722F37]/25 shadow-sm">
            Shri Radha Rani
          </span>
        </div>
      </div>
    </section>
  );
}
