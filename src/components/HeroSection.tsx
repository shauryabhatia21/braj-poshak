"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  PanInfo,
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
    slug: "royal-blue-dual-peacock-mor-pankh-poshak",
    tag: "Mor Pankh Shahi",
    tagline: "Upper Mid-Range • Dual Peacock Kundan",
  },
  {
    slug: "basant-utsav-zari-silk-poshak",
    tag: "Royal Katan Silk",
    tagline: "Crimson & Hand-Worked Gold Zari",
  },
  {
    slug: "haldi-yellow-kundan-leaf-pearl-poshak",
    tag: "Haldi Kundan",
    tagline: "Mid Range • Silver Leaf & Pearl Work",
  },
  {
    slug: "jyoti-mahatsav-led-aarti-poshak",
    tag: "LED Aarti Halo",
    tagline: "Luminous Concealed Evening Glow",
  },
];

const AARTI_LIGHTS = [
  { left: "14%", top: "24%", delay: "0s" },
  { left: "84%", top: "24%", delay: "0.35s" },
  { left: "8%", top: "54%", delay: "0.7s" },
  { left: "90%", top: "54%", delay: "0.2s" },
  { left: "20%", top: "82%", delay: "0.55s" },
  { left: "78%", top: "82%", delay: "0.9s" },
  { left: "50%", top: "9%", delay: "0.45s" },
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
  const [addedFeedback, setAddedFeedback] = useState(false);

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

  const currentLook =
    spotlightLooks[lookIndex % Math.max(spotlightLooks.length, 1)];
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
  const glare = useMotionTemplate`radial-gradient(circle 250px at ${gx} ${gy}, rgba(243,199,138,0.22), transparent 72%)`;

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

  const stepLook = (delta: number) => {
    const len = Math.max(spotlightLooks.length, 1);
    setLookIndex((prev) => (prev + delta + len) % len);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -36 || info.velocity.x < -280) {
      stepLook(1);
    } else if (info.offset.x > 36 || info.velocity.x > 280) {
      stepLook(-1);
    }
  };

  const handleQuickAdd = () => {
    if (!currentProduct) return;
    addToCart(
      currentProduct,
      selectedSize,
      1,
      customNote.trim() || undefined
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <section
      id="top"
      className="relative w-full overflow-hidden bg-[#0C0709] text-[#E8DCC6] pt-6 pb-14 sm:pt-10 sm:pb-20"
    >
      {/* Dynamic Atmospheric Nebula (Warm Default Aarti Glow) + Subtle Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 futuristic-grid opacity-40 [mask-image:radial-gradient(ellipse_78%_70%_at_50%_35%,#000_25%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(243,199,138,0.22),rgba(114,47,55,0.34)_52%,transparent_75%)] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 -left-24 w-[360px] h-[360px] rounded-full bg-[#B7A89A]/14 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: 2-Shade Brand Headline, Interactive Look Switcher & WebGL CTAs */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-5 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-gold-rim font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8DCC6]"
            >
              <span className="w-2 h-2 rounded-full bg-[#F3C78A] animate-pulse shadow-[0_0_8px_#F3C78A]" />
              <span>
                Handcrafted in <span className="text-[#F3C78A]">Braj</span> • By Shaurya Bhatia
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
              className="space-y-3"
            >
              <h1 className="font-display font-bold text-[clamp(2.8rem,11vw,5.6rem)] leading-[0.98] tracking-tight drop-shadow-[0_10px_36px_rgba(0,0,0,0.65)]">
                <span className="text-[#FFF8EC]">Braj </span>
                <span className="italic font-bold text-two-shade-gold animate-gold-shimmer pr-2">
                  Poshak
                </span>
              </h1>

              <div className="flex items-center justify-center lg:justify-start gap-3">
                <span className="h-[1px] w-7 sm:w-10 bg-gradient-to-r from-transparent to-[#F3C78A]/70 lg:hidden" />
                <p className="font-serif italic font-semibold text-xl sm:text-3xl tracking-wide">
                  <span className="text-[#FAF3E7]">Divine Luxury </span>
                  <span className="text-[#F3C78A]">Attire for Thakurji</span>
                </p>
                <span className="h-[1px] w-7 sm:w-14 bg-gradient-to-r from-[#F3C78A]/70 to-transparent" />
              </div>

              <p className="text-[13px] sm:text-[15px] text-[#B7A89A] max-w-lg mx-auto lg:mx-0 leading-relaxed font-sans">
                Heirloom Katan silk, luminous LED aarti poshaks, and feather-soft mulmul woven with devotion for{" "}
                <span className="text-[#E8DCC6] font-medium">
                  Laddu Gopal &amp; Yugal Sarkar
                </span>
                .
              </p>
            </motion.div>

            {/* Adorable Miniature Look Selector Strip */}
            <div className="pt-1 space-y-2.5">
              <div className="flex items-center justify-center lg:justify-start gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B7A89A]">
                <Sparkles className="w-3.5 h-3.5 text-[#F3C78A]" />
                <span>
                  Tap or Swipe{" "}
                  <span className="text-[#E8DCC6]">Poshak Look</span>
                </span>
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
                          ? "bg-gradient-to-r from-[#FFF8EC] via-[#F3C78A] to-[#E2C290] text-[#0C0709] border-[#F3C78A] shadow-[0_8px_24px_rgba(243,199,138,0.3)]"
                          : "glass-obsidian text-[#E8DCC6] border-[#B7A89A]/25 hover:border-[#F3C78A]/50"
                      }`}
                    >
                      <img
                        src={look.product.images[0] || settings.brandImages?.logo || "/images/logo.jpg"}
                        alt={look.tag}
                        className="w-7 h-7 rounded-full object-cover border border-[#722F37]/40"
                      />
                      <span className="font-sans text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        {look.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dual Signature WebGL ShaderActionButton CTAs (Side-by-Side on Mobile & Desktop) */}
            <div className="pt-1 grid grid-cols-2 sm:inline-flex items-center justify-center lg:justify-start gap-2 sm:gap-3 w-full sm:w-auto">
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
                className="w-full sm:w-auto h-10 sm:h-12 px-2.5 sm:px-6 text-[11px] sm:text-sm font-extrabold whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-cute-heartbeat shrink-0" />
                <span>Collections</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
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
                className="w-full sm:w-auto h-10 sm:h-12 px-2.5 sm:px-6 text-[11px] sm:text-sm font-semibold whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3C78A] shrink-0" />
                <span>WhatsApp Order</span>
              </ShaderActionButton>
            </div>
          </div>

          {/* RIGHT: Swipeable Jharokha Arch With Default Aarti Glow (No Toggle, No Floating Deity Badges) */}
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
              className="relative w-full max-w-[340px] sm:max-w-[400px] mx-auto"
            >
              {/* Celestial Orbital Rings & Permanent Golden Aarti Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-full border border-dotted border-[#F3C78A]/35 animate-spin-slow"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-t-[190px] rounded-b-[42px] blur-xl bg-gradient-to-b from-[#F3C78A]/45 via-[#D97736]/30 to-[#722F37]/30 opacity-90"
              />

              {/* Ornate Jharokha Arch Container */}
              <div className="animate-showcase-float relative rounded-t-[165px] rounded-b-[30px] glass-gold-rim p-2.5 sm:p-3 shadow-[0_28px_72px_rgba(0,0,0,0.75)] overflow-hidden">
                <motion.div
                  aria-hidden="true"
                  style={{ background: glare }}
                  className="pointer-events-none absolute inset-0 z-20"
                />

                {/* Swipeable Clean 100%-Visible Poshak Viewport */}
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.14}
                  onDragEnd={handleDragEnd}
                  className="relative aspect-[4/4.6] rounded-t-[152px] rounded-b-[22px] overflow-hidden bg-[#0C0709] border border-[#F3C78A]/30 touch-pan-y cursor-grab active:cursor-grabbing"
                >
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
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() =>
                        currentProduct && setActiveProduct(currentProduct)
                      }
                      style={{
                        filter: "brightness(1.05) contrast(1.04) saturate(1.1)",
                      }}
                      className="w-full h-full object-cover select-none pointer-events-auto"
                      draggable={false}
                    />
                  </AnimatePresence>

                  {/* Always-Active Soft Candlelight Aarti Micro-LED Sparkle Rim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20"
                  >
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(243,199,138,0.14),transparent_68%)]" />
                    {AARTI_LIGHTS.map((dot, idx) => (
                      <span
                        key={idx}
                        style={{
                          left: dot.left,
                          top: dot.top,
                          animationDelay: dot.delay,
                        }}
                        className="animate-twinkle absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFE8B3] shadow-[0_0_16px_4px_rgba(243,199,138,0.85)]"
                      />
                    ))}
                  </div>

                  {/* Tiny Floating Top Crown Price Pill */}
                  {currentProduct && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C0709]/72 backdrop-blur-xl border border-[#F3C78A]/35 shadow-lg whitespace-nowrap">
                      <span className="font-sans text-[10px] font-bold text-[#F3C78A]">
                        {formatPrice(currentProduct.price)}
                      </span>
                      {savings && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#722F37] text-[#FAF3E7] font-sans text-[8.5px] font-bold">
                          {savings}% OFF
                        </span>
                      )}
                    </div>
                  )}

                  {/* Arch Lower Controls + Slide Dots */}
                  <button
                    type="button"
                    aria-label="Previous look"
                    onClick={() => stepLook(-1)}
                    className="absolute bottom-3 left-3 z-20 w-8 h-8 rounded-full bg-[#0C0709]/68 backdrop-blur-md border border-[#F3C78A]/30 flex items-center justify-center text-[#FAF3E7] hover:bg-[#722F37] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0C0709]/58 backdrop-blur-md border border-[#F3C78A]/20">
                    {spotlightLooks.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={`Look ${i + 1}`}
                        onClick={() => setLookIndex(i)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          i === lookIndex % spotlightLooks.length
                            ? "w-5 bg-[#F3C78A]"
                            : "w-1.5 bg-[#B7A89A]/50"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="Next look"
                    onClick={() => stepLook(1)}
                    className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-[#0C0709]/68 backdrop-blur-md border border-[#F3C78A]/30 flex items-center justify-center text-[#FAF3E7] hover:bg-[#722F37] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </motion.div>

                {/* Below-Image Frosted Info & Quick Seva Dock */}
                {currentProduct && (
                  <div className="mt-2.5 rounded-[22px] bg-[#0C0709]/80 backdrop-blur-xl border border-[#F3C78A]/20 p-3 sm:p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F3C78A] truncate">
                          {currentLook?.tagline}
                        </p>
                        <h2 className="font-serif text-base sm:text-lg font-bold text-[#FFF8EC] truncate mt-0.5">
                          {currentProduct.name}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCustomOpen((o) => !o)}
                        className="shrink-0 px-2.5 py-1 rounded-full glass-latte border-[#F3C78A]/35 font-sans text-[9.5px] font-bold uppercase tracking-wider text-[#F3C78A] cursor-pointer"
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
                                className={`shrink-0 px-2.5 py-1 rounded-full font-sans text-[9.5px] font-bold border cursor-pointer ${
                                  selectedSize === sz
                                    ? "bg-[#F3C78A] text-[#0C0709] border-[#F3C78A]"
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
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={handleQuickAdd}
                        className="h-9 rounded-xl bg-gradient-to-r from-[#FFF8EC] via-[#F3C78A] to-[#DFB472] text-[#0C0709] font-sans text-[10.5px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow cursor-pointer"
                      >
                        {addedFeedback ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#722F37]" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add ({selectedSize.split(" ")[0]})</span>
                          </>
                        )}
                      </motion.button>

                      <button
                        type="button"
                        onClick={() => setActiveProduct(currentProduct)}
                        className="h-9 rounded-xl glass-latte text-[#FAF3E7] font-sans text-[10.5px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:border-[#F3C78A]/50 cursor-pointer active:scale-95 transition-transform"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#F3C78A]" />
                        <span>Full View</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Upgraded Luxury 2-Shade Champagne-Rimmed Promise Strip (Photo 1 Redesign!) */}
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
