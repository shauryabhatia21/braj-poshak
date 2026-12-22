"use client";

import React, { useEffect, useState } from "react";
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
    num: "01",
    badge: "HANDCRAFT",
    title: "Pure Braj Embroidery",
    image: "/images/products/kundan-shahi-poshak.jpg",
    tagline: "Temple Zardozi, Kundan & Fine Gota Patti",
    goodAt: "Janmashtami, Sharad Purnima, Radhashtami & daily darshan",
    output: "Zari, kundan, and resham handwork crafted by devoted artisans",
    specs: ["Katan Silk Base", "Kundan Borders", "Artisan Stitched"],
    icon: Crown,
  },
  {
    id: "led",
    num: "02",
    badge: "LED HALO",
    title: "Luminous Evening Aarti",
    image: "/images/products/jyoti-mahatsav-led-poshak.jpg",
    tagline: "Concealed Micro-LED Sanctuary Illumination",
    goodAt: "Diwali, evening shringar, temple celebrations & jhankis",
    output: "Concealed low-voltage micro-LED border safe for daily handling",
    specs: ["Warm White Micro-LED", "Safe Hidden Wiring", "Sandhya Aarti Glow"],
    icon: Sparkles,
  },
  {
    id: "custom",
    num: "03",
    badge: "CUSTOM FIT",
    title: "1–6 No. & Yugal Sizing",
    image: "/images/products/radha-krishna-yugal-poshak.jpg",
    tagline: "Tailored Proportion for Every Thakurji Form",
    goodAt: "Laddu Gopal (1–6 No.) & custom temple Vigraha pairs",
    output: "Exact measurements confirmed directly with Shaurya on WhatsApp",
    specs: ["1 to 6 No. Sizes", "Matching Pagdi/Patka", "Velvet Seva Box"],
    icon: PackageCheck,
  },
];

const TESTIMONIALS = [
  {
    name: "Meenakshi Sharma",
    city: "Muzaffarnagar, UP",
    rating: 5,
    slug: "basant-utsav-zari-silk-poshak",
    lookTitle: "Basant Utsav Zari Silk",
    text: "The Basant Utsav poshak for Janmashtami was breathtaking. The zari work glowed like moonlight—Thakurji looked truly royal.",
  },
  {
    name: "Pooja Bansal",
    city: "Noida (Sector 62), UP",
    rating: 5,
    slug: "mor-pankh-mukut-bansuri-set",
    lookTitle: "Mor Pankh Mukut & Bansuri",
    text: "Ordered poshak and Mor Pankh mukut in Noida. Fabric quality, protective box packaging, and fast delivery exceeded expectations!",
  },
  {
    name: "Ramesh Agarwal",
    city: "Muzaffarnagar, UP",
    rating: 5,
    slug: "jyoti-mahatsav-led-aarti-poshak",
    lookTitle: "Jyoti Mahatsav LED Aarti",
    text: "Ordered the Jyoti Mahatsav LED poshak for evening aarti. The warm lights twinkled so serenely that everyone in our mandir smiled.",
  },
  {
    name: "Sunita Joshi",
    city: "Noida (Sector 18), UP",
    rating: 5,
    slug: "nitya-seva-cotton-poshak",
    lookTitle: "Nitya Seva Mulmul",
    text: "The Nitya Seva cotton poshak is ultra soft for daily morning shringar. Direct WhatsApp customization made sizing effortless.",
  },
];

export function ShowcaseSections() {
  const { settings, products, setActiveProduct } = useStore();
  const [activePillar, setActivePillar] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  const currentPillar = ORBITAL_PILLARS[activePillar];
  const currentTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <>
      {/* 1. Craft & Seva Chapters (Elevated Champagne-Ivory Bento Grid) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFE4D1] via-[#E8DCC6] to-[#DECDB0] text-[#0C0709] py-16 sm:py-22 px-4 sm:px-6 border-y border-[#B7A89A]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-12">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#722F37]/10 border border-[#722F37]/20 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#722F37] mb-2">
                Studio Seva • Four Devotional Steps
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-5xl mt-0.5 leading-tight">
                <span className="text-[#0C0709]">How Every Poshak </span>
                <span className="italic text-[#722F37]">Is Crafted</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4E1D24] max-w-sm leading-relaxed">
              Zero factory rush. Every Thakurji dress is hand-cut, embellished, and inspected in small studio batches.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {CHAPTERS.map((ch, idx) => (
              <motion.div
                key={ch.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.36, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className="group relative rounded-[28px] bg-[#FAF3E7]/72 backdrop-blur-xl border border-[#722F37]/20 p-5 sm:p-7 shadow-[0_18px_46px_rgba(78,29,36,0.08)] hover:border-[#722F37]/45 transition-all overflow-hidden flex flex-col justify-between gap-4"
              >
                {/* Giant Subtle Watermark Chapter Numeral */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 right-4 font-royal font-extrabold text-7xl sm:text-8xl text-[#722F37]/[0.07] select-none"
                >
                  {ch.num}
                </span>

                <div className="space-y-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#722F37] to-[#4E1D24] text-[#FAF3E7] flex items-center justify-center shadow-lg shrink-0 group-hover:scale-105 transition-transform">
                      <ch.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#722F37] block">
                        Chapter {ch.num} • {ch.time}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0C0709] leading-snug">
                        {ch.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm text-[#4E1D24] leading-relaxed">
                    {ch.desc}
                  </p>
                </div>

                <div className="relative z-10 flex flex-wrap gap-1.5 pt-2 border-t border-[#722F37]/12">
                  {ch.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-full border border-[#722F37]/25 bg-[#722F37] text-[10px] font-mono font-bold uppercase tracking-wider text-[#FAF3E7]"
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

      {/* 2. Upgraded Flagship Craftsmanship Explorer & Glass Bento Stage */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_85%_65%_at_65%_30%,rgba(114,47,55,0.42)_0%,#140A0E_52%,#0C0709_100%)] text-[#E8DCC6] py-16 sm:py-24 px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/4 w-96 h-96 rounded-full bg-[#B7A89A]/10 blur-[120px]"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: Interactive Vertical Craft Switcher Cards */}
            <div className="lg:col-span-5 space-y-6">
              <div className="text-center lg:text-left">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-latte font-mono text-[10px] uppercase tracking-[0.22em] text-[#E8DCC6] mb-3">
                  <Sparkles className="w-3 h-3 text-[#E8DCC6]" />
                  <span>Atelier Architecture • Braj Poshak</span>
                </span>
                <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.0]">
                  <span className="text-[#FFF8EC]">Woven With </span>
                  <span className="italic text-two-shade-gold animate-gold-shimmer">
                    Sacred Devotion.
                  </span>
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-[#B7A89A] leading-relaxed max-w-md mx-auto lg:mx-0">
                  Select a craft pillar to inspect close-up studio details, fabrics, and tailoring standards.
                </p>
              </div>

              <div className="space-y-2.5">
                {ORBITAL_PILLARS.map((p, idx) => {
                  const isActive = activePillar === idx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      className={`relative w-full text-left rounded-2xl p-3.5 sm:p-4 border transition-all cursor-pointer overflow-hidden ${
                        isActive
                          ? "glass-burgundy border-[#E8DCC6]/55 shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
                          : "glass-obsidian border-[#B7A89A]/18 opacity-80 hover:opacity-100 hover:border-[#B7A89A]/40"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="showcaseActiveAccent"
                          transition={{ type: "spring", stiffness: 320, damping: 28 }}
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-[#FAF3E7] to-[#B7A89A]"
                        />
                      )}
                      <div className="flex items-center gap-3 pl-1">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? "bg-[#FAF3E7] text-[#0C0709]"
                              : "bg-[#722F37]/45 text-[#E8DCC6] border border-[#B7A89A]/25"
                          }`}
                        >
                          <p.icon className="w-4 h-4" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#B7A89A]">
                              {p.num} • {p.badge}
                            </span>
                          </div>
                          <p className="font-serif text-base sm:text-lg font-bold text-[#FAF3E7] truncate">
                            {p.title}
                          </p>
                          <p className="text-[11px] text-[#B7A89A] truncate">
                            {p.tagline}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Separated Visual Photo Stage + Frosted Glass Detail Bento (Zero Ugly Overlap!) */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPillar.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="glass-burgundy rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 space-y-4 shadow-[0_28px_80px_rgba(0,0,0,0.68)]"
                >
                  {/* Close-up Craft Visual Window */}
                  <div className="relative aspect-[16/10] sm:aspect-[16/9] rounded-[20px] sm:rounded-[24px] overflow-hidden bg-[#0C0709] border border-[#E8DCC6]/20">
                    <img
                      src={currentPillar.image}
                      alt={currentPillar.title}
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0709]/85 via-transparent to-[#0C0709]/35"
                    />

                    {/* LED Halo Twinkles when LED pillar is selected */}
                    {currentPillar.id === "led" && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-4 flex items-end justify-around"
                      >
                        {[0, 0.25, 0.5, 0.75, 1].map((d, idx) => (
                          <span
                            key={idx}
                            style={{ animationDelay: `${d}s` }}
                            className="animate-twinkle w-2.5 h-2.5 rounded-full bg-[#FAF3E7] shadow-[0_0_12px_#E8DCC6]"
                          />
                        ))}
                      </div>
                    )}

                    {/* Top Floating Glass Badges */}
                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#0C0709]/70 backdrop-blur-xl border border-[#E8DCC6]/25 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#FAF3E7]">
                        {currentPillar.num} • {currentPillar.badge}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#722F37]/85 backdrop-blur-xl border border-[#E8DCC6]/25 font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#FAF3E7]">
                        Vrindavan Standard
                      </span>
                    </div>

                    {/* Subtle Craft Specs Bar on Bottom Edge */}
                    <div className="absolute bottom-3 inset-x-3 flex flex-wrap gap-1.5">
                      {currentPillar.specs.map((spec) => (
                        <span
                          key={spec}
                          className="px-2.5 py-1 rounded-full bg-[#0C0709]/75 backdrop-blur-md border border-[#B7A89A]/30 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#E8DCC6]"
                        >
                          ✦ {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Structured Glass Details Grid (Cleanly Below Visual!) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#0C0709]/78 backdrop-blur-md p-3.5 border border-[#B7A89A]/22">
                      <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#B7A89A] block mb-1">
                        IDEAL OCCASIONS
                      </span>
                      <p className="text-xs sm:text-sm text-[#FAF3E7] leading-relaxed">
                        {currentPillar.goodAt}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#0C0709]/78 backdrop-blur-md p-3.5 border border-[#B7A89A]/22">
                      <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#B7A89A] block mb-1">
                        ATELIER PROMISE
                      </span>
                      <p className="text-xs sm:text-sm text-[#FAF3E7] leading-relaxed">
                        {currentPillar.output}
                      </p>
                    </div>
                  </div>

                  {/* Integrated WebGL Action CTA */}
                  <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <p className="font-mono text-[10px] text-[#B7A89A] text-center sm:text-left">
                      Need custom sizing or color matching for this craft?
                    </p>
                    <ShaderActionButton
                      variant="cream"
                      useWebGL
                      href={`https://wa.me/${settings.whatsappNumber.replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Jai Shri Krishna! I would like a custom ${currentPillar.title} poshak set from Braj Poshak 🪷`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-11 px-5 text-xs font-extrabold shrink-0"
                    >
                      <span>Request Custom Seva Set</span>
                      <ArrowRight className="w-4 h-4" />
                    </ShaderActionButton>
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
              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#722F37] via-[#F3C78A] to-[#B7A89A] shadow-lg shrink-0">
                  <img
                    src={settings.brandImages?.logo || "/images/logo.jpg"}
                    alt="Braj Poshak"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#F3C78A]/85">
                    ATELIER HERITAGE • FOUNDED BY SHAURYA BHATIA
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    <span className="text-[#FFF8EC]">Braj </span>
                    <span className="italic text-[#F3C78A]">Poshak </span>
                    <span className="text-sm sm:text-base font-sans font-medium text-[#B7A89A]">
                      by Shaurya Bhatia
                    </span>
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
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#B7A89A]">
                    {currentTestimonial.name} • {currentTestimonial.city}
                  </p>
                  {(() => {
                    const featured = products.find(
                      (p) => p.slug === currentTestimonial.slug
                    );
                    if (!featured) return null;
                    return (
                      <button
                        type="button"
                        onClick={() => setActiveProduct(featured)}
                        className="px-3 py-1 rounded-full glass-gold-rim font-mono text-[10px] font-bold uppercase tracking-wider text-[#F3C78A] hover:text-[#FFF8EC] cursor-pointer"
                      >
                        View {currentTestimonial.lookTitle} →
                      </button>
                    );
                  })()}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="space-y-3 pt-4 border-t border-[#B7A89A]/20">
              <div className="h-[1.5px] w-full rounded-full bg-[#B7A89A]/15 overflow-hidden">
                <motion.div
                  key={testimonialIdx}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 5.5, ease: "linear" }}
                  className="h-full w-full origin-left bg-gradient-to-r from-[#722F37] to-[#E8DCC6]"
                />
              </div>
              <div className="flex items-center justify-between">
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
        </div>
      </section>
    </>
  );
}
