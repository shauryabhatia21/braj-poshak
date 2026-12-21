"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  PackageCheck,
  Palette,
  Quote,
  Ruler,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ShaderActionButton } from "./ShaderActionButton";

const CHAPTERS = [
  {
    num: "01",
    time: "STEP 01",
    title: "Pure Silk, Mulmul & Zari Selection",
    desc: "Every poshak begins with temple-grade Katan silk, plush velvet, or breathable mulmul cotton paired with authentic gota patti and kundan trims.",
    tags: ["KATAN SILK", "SOFT MULMUL", "ZARI LACE"],
    icon: Palette,
  },
  {
    num: "02",
    time: "STEP 02",
    title: "Handcrafted & LED Aarti Integration",
    desc: "Trained Braj artisans hand-stitch pleats, embroidery, and safe concealed micro-LED halos so Thakurji glows gracefully during Sandhya Aarti.",
    tags: ["HAND-STITCHED", "SAFE LED HALO", "KUNDAN WORK"],
    icon: Scissors,
  },
  {
    num: "03",
    time: "STEP 03",
    title: "Precision 1–6 No. Fit & Shringar Match",
    desc: "Tailored individually from 1 Number (3–4 in) to 6 Number (13–15 in) with coordinated pagdi, mukut, and personal seva gift notes.",
    tags: ["1–6 NO. SIZES", "MUKUT MATCH", "SEVA NOTE"],
    icon: Ruler,
  },
  {
    num: "04",
    time: "3–4 DAYS",
    title: "Crush-Safe Box & Pan-India Dispatch",
    desc: "Packed carefully in protective seva boxes with free delivery in Muzaffarnagar & Noida and tracked pan-India shipping.",
    tags: ["SEVA BOX", "FREE LOCAL", "PAN-INDIA"],
    icon: Truck,
  },
];

const ORBITAL_PILLARS = [
  {
    id: "handcraft",
    badge: "HANDCRAFT",
    title: "Pure Braj Embroidery",
    goodAt: "Janmashtami, Sharad Purnima, Radhashtami & daily darshan",
    output: "Zari, kundan, and resham handwork crafted by devoted artisans",
    icon: Crown,
  },
  {
    id: "led",
    badge: "LED HALO",
    title: "Luminous Evening Aarti",
    goodAt: "Diwali, evening shringar, temple celebrations & jhankis",
    output: "Concealed low-voltage micro-LED border safe for daily handling",
    icon: Sparkles,
  },
  {
    id: "custom",
    badge: "CUSTOM FIT",
    title: "1–6 No. & Yugal Sizing",
    goodAt: "Laddu Gopal (1–6 No.) & custom temple Vigraha pairs",
    output: "Exact measurements confirmed directly with Shaurya on WhatsApp",
    icon: PackageCheck,
  },
];

const TESTIMONIALS = [
  {
    name: "Meenakshi Sharma",
    city: "Muzaffarnagar, UP",
    rating: 5,
    text: "The Basant Utsav poshak for Janmashtami was breathtaking. The zari work glowed like moonlight—Thakurji looked truly royal.",
  },
  {
    name: "Pooja Bansal",
    city: "Noida (Sector 62), UP",
    rating: 5,
    text: "Ordered poshak and Mor Pankh mukut in Noida. Fabric quality, protective box packaging, and fast delivery exceeded expectations!",
  },
  {
    name: "Ramesh Agarwal",
    city: "Muzaffarnagar, UP",
    rating: 5,
    text: "Ordered the Jyoti Mahatsav LED poshak for evening aarti. The warm lights twinkled so serenely that everyone in our mandir smiled.",
  },
  {
    name: "Sunita Joshi",
    city: "Noida (Sector 18), UP",
    rating: 5,
    text: "The Nitya Seva cotton poshak is ultra soft for daily morning shringar. Direct WhatsApp customization made sizing effortless.",
  },
];

export function ShowcaseSections() {
  const { settings } = useStore();
  const [activePillar, setActivePillar] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const currentPillar = ORBITAL_PILLARS[activePillar];
  const currentTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <>
      {/* 1. Craft & Seva Chapters (Mocha Cream editorial contrast section) */}
      <section className="bg-[#E8DCC6] text-[#0C0709] py-14 sm:py-20 px-4 sm:px-6 border-y border-[#B7A89A]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-12">
            <div>
              <p
                style={{ fontFamily: "var(--font-script)" }}
                className="text-2xl text-[#722F37]"
              >
                Studio Seva • Four Devotional Steps
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#0C0709] mt-0.5">
                How Every Poshak Is Crafted
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4E1D24] max-w-sm">
              Zero factory rush. Every Thakurji dress is hand-cut, embellished, and inspected in small studio batches.
            </p>
          </div>

          <div className="divide-y divide-[#722F37]/20 border-y border-[#722F37]/20">
            {CHAPTERS.map((ch) => (
              <motion.div
                key={ch.num}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35 }}
                className="py-5 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-2 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#0C0709] text-[#E8DCC6] flex items-center justify-center shadow-md shrink-0">
                    <ch.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[#722F37] block">
                      CHAPTER {ch.num}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-[#0C0709]">
                      {ch.time}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-6">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0C0709]">
                    {ch.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#4E1D24] leading-relaxed">
                    {ch.desc}
                  </p>
                </div>

                <div className="md:col-span-4 flex flex-wrap md:justify-end gap-1.5">
                  {ch.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-full border border-[#722F37]/30 bg-[#722F37] text-[10px] font-mono font-bold uppercase tracking-wider text-[#E8DCC6]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive 3-Pillar Orbital Showcase */}
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(114,47,55,0.45)_0%,#160C10_55%,#0C0709_100%)] text-[#E8DCC6] py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 text-center lg:text-left">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B7A89A]">
              Why Devotees Choose Braj Poshak ✦
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.02] mt-1">
              Woven With Sacred Devotion.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B7A89A] max-w-md mx-auto lg:mx-0">
              Tap each pillar below to inspect how our artisans craft heirloom attire for home altars and temples.
            </p>

            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2">
              {ORBITAL_PILLARS.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => setActivePillar(idx)}
                  className={`px-4 py-2.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activePillar === idx
                      ? "bg-[#E8DCC6] text-[#0C0709] shadow-lg"
                      : "glass-obsidian text-[#B7A89A] hover:text-[#E8DCC6]"
                  }`}
                >
                  {p.badge}
                </button>
              ))}
            </div>

            <div className="mt-6 flex justify-center lg:justify-start">
              <ShaderActionButton
                variant="cream"
                useWebGL
                href={`https://wa.me/${settings.whatsappNumber.replace(
                  /\D/g,
                  ""
                )}?text=${encodeURIComponent(
                  "Jai Shri Krishna! I want a custom Thakurji Poshak or Yugal Sarkar set from Braj Poshak 🪷"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-6 text-sm font-bold"
              >
                <span>Request Custom Seva Set</span>
                <ArrowRight className="w-4 h-4" />
              </ShaderActionButton>
            </div>
          </div>

          {/* Centerpiece Spinning Orb + Floating Glass Detail Card */}
          <div className="lg:col-span-7 flex flex-col items-center relative">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
              <div className="animate-halo-breathe absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(232,220,198,0.22),rgba(114,47,55,0.28),transparent_70%)]" />
              <div className="absolute inset-4 rounded-full border border-[#B7A89A]/40 animate-spin-slow" />
              <div className="absolute inset-8 rounded-full border border-dashed border-[#722F37]/65 animate-spin-reverse-slow" />
              <div className="absolute inset-11 rounded-full refractive-ring opacity-85 animate-spin-slow" />

              <div className="w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-gradient-to-tr from-[#0C0709] via-[#722F37] to-[#B7A89A]/45 border border-[#E8DCC6]/40 shadow-[0_0_55px_rgba(232,220,198,0.16)] flex items-center justify-center relative">
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border border-dashed border-[#E8DCC6]/45 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-[#E8DCC6] animate-cute-heartbeat" />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPillar.id}
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.96 }}
                  transition={{ duration: 0.28 }}
                  className="absolute -bottom-3 sm:bottom-4 inset-x-1 sm:inset-x-8 glass-burgundy rounded-3xl p-4 sm:p-5 shadow-2xl"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-2xl bg-[#E8DCC6] text-[#0C0709] flex items-center justify-center shrink-0">
                      <currentPillar.icon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#B7A89A]">
                        {currentPillar.badge}
                      </p>
                      <h3 className="font-serif text-base sm:text-lg font-bold text-[#E8DCC6]">
                        {currentPillar.title}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#0C0709]/80 rounded-xl p-2.5 border border-[#B7A89A]/20">
                      <span className="font-mono text-[9px] font-bold uppercase text-[#B7A89A] block">
                        IDEAL FOR
                      </span>
                      <span className="text-[#E8DCC6]">
                        {currentPillar.goodAt}
                      </span>
                    </div>
                    <div className="bg-[#0C0709]/80 rounded-xl p-2.5 border border-[#B7A89A]/20">
                      <span className="font-mono text-[9px] font-bold uppercase text-[#B7A89A] block">
                        PROMISE
                      </span>
                      <span className="text-[#E8DCC6]">
                        {currentPillar.output}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Studio Story & Patron Testimonials Carousel */}
      <section className="bg-[#12090C] text-[#E8DCC6] py-14 sm:py-20 px-4 sm:px-6 border-t border-[#B7A89A]/20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Brand Story Card */}
          <div className="lg:col-span-6 glass-burgundy rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src="/images/logo.jpg"
                  alt="Braj Poshak"
                  className="w-12 h-12 rounded-full border border-[#B7A89A]/60 object-cover"
                />
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A]">
                    ABOUT THE STUDIO
                  </p>
                  <h2 className="font-royal text-base sm:text-lg font-bold tracking-[0.05em] uppercase text-[#FAF3E7]">
                    Braj Poshak by Shaurya Bhatia
                  </h2>
                </div>
              </div>
              <p className="text-sm sm:text-base text-[#E8DCC6]/90 leading-relaxed">
                Curated by <strong className="text-[#E8DCC6]">Shaurya Bhatia</strong>,{" "}
                <em>Braj Poshak</em> brings handcrafted sacred attire, luminous LED aarti poshaks, and fine shringar directly from Braj artisans to devotees in Muzaffarnagar, Noida, and across India. Every piece is crafted as a heartfelt seva offering for Thakurji.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#B7A89A]/25 grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#E8DCC6]">
                  500+
                </p>
                <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#B7A89A]">
                  Poshaks Delivered
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#E8DCC6]">
                  1–6 No.
                </p>
                <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#B7A89A]">
                  Tailored Sizes
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#E8DCC6]">
                  100%
                </p>
                <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#B7A89A]">
                  Handcrafted Seva
                </p>
              </div>
            </div>
          </div>

          {/* Patron Testimonial Slider */}
          <div className="lg:col-span-6 glass-obsidian rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E8DCC6]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A]">
                  DEVOTEE BLESSINGS
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#B7A89A] tabular-nums">
                {testimonialIdx + 1} / {TESTIMONIALS.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIdx}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                className="my-6"
              >
                <Quote className="w-7 h-7 text-[#722F37] mb-3" />
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: currentTestimonial.rating }).map(
                    (_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#E8DCC6] text-[#E8DCC6]"
                      />
                    )
                  )}
                </div>
                <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#E8DCC6] font-semibold">
                  &ldquo;{currentTestimonial.text}&rdquo;
                </p>
                <p className="mt-4 font-mono text-xs uppercase tracking-wider text-[#B7A89A]">
                  {currentTestimonial.name} • {currentTestimonial.city}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-between pt-4 border-t border-[#B7A89A]/20">
              <div className="flex gap-1.5">
                {TESTIMONIALS.map((_, idx) => (
                  <button
                    key={idx}
                    aria-label={`Testimonial ${idx + 1}`}
                    onClick={() => setTestimonialIdx(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      testimonialIdx === idx
                        ? "w-6 bg-[#E8DCC6]"
                        : "w-2 bg-[#B7A89A]/35"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIdx(
                      (i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                    )
                  }
                  className="w-10 h-10 rounded-full border border-[#B7A89A]/35 flex items-center justify-center hover:bg-[#722F37]/30 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  aria-label="Next testimonial"
                  onClick={() =>
                    setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)
                  }
                  className="w-10 h-10 rounded-full border border-[#B7A89A]/35 flex items-center justify-center hover:bg-[#722F37]/30 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
