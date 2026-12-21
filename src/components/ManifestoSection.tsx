"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";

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
  floatClass,
}: {
  src: string;
  alt: string;
  title: string;
  floatClass: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center">
        {/* Warm Sacred Halo */}
        <div
          aria-hidden="true"
          className="animate-halo-breathe absolute -inset-4 rounded-t-[160px] rounded-b-[42px] bg-[radial-gradient(circle,rgba(114,47,55,0.34),transparent_70%)] blur-xl"
        />
        <div className="animate-spin-slow absolute -inset-3 rounded-full border border-dashed border-[#722F37]/30 pointer-events-none" />

        {/* Ornate Temple Jharokha Deity Frame */}
        <div
          className={`${floatClass} relative w-36 h-44 sm:w-44 sm:h-52 lg:w-52 lg:h-64 rounded-t-[140px] rounded-b-[28px] p-1.5 bg-gradient-to-b from-[#722F37] via-[#4E1D24] to-[#0C0709] shadow-[0_26px_64px_rgba(78,29,36,0.45)] border border-[#B7A89A]/60`}
        >
          <div className="w-full h-full rounded-t-[132px] rounded-b-[22px] p-1 bg-[#FAF3E7]">
            <div className="relative w-full h-full rounded-t-[126px] rounded-b-[18px] overflow-hidden bg-[#12090C]">
              <img src={src} alt={alt} className="w-full h-full object-cover" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0709]/35 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      <span className="font-royal text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#722F37] bg-[#FAF3E7]/90 px-4 py-1 rounded-full border border-[#722F37]/25 shadow-sm">
        {title}
      </span>
    </div>
  );
}

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const yLeft = useTransform(scrollYProgress, [0, 1], [28, -28]);
  const yRight = useTransform(scrollYProgress, [0, 1], [-24, 24]);
  const rotLeft = useTransform(scrollYProgress, [0, 1], [-2.5, 2.5]);
  const rotRight = useTransform(scrollYProgress, [0, 1], [2.5, -2.5]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#F4EBDC] via-[#E8DCC6] to-[#DFCEB2] text-[#4E1D24] py-16 sm:py-24 px-4 sm:px-6 border-y border-[#B7A89A]"
    >
      {/* Subtle Sacred Radial Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_50%,rgba(114,47,55,0.09),transparent_72%)]"
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Mobile Prominent Darshan Pair Above Verse */}
        <div className="flex md:hidden items-center justify-center gap-4 sm:gap-7 mb-8">
          <DeityArchFrame
            src="/images/krishna.jpg"
            alt="Shri Krishna"
            title="Shri Krishna"
            floatClass="animate-float-gentle"
          />
          <DeityArchFrame
            src="/images/radha.jpg"
            alt="Shri Radha Rani"
            title="Radha Rani"
            floatClass="animate-float-gentle-alt"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-center">
          {/* Desktop Left Sanctuary Arch */}
          <motion.div
            style={{ y: yLeft, rotate: rotLeft, willChange: "transform" }}
            className="hidden md:flex md:col-span-3 justify-center"
          >
            <DeityArchFrame
              src="/images/krishna.jpg"
              alt="Shri Krishna"
              title="Shri Krishna"
              floatClass="animate-float-gentle"
            />
          </motion.div>

          {/* Center Sanctuary Verse Card */}
          <div className="md:col-span-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 18 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-[32px] bg-[#FAF3E7]/65 backdrop-blur-xl border border-[#722F37]/20 p-6 sm:p-9 text-center shadow-[0_24px_60px_rgba(78,29,36,0.12)]"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#722F37]/10 border border-[#722F37]/20 text-[#722F37] font-mono text-[10px] font-bold uppercase tracking-[0.22em] mb-4">
                <Sparkles className="w-3 h-3 animate-cute-heartbeat" />
                <span>Yugal Sarkar Inspiration</span>
              </div>

              <p className="font-display italic font-semibold text-2xl sm:text-3xl text-[#722F37] mb-4">
                Jai Shri Krishna • Radhe Radhe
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
            </motion.div>
          </div>

          {/* Desktop Right Sanctuary Arch */}
          <motion.div
            style={{ y: yRight, rotate: rotRight, willChange: "transform" }}
            className="hidden md:flex md:col-span-3 justify-center"
          >
            <DeityArchFrame
              src="/images/radha.jpg"
              alt="Shri Radha Rani"
              title="Shri Radha Rani"
              floatClass="animate-float-gentle-alt"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
