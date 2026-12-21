"use client";

import React, { useMemo, useRef, useState } from "react";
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
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  MessageCircle,
  Palette,
  Ruler,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { ShaderActionButton } from "./ShaderActionButton";
import { CategoryId, Product } from "@/lib/types";
import { formatPrice, getSavingsPercent } from "@/lib/format";

const HERO_STYLES: {
  id: CategoryId;
  label: string;
  sub: string;
}[] = [
  { id: "premium", label: "Zari Silk", sub: "Royal Katan" },
  { id: "lights", label: "LED Aarti", sub: "Micro Halo" },
  { id: "simple", label: "Nitya Cotton", sub: "Daily Comfort" },
  { id: "shringar", label: "Shringar", sub: "Mukut & Haar" },
];

const VIGRAHA_SIZES = [
  "1 No.",
  "2 No.",
  "3 No.",
  "4 No.",
  "5 No.",
  "6 No.",
  "Yugal Pair",
];

const SHADE_SWATCHES = [
  {
    id: "burgundy",
    name: "Royal Burgundy",
    swatch: "#722F37",
    glow: "rgba(114, 47, 55, 0.55)",
  },
  {
    id: "champagne",
    name: "Zari Champagne",
    swatch: "#E8DCC6",
    glow: "rgba(232, 220, 198, 0.34)",
  },
  {
    id: "latte",
    name: "Cosmic Latte",
    swatch: "#B7A89A",
    glow: "rgba(183, 168, 154, 0.38)",
  },
  {
    id: "obsidian",
    name: "Midnight Velvet",
    swatch: "#26151B",
    glow: "rgba(130, 56, 68, 0.48)",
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

  const [selectedStyle, setSelectedStyle] = useState<CategoryId>("premium");
  const [selectedSize, setSelectedSize] = useState("3 No.");
  const [selectedShadeId, setSelectedShadeId] = useState("burgundy");
  const [customNote, setCustomNote] = useState("");
  const [pieceCursor, setPieceCursor] = useState(0);

  const selectedShade =
    SHADE_SWATCHES.find((s) => s.id === selectedShadeId) || SHADE_SWATCHES[0];

  const matchingProducts = useMemo<Product[]>(() => {
    const filtered = products.filter((p) => p.category === selectedStyle);
    return filtered.length > 0 ? filtered : products;
  }, [products, selectedStyle]);

  const featuredProduct =
    matchingProducts[pieceCursor % Math.max(matchingProducts.length, 1)] ||
    products[0];

  const savings = featuredProduct
    ? getSavingsPercent(featuredProduct.price, featuredProduct.compareAtPrice)
    : null;

  // 3D Tilt + Pointer Specular Glare for fine-pointer desktop showcase stage
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 220, damping: 24 });
  const rotateY = useTransform(smoothX, [0, 1], [-6, 6]);
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);
  const glareX = useTransform(smoothX, [0, 1], ["12%", "88%"]);
  const glareY = useTransform(smoothY, [0, 1], ["12%", "88%"]);
  const glareBg = useMotionTemplate`radial-gradient(circle 280px at ${glareX} ${glareY}, rgba(232,220,198,0.18), transparent 72%)`;

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    pointerX.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    pointerY.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };

  const resetStageTilt = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  const resolvedVariantLabel = `${selectedSize} • ${selectedShade.name}`;
  const resolvedNote = customNote.trim()
    ? customNote.trim()
    : `Custom tailored via Hero Seva Studio (${resolvedVariantLabel})`;

  const handleExploreStyle = () => {
    setBestSellersOnly(false);
    setActiveCategory(selectedStyle);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDirectCustomOrder = () => {
    if (featuredProduct) {
      buySingleOnWhatsApp(
        featuredProduct,
        resolvedVariantLabel,
        1,
        resolvedNote
      );
      return;
    }
    const cleanPhone = settings.whatsappNumber.replace(/\D/g, "");
    const msg = encodeURIComponent(
      `Jai Shri Krishna! Hi Shaurya, I want to customise a Thakurji Poshak (${selectedSize}, ${selectedShade.name}). Notes: ${resolvedNote}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${msg}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#0C0709] text-[#E8DCC6] pt-4 pb-14 sm:pt-8 sm:pb-20"
    >
      {/* Dynamic Layered Atmospheric Nebula + Perspective Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 futuristic-grid opacity-45 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_35%,#000_25%,transparent_82%)]"
      />
      <div
        aria-hidden="true"
        style={{ background: `radial-gradient(circle 540px at 78% 36%, ${selectedShade.glow}, transparent 70%)` }}
        className="pointer-events-none absolute inset-0 transition-all duration-700"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#722F37]/30 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 w-96 h-72 rounded-full bg-[#B7A89A]/12 blur-[120px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6">
        {/* Main 2-Column Hero Architecture */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center">
          {/* LEFT COLUMN: Editorial Headline + Interactive Seva Customizer + CTAs */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left order-2 lg:order-1 min-w-0">
            {/* Frosted Atelier Pill */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-latte font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#E8DCC6]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8DCC6] animate-cute-heartbeat shrink-0" />
              <span>Vrindavan Heritage × Modern Atelier</span>
            </motion.div>

            {/* Regal Display Headline */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.06 }}
              className="space-y-2.5"
            >
              <h1 className="font-display font-bold text-[clamp(2.45rem,9.5vw,4.7rem)] leading-[0.96] tracking-tight text-[#FAF3E7]">
                Sacred Poshaks,{" "}
                <span className="italic bg-gradient-to-r from-[#FAF3E7] via-[#E8DCC6] to-[#B7A89A] bg-clip-text text-transparent">
                  Stitched in Bhakti.
                </span>
              </h1>
              <p className="text-xs sm:text-[15px] text-[#B7A89A] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Design and preview Thakurji&apos;s handcrafted Katan silk, LED aarti, or daily mulmul attire below—tailored to your exact Vigraha size by{" "}
                <span className="text-[#E8DCC6] font-medium">Shaurya Bhatia</span>.
              </p>
            </motion.div>

            {/* INTERACTIVE FROSTED GLASS SEVA CUSTOMIZER */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="glass-burgundy rounded-[26px] p-4 sm:p-5 text-left space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#B7A89A]/20">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#E8DCC6]" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8DCC6]">
                    Live Seva Customizer
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#B7A89A] uppercase tracking-wider">
                  {selectedSize} • {selectedShade.name}
                </span>
              </div>

              {/* 1. Collection / Finish Mood */}
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B7A89A] block">
                  1. Select Craft Style
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {HERO_STYLES.map((style) => {
                    const active = selectedStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                          setSelectedStyle(style.id);
                          setPieceCursor(0);
                        }}
                        className={`relative px-2.5 py-2 rounded-2xl text-left transition-colors cursor-pointer border ${
                          active
                            ? "text-[#0C0709] border-[#E8DCC6]"
                            : "bg-[#0C0709]/55 text-[#E8DCC6] border-[#B7A89A]/20 hover:border-[#E8DCC6]/40"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroStylePill"
                            transition={{ type: "spring", stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#FAF3E7] to-[#D6C4A8] shadow-md"
                          />
                        )}
                        <span className="relative z-10 block font-bold text-[11px] leading-tight">
                          {style.label}
                        </span>
                        <span
                          className={`relative z-10 block font-mono text-[9px] mt-0.5 ${
                            active ? "text-[#4E1D24]" : "text-[#B7A89A]"
                          }`}
                        >
                          {style.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Vigraha Size Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B7A89A] flex items-center gap-1">
                    <Ruler className="w-3 h-3" />
                    2. Thakurji Size (No.)
                  </span>
                  <span className="font-mono text-[9px] text-[#E8DCC6]/80">
                    Exact fit tailored
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {VIGRAHA_SIZES.map((sz) => {
                    const active = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`relative shrink-0 h-8 px-3 rounded-full font-mono text-[10px] font-bold transition-colors cursor-pointer border ${
                          active
                            ? "text-[#0C0709] border-[#E8DCC6]"
                            : "bg-[#0C0709]/60 text-[#B7A89A] border-[#B7A89A]/25 hover:text-[#E8DCC6]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="heroSizePill"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#E8DCC6]"
                          />
                        )}
                        <span className="relative z-10">{sz}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Shade Aura Swatches + Optional Custom Seva Note */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center pt-0.5">
                <div className="sm:col-span-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B7A89A] flex items-center gap-1 mb-1.5">
                    <Palette className="w-3 h-3" />
                    3. Aura Palette
                  </span>
                  <div className="flex items-center gap-2">
                    {SHADE_SWATCHES.map((swatch) => {
                      const active = selectedShadeId === swatch.id;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          title={swatch.name}
                          aria-label={swatch.name}
                          onClick={() => setSelectedShadeId(swatch.id)}
                          className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                            active ? "scale-110 ring-2 ring-[#E8DCC6] ring-offset-2 ring-offset-[#160C10]" : "opacity-80 hover:opacity-100"
                          }`}
                          style={{ backgroundColor: swatch.swatch }}
                        >
                          {active && (
                            <Check
                              className={`w-3.5 h-3.5 ${
                                swatch.id === "champagne" || swatch.id === "latte"
                                  ? "text-[#0C0709]"
                                  : "text-[#E8DCC6]"
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-7">
                  <label className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B7A89A] block mb-1.5">
                    Custom Seva / Pagdi Note
                  </label>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g. Match Mor Pankh pagdi / festival card"
                    className="w-full h-9 px-3 rounded-xl bg-[#0C0709]/75 border border-[#B7A89A]/28 text-xs text-[#E8DCC6] placeholder:text-[#B7A89A]/55 focus:outline-none focus:border-[#E8DCC6]/60"
                  />
                </div>
              </div>
            </motion.div>

            {/* Dual WebGL ShaderActionButton CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
              <ShaderActionButton
                variant="cream"
                useWebGL
                onClick={handleDirectCustomOrder}
                className="h-12 px-6 text-xs sm:text-sm font-extrabold"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Order Custom Seva on WhatsApp</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </ShaderActionButton>

              <ShaderActionButton
                variant="dark"
                useWebGL
                onClick={handleExploreStyle}
                className="h-12 px-6 text-xs sm:text-sm font-semibold"
              >
                <Sparkles className="w-4 h-4 text-[#E8DCC6]" />
                <span>Explore Full Gallery</span>
              </ShaderActionButton>
            </div>
          </div>

          {/* RIGHT COLUMN: 3D Pointer-Reactive Frosted Glass Couture Stage */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col items-center">
            <motion.div
              ref={stageRef}
              onPointerMove={handleStageMove}
              onPointerLeave={resetStageTilt}
              style={{
                rotateX,
                rotateY,
                transformPerspective: 1000,
                willChange: "transform",
              }}
              className="relative w-full max-w-[390px] sm:max-w-[440px] mx-auto"
            >
              {/* Counter-Rotating Orbital Celestial Halo Behind Showcase */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 sm:-inset-7 flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full border border-dotted border-[#B7A89A]/30 animate-spin-slow" />
                <div className="absolute inset-4 rounded-full border border-dashed border-[#722F37]/55 animate-spin-reverse-slow" />
              </div>

              {/* Frosted Glass Showcase Card */}
              <div className="relative rounded-[30px] glass-obsidian p-2.5 sm:p-3 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.78)]">
                {/* Interactive Mouse Specular Glare */}
                <motion.div
                  aria-hidden="true"
                  style={{ background: glareBg }}
                  className="pointer-events-none absolute inset-0 z-20 rounded-[28px]"
                />

                {/* Product Visual Window */}
                <div className="relative aspect-[4/4.6] sm:aspect-[4/4.5] rounded-[22px] overflow-hidden bg-[#0C0709]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={featuredProduct?.id || "default"}
                      src={
                        featuredProduct?.images[0] ||
                        "/images/products/basant-utsav-poshak.jpg"
                      }
                      alt={featuredProduct?.name || "Braj Poshak Featured Poshak"}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Soft Top & Bottom Scrim for Frosted HUD Contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0709] via-[#0C0709]/20 to-[#0C0709]/45"
                  />

                  {/* Top Frosted HUD Bar */}
                  <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2">
                    <div className="px-3 py-1.5 rounded-full bg-[#0C0709]/65 backdrop-blur-xl border border-[#E8DCC6]/25 flex items-center gap-1.5 shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-[#E8DCC6] animate-pulse" />
                      <span className="font-mono text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#E8DCC6]">
                        {HERO_STYLES.find((s) => s.id === selectedStyle)?.label} Edition
                      </span>
                    </div>

                    {featuredProduct && (
                      <div className="flex items-center gap-1.5">
                        <span className="px-3 py-1.5 rounded-full bg-[#FAF3E7]/92 backdrop-blur-md text-[#0C0709] font-mono text-[11px] font-extrabold shadow-lg">
                          {formatPrice(featuredProduct.price)}
                        </span>
                        {savings && (
                          <span className="px-2 py-1.5 rounded-full bg-[#722F37]/90 backdrop-blur-md border border-[#E8DCC6]/30 text-[#E8DCC6] font-mono text-[9px] font-bold">
                            {savings}% OFF
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bottom Frosted Telemetry Overlay */}
                  {featuredProduct && (
                    <div className="absolute bottom-3 inset-x-3 z-20 rounded-2xl bg-[#12090C]/76 backdrop-blur-2xl border border-[#E8DCC6]/22 p-3 sm:p-3.5 shadow-[inset_0_1px_0_rgba(243,234,217,0.18)]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#B7A89A] truncate">
                            Fit: {selectedSize} • {selectedShade.name}
                          </p>
                          <h2 className="font-serif text-base sm:text-lg font-bold text-[#FAF3E7] truncate mt-0.5">
                            {featuredProduct.name}
                          </h2>
                        </div>

                        {/* Piece Cycle Controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label="Previous piece"
                            onClick={() =>
                              setPieceCursor(
                                (c) =>
                                  (c - 1 + matchingProducts.length) %
                                  Math.max(matchingProducts.length, 1)
                              )
                            }
                            className="w-7 h-7 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] hover:bg-[#E8DCC6]/20 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next piece"
                            onClick={() =>
                              setPieceCursor(
                                (c) =>
                                  (c + 1) % Math.max(matchingProducts.length, 1)
                              )
                            }
                            className="w-7 h-7 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] hover:bg-[#E8DCC6]/20 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Action Row */}
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            addToCart(
                              featuredProduct,
                              resolvedVariantLabel,
                              1,
                              resolvedNote
                            )
                          }
                          className="h-9 rounded-xl bg-gradient-to-r from-[#FAF3E7] to-[#D9C7AB] text-[#0C0709] font-mono text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow cursor-pointer active:scale-95 transition-transform"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add To Bag</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveProduct(featuredProduct)}
                          className="h-9 rounded-xl glass-latte text-[#E8DCC6] font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:border-[#E8DCC6]/50 cursor-pointer active:scale-95 transition-transform"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Piece</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Synchronized Frosted Glass Atelier Promise Strip */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {[
            {
              icon: Crown,
              title: "Pure Temple Handcraft",
              sub: "Zari, kundan & resham curated in small batches",
            },
            {
              icon: Ruler,
              title: "0–8 No. & Yugal Sizing",
              sub: "Interactive fit tailored personally via WhatsApp",
            },
            {
              icon: Truck,
              title: "Crush-Safe Pan-India Seva",
              sub: "Complimentary delivery in Muzaffarnagar & Noida",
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
