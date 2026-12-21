"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  MessageCircle,
  Ruler,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ShaderActionButton } from "./ShaderActionButton";
import { formatPrice, getSavingsPercent } from "@/lib/format";
import { Product } from "@/lib/types";

const SHOWCASE_SLUGS = [
  {
    slug: "basant-utsav-poshak",
    tag: "Royal Katan Silk",
    tagline: "Crimson & Hand-Worked Gold Zari",
  },
  {
    slug: "jyoti-mahatsav-led-poshak",
    tag: "LED Aarti Halo",
    tagline: "Luminous Concealed Evening Glow",
  },
  {
    slug: "kundan-shahi-poshak",
    tag: "Bridal Zardozi",
    tagline: "Gemstone Kundan Temple Finery",
  },
  {
    slug: "radha-krishna-yugal-poshak",
    tag: "Yugal Sarkar",
    tagline: "Matched Divine Couple Ensemble",
  },
];

export function HeroSection() {
  const {
    products,
    settings,
    setActiveCategory,
    setBestSellersOnly,
    setActiveProduct,
    addToCart,
    buySingleOnWhatsApp,
  } = useStore();

  const [lookIndex, setLookIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("3 No.");
  const [customOpen, setCustomOpen] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [paused, setPaused] = useState(false);

  const spotlightLooks = useMemo(() => {
    const matched = SHOWCASE_SLUGS.map((entry) => {
      const product =
        products.find((p) => p.slug === entry.slug) ||
        products.find((p) => p.inStock) ||
        products[0];
      return { ...entry, product };
    }).filter((item): item is typeof item & { product: Product } =>
      Boolean(item.product)
    );
    return matched;
  }, [products]);

  useEffect(() => {
    if (paused || spotlightLooks.length <= 1) return;
    const id = setInterval(() => {
      setLookIndex((prev) => (prev + 1) % spotlightLooks.length);
    }, 5200);
    return () => clearInterval(id);
  }, [paused, spotlightLooks.length]);

  const currentLook = spotlightLooks[lookIndex % Math.max(spotlightLooks.length, 1)];
  const currentProduct = currentLook?.product;
  const savings = currentProduct
    ? getSavingsPercent(currentProduct.price, currentProduct.compareAtPrice)
    : null;

  const sizeOptions =
    currentProduct?.variants && currentProduct.variants.length > 0
      ? currentProduct.variants
      : ["1 No.", "2 No.", "3 No.", "4 No.", "5 No.", "6 No."];

  useEffect(() => {
    if (sizeOptions.length > 0 && !sizeOptions.includes(selectedSize)) {
      setSelectedSize(sizeOptions[0]);
    }
  }, [currentProduct?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pointer-reactive 3D glass glare & subtle tilt on desktop
  const archRef = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 200, damping: 24 });
  const sy = useSpring(my, { stiffness: 200, damping: 24 });
  const rotateY = useTransform(sx, [0, 1], [-5, 5]);
  const rotateX = useTransform(sy, [0, 1], [5, -5]);
  const gx = useTransform(sx, [0, 1], ["15%", "85%"]);
  const gy = useTransform(sy, [0, 1], ["15%", "85%"]);
  const glare = useMotionTemplate`radial-gradient(circle 240px at ${gx} ${gy}, rgba(232,220,198,0.20), transparent 72%)`;

  const onArchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !archRef.current) return;
    const rect = archRef.current.getBoundingClientRect();
    mx.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    my.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };

  const resetTilt = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#0C0709] text-[#E8DCC6] pt-6 pb-14 sm:pt-10 sm:pb-20"
    >
      {/* Atmospheric Nebula + Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 futuristic-grid opacity-40 [mask-image:radial-gradient(ellipse_78%_70%_at_50%_35%,#000_25%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[420px] h-[420px] rounded-full bg-[#722F37]/34 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-[360px] h-[360px] rounded-full bg-[#B7A89A]/14 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: Editorial Story, Interactive Swatch Strip & WebGL CTAs (First on Mobile!) */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-5 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-latte font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E8DCC6]"
            >
              <span className="w-2 h-2 rounded-full bg-[#E8DCC6] animate-pulse" />
              <span>Handcrafted in Braj • By Shaurya Bhatia</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06 }}
              className="space-y-3"
            >
              <h1 className="font-royal font-extrabold text-[clamp(2.55rem,9.8vw,5.1rem)] leading-[0.98] tracking-[0.04em] uppercase bg-gradient-to-r from-[#FFF7EA] via-[#E8DCC6] to-[#B7A89A] bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
                {settings.brandName}
              </h1>

              <div className="flex items-center justify-center lg:justify-start gap-3">
                <span className="h-[1px] w-7 sm:w-10 bg-gradient-to-r from-transparent to-[#E8DCC6]/65 lg:hidden" />
                <p className="font-display italic font-semibold text-xl sm:text-3xl text-[#FAF3E7] tracking-wide">
                  {settings.brandTagline || "Divine Luxury Attire for Thakurji"}
                </p>
                <span className="h-[1px] w-7 sm:w-12 bg-gradient-to-r from-[#E8DCC6]/65 to-transparent" />
              </div>

              <p className="text-[13px] sm:text-[15px] text-[#B7A89A] max-w-lg mx-auto lg:mx-0 leading-relaxed font-sans">
                Heirloom Katan silk, luminous LED aarti poshaks, and feather-soft mulmul woven with devotion for Laddu Gopal &amp; Yugal Sarkar.
              </p>
            </motion.div>

            {/* Adorable Miniature Look Selector Strip */}
            <div className="pt-1 space-y-2.5">
              <div className="flex items-center justify-center lg:justify-start gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#B7A89A]">
                <Sparkles className="w-3.5 h-3.5 text-[#E8DCC6]" />
                <span>Tap a Royal Look to Preview</span>
              </div>

              <div className="flex items-center justify-start sm:justify-center lg:justify-start gap-2 overflow-x-auto no-scrollbar py-1 px-0.5">
                {spotlightLooks.map((look, idx) => {
                  const active = idx === lookIndex % spotlightLooks.length;
                  return (
                    <button
                      key={look.slug}
                      type="button"
                      onMouseEnter={() => setPaused(true)}
                      onMouseLeave={() => setPaused(false)}
                      onClick={() => setLookIndex(idx)}
                      className={`relative shrink-0 flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                        active
                          ? "bg-[#FAF3E7] text-[#0C0709] border-[#FAF3E7] shadow-[0_8px_24px_rgba(232,220,198,0.28)]"
                          : "glass-obsidian text-[#E8DCC6] border-[#B7A89A]/25 hover:border-[#E8DCC6]/50"
                      }`}
                    >
                      <img
                        src={look.product.images[0] || "/images/logo.jpg"}
                        alt={look.tag}
                        className="w-7 h-7 rounded-full object-cover border border-[#722F37]/40"
                      />
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        {look.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dual Signature WebGL ShaderActionButton CTAs */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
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
                className="h-12 px-6 text-xs sm:text-sm font-extrabold"
              >
                <Sparkles className="w-4 h-4 animate-cute-heartbeat" />
                <span>Explore Collections</span>
                <ArrowRight className="w-4 h-4" />
              </ShaderActionButton>

              <ShaderActionButton
                variant="dark"
                useWebGL
                onClick={() => {
                  if (currentProduct) {
                    buySingleOnWhatsApp(
                      currentProduct,
                      selectedSize,
                      1,
                      customNote.trim() || undefined
                    );
                  } else {
                    const clean = settings.whatsappNumber.replace(/\D/g, "");
                    window.open(
                      `https://wa.me/${clean}?text=${encodeURIComponent(
                        "Jai Shri Krishna! Hi Shaurya, I want a custom Thakurji Poshak from Braj Poshak 🪷"
                      )}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }
                }}
                className="h-12 px-6 text-xs sm:text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4 text-[#E8DCC6]" />
                <span>Order Look on WhatsApp</span>
              </ShaderActionButton>
            </div>
          </div>

          {/* RIGHT: Unique Temple Jharokha Archway Frame (100% Uncovered Poshak!) */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <motion.div
              ref={archRef}
              onPointerMove={onArchMove}
              onPointerLeave={() => {
                resetTilt();
                setPaused(false);
              }}
              onMouseEnter={() => setPaused(true)}
              style={{
                rotateX,
                rotateY,
                transformPerspective: 1000,
                willChange: "transform",
              }}
              className="relative w-full max-w-[335px] sm:max-w-[390px] mx-auto"
            >
              {/* Subtle Floating Radha-Krishna & Brand Medallions */}
              <div className="hidden sm:flex animate-float-gentle absolute -left-8 top-20 z-30 w-16 h-16 rounded-full p-1 bg-gradient-to-br from-[#E8DCC6] to-[#722F37] shadow-2xl">
                <img
                  src="/images/krishna.jpg"
                  alt="Shri Krishna"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="hidden sm:flex animate-float-gentle-alt absolute -right-8 bottom-32 z-30 w-16 h-16 rounded-full p-1 bg-gradient-to-br from-[#722F37] to-[#E8DCC6] shadow-2xl">
                <img
                  src="/images/radha.jpg"
                  alt="Radha Rani"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>

              {/* Celestial Orbital Rings framing the Jharokha Arch */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-full border border-dotted border-[#B7A89A]/28 animate-spin-slow"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 sm:-inset-2 rounded-t-[190px] rounded-b-[42px] bg-gradient-to-b from-[#E8DCC6]/25 via-[#722F37]/30 to-transparent blur-xl opacity-70"
              />

              {/* Ornate Jharokha Arch Container */}
              <div className="relative rounded-t-[165px] rounded-b-[30px] glass-burgundy p-2.5 sm:p-3 shadow-[0_28px_72px_rgba(0,0,0,0.75)] overflow-hidden">
                <motion.div
                  aria-hidden="true"
                  style={{ background: glare }}
                  className="pointer-events-none absolute inset-0 z-20"
                />

                {/* Clean 100%-Visible Poshak Viewport */}
                <div className="relative aspect-[4/4.6] rounded-t-[152px] rounded-b-[22px] overflow-hidden bg-[#0C0709] border border-[#E8DCC6]/22">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={currentProduct?.id || "hero-img"}
                      src={
                        currentProduct?.images[0] ||
                        "/images/products/basant-utsav-poshak.jpg"
                      }
                      alt={currentProduct?.name || "Braj Poshak Thakurji Dress"}
                      initial={{ opacity: 0, scale: 1.07 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => currentProduct && setActiveProduct(currentProduct)}
                      className="w-full h-full object-cover cursor-pointer"
                    />
                  </AnimatePresence>

                  {/* Tiny Floating Top Crown Price Pill (Never blocks center embroidery!) */}
                  {currentProduct && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0709]/68 backdrop-blur-xl border border-[#E8DCC6]/30 shadow-lg whitespace-nowrap">
                      <span className="font-mono text-[10px] font-bold text-[#E8DCC6]">
                        {formatPrice(currentProduct.price)}
                      </span>
                      {savings && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#722F37] text-[#FAF3E7] font-mono text-[8.5px] font-bold">
                          {savings}% OFF
                        </span>
                      )}
                    </div>
                  )}

                  {/* Subtle Prev / Next Buttons on Arch Lower Corners */}
                  <button
                    type="button"
                    aria-label="Previous look"
                    onClick={() =>
                      setLookIndex(
                        (i) =>
                          (i - 1 + spotlightLooks.length) %
                          Math.max(spotlightLooks.length, 1)
                      )
                    }
                    className="absolute bottom-3 left-3 z-20 w-8 h-8 rounded-full bg-[#0C0709]/65 backdrop-blur-md border border-[#E8DCC6]/25 flex items-center justify-center text-[#E8DCC6] hover:bg-[#722F37] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next look"
                    onClick={() =>
                      setLookIndex(
                        (i) => (i + 1) % Math.max(spotlightLooks.length, 1)
                      )
                    }
                    className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-[#0C0709]/65 backdrop-blur-md border border-[#E8DCC6]/25 flex items-center justify-center text-[#E8DCC6] hover:bg-[#722F37] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Below-Image Frosted Info & Quick Seva Dock (Zero overlap on dress!) */}
                {currentProduct && (
                  <div className="mt-2.5 rounded-[22px] bg-[#0C0709]/78 backdrop-blur-xl border border-[#B7A89A]/20 p-3 sm:p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#B7A89A] truncate">
                          {currentLook?.tagline}
                        </p>
                        <h2 className="font-serif text-base sm:text-lg font-bold text-[#FAF3E7] truncate mt-0.5">
                          {currentProduct.name}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomOpen((o) => !o)}
                        className="shrink-0 px-2.5 py-1 rounded-full glass-latte font-mono text-[9px] font-bold uppercase tracking-wider text-[#E8DCC6] cursor-pointer"
                      >
                        {customOpen ? "Done" : "Custom Size"}
                      </button>
                    </div>

                    {/* Optional Expandable Quick Size & Note Drawer */}
                    <AnimatePresence initial={false}>
                      {customOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden space-y-2 pt-1 border-t border-[#B7A89A]/15"
                        >
                          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                            {sizeOptions.map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSelectedSize(sz)}
                                className={`shrink-0 px-2.5 py-1 rounded-full font-mono text-[9.5px] font-bold border cursor-pointer ${
                                  selectedSize === sz
                                    ? "bg-[#E8DCC6] text-[#0C0709] border-[#E8DCC6]"
                                    : "bg-[#160C10] text-[#B7A89A] border-[#B7A89A]/25"
                                }`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={customNote}
                            onChange={(e) => setCustomNote(e.target.value)}
                            placeholder="Optional pagdi / color / temple seva note..."
                            className="w-full h-8 px-2.5 rounded-xl bg-[#160C10] border border-[#B7A89A]/25 text-[11px] text-[#E8DCC6] placeholder:text-[#B7A89A]/55 focus:outline-none"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            currentProduct,
                            selectedSize,
                            1,
                            customNote.trim() || undefined
                          )
                        }
                        className="h-9 rounded-xl bg-gradient-to-r from-[#FAF3E7] to-[#D9C7AB] text-[#0C0709] font-mono text-[10px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add ({selectedSize.split(" ")[0]})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(currentProduct)}
                        className="h-9 rounded-xl glass-latte text-[#E8DCC6] font-mono text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:border-[#E8DCC6]/50 cursor-pointer active:scale-95 transition-transform"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Full View</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Clean Frosted Promise Dock Strip */}
        <div className="mt-9 sm:mt-14 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {[
            {
              icon: Crown,
              title: "Pure Handcrafted Zari",
              sub: "Temple-grade silk, kundan & mulmul in small batches",
            },
            {
              icon: Ruler,
              title: "1–6 No. & Yugal Tailoring",
              sub: "Direct WhatsApp size confirmation with Shaurya",
            },
            {
              icon: Truck,
              title: "Crush-Safe Pan-India Seva",
              sub: "Free delivery in Muzaffarnagar & Noida",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-2xl glass-obsidian px-4 py-3.5 flex items-center gap-3.5"
            >
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#722F37] to-[#4E1D24] border border-[#E8DCC6]/25 flex items-center justify-center text-[#E8DCC6] shrink-0 shadow-md">
                <feat.icon className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#FAF3E7] truncate">
                  {feat.title}
                </p>
                <p className="font-mono text-[10px] text-[#B7A89A] truncate">
                  {feat.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
