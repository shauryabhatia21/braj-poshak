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
    <section className="relative w-full overflow-hidden bg-[#E8DCC6] text-[#4E1D24] py-14 sm:py-20 px-4 sm:px-6 border-y border-[#B7A89A]">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Shri Krishna Medallion */}
        <div className="hidden md:flex md:col-span-2 justify-center">
          <div className="animate-float-gentle w-24 h-24 rounded-full p-1 bg-gradient-to-br from-[#722F37] to-[#0C0709] shadow-2xl">
            <img
              src="/images/krishna.jpg"
              alt="Shri Krishna"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>

        {/* Center Manifesto Poetry */}
        <div className="md:col-span-8 text-center">
          <p
            style={{ fontFamily: "var(--font-script)" }}
            className="text-2xl sm:text-3xl text-[#722F37] mb-3"
          >
            Jai Shri Krishna • Radhe Radhe
          </p>

          <div className="space-y-1.5 sm:space-y-2">
            {LINES.map((line, i) => (
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.38, delay: i * 0.08 }}
                className={`font-serif text-2xl sm:text-4xl leading-tight font-bold tracking-tight ${
                  i === 3 ? "italic text-[#722F37]" : "text-[#0C0709]"
                }`}
              >
                {line}
              </motion.p>
            ))}
          </div>

          {/* Mobile Darshan Pair */}
          <div className="mt-6 flex md:hidden items-center justify-center gap-4">
            <div className="animate-float-gentle w-14 h-14 rounded-full p-0.5 bg-[#722F37] shadow-lg">
              <img
                src="/images/krishna.jpg"
                alt="Shri Krishna"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#722F37]">
              Yugal Sarkar Inspiration
            </span>
            <div className="animate-float-gentle-alt w-14 h-14 rounded-full p-0.5 bg-[#722F37] shadow-lg">
              <img
                src="/images/radha.jpg"
                alt="Radha Rani"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Radha Rani Medallion */}
        <div className="hidden md:flex md:col-span-2 justify-center">
          <div className="animate-float-gentle-alt w-24 h-24 rounded-full p-1 bg-gradient-to-br from-[#0C0709] to-[#722F37] shadow-2xl">
            <img
              src="/images/radha.jpg"
              alt="Radha Rani"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
