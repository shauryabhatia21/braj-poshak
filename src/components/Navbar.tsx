"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Crown,
  Flower2,
  Gem,
  Heart,
  LampDesk,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { CategoryId } from "@/lib/types";
import { ShaderActionButton } from "./ShaderActionButton";
import { createTopDockController } from "@/shaders/animated-top-dock/topDockController";

function iconForCategory(
  id: CategoryId
): React.ComponentType<{ className?: string }> {
  switch (id) {
    case "all":
      return LayoutGrid;
    case "midrange":
      return Flower2;
    case "uppermid":
      return Award;
    case "premium":
      return Crown;
    case "lights":
      return Sparkles;
    case "simple":
      return Sun;
    case "shringar":
      return Gem;
    case "seva":
      return LampDesk;
    default:
      return Sparkles;
  }
}

export function Navbar() {
  const {
    categories,
    settings,
    cartCount,
    wishlistIds,
    setCartOpen,
    setSearchOpen,
    setWishlistOpen,
    menuOpen,
    setMenuOpen,
    activeCategory,
    setActiveCategory,
    bestSellersOnly,
    setBestSellersOnly,
    chimeEnabled,
    toggleChime,
    showToast,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dockRef = useRef<HTMLElement | null>(null);

  const logoSrc = settings.brandImages?.logo || "/images/logo.jpg";

  const navItems = useMemo(
    () => [
      {
        id: "all" as CategoryId,
        shortLabel: "All",
        label: "All Poshaks",
        tag: "01",
        icon: LayoutGrid,
      },
      ...categories.map((cat, idx) => ({
        id: cat.id as CategoryId,
        shortLabel: cat.shortLabel || cat.label,
        label: cat.label,
        tag: String(idx + 2).padStart(2, "0"),
        icon: iconForCategory(cat.id),
      })),
    ],
    [categories]
  );

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Wire ThreeUI proximity spring magnification physics onto desktop command dock pills
  useEffect(() => {
    const el = dockRef.current;
    if (!el) return;
    const destroy = createTopDockController(el, () => ({
      proximity: 118,
      spring: 0.2,
      damping: 0.72,
      widthGrowth: 15,
      heightGrowth: 7,
      drop: 1.5,
      lockTrack: true,
    }));
    return destroy;
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [menuOpen]);

  const handleNavClick = (cat: CategoryId) => {
    setBestSellersOnly(false);
    setActiveCategory(cat);
    setMenuOpen(false);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const copyCoupon = () => {
    navigator.clipboard?.writeText("BRAJ10");
    showToast("Code BRAJ10 copied! Apply in bag.");
  };

  return (
    <>
      {/* Top Burgundy Frosted Marquee Strip */}
      <div className="relative z-50 bg-gradient-to-r from-[#5E232A] via-[#722F37] to-[#5E232A] text-[#E8DCC6] border-b border-[#B7A89A]/25 overflow-hidden">
        <div className="py-1.5 sm:py-2 flex items-center">
          <div className="animate-marquee flex items-center gap-8 text-[10px] sm:text-[11px] font-mono font-medium tracking-[0.16em] uppercase whitespace-nowrap">
            {[...settings.announcements, ...settings.announcements].map(
              (msg, idx) => (
                <button
                  key={idx}
                  onClick={copyCoupon}
                  className="flex items-center gap-2.5 hover:text-white transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-[#E8DCC6]/80 shrink-0" />
                  <span>{msg}</span>
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Unified Floating Frosted-Glass ThreeUI Command Bar */}
      <div className="sticky top-0 z-40 px-2 sm:px-5 pt-2 sm:pt-3 pb-1 pointer-events-none">
        <header
          data-dock-frame
          className={`pointer-events-auto max-w-7xl mx-auto rounded-full glass-command-dock transition-all duration-300 ${
            scrolled
              ? "px-2 sm:px-3.5 py-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.78)] border-[#E8DCC6]/28"
              : "px-2 sm:px-4 py-1.5 sm:py-2"
          }`}
        >
          <div className="flex items-center justify-between gap-1 sm:gap-3">
            {/* LEFT: Mobile Drawer + Search | Desktop Regal Brand Identity */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
                className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] active:scale-95 transition-transform cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search poshaks"
                className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] active:scale-95 transition-transform cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              {/* Desktop Brand Lockup (Command Bar Left Slot) */}
              <a
                href="#top"
                className="hidden lg:flex items-center gap-2.5 pl-1 pr-2 group shrink-0"
              >
                <div className="relative w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#722F37] via-[#F3C78A] to-[#B7A89A] shadow-lg group-hover:scale-105 transition-transform">
                  <img
                    src={logoSrc}
                    alt="Braj Poshak"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-display text-[20px] xl:text-[22px] font-bold tracking-tight whitespace-nowrap">
                    <span className="text-[#FFF8EC]">Braj </span>
                    <span className="italic text-[#F3C78A]">Poshak</span>
                  </span>
                  <span className="font-sans text-[8.5px] font-semibold tracking-[0.2em] uppercase text-[#B7A89A] mt-0.5">
                    {settings.ownerLine}
                    <span className="hidden xl:inline text-[#F3C78A]/85"> • Sacred Atelier</span>
                  </span>
                </div>
              </a>
            </div>

            {/* CENTER: Mobile Centered Brand Wordmark (2-shade, never truncated) */}
            <a
              href="#top"
              className="flex lg:hidden items-center gap-1.5 sm:gap-2 group shrink-0"
            >
              <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full p-[1.5px] bg-gradient-to-tr from-[#722F37] via-[#F3C78A] to-[#B7A89A] shadow-md shrink-0">
                <img
                  src={logoSrc}
                  alt="Braj Poshak logo"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-[15px] min-[380px]:text-[17px] sm:text-[20px] font-bold tracking-tight whitespace-nowrap">
                  <span className="text-[#FFF8EC]">Braj </span>
                  <span className="italic text-[#F3C78A]">Poshak</span>
                </span>
                <span className="font-sans text-[6.5px] min-[380px]:text-[7.5px] sm:text-[8px] font-semibold tracking-[0.14em] sm:tracking-[0.18em] uppercase whitespace-nowrap text-[#B7A89A] mt-0.5">
                  {settings.ownerLine}
                </span>
              </div>
            </a>

            {/* CENTER: Desktop ThreeUI Proximity Spring Command Dock */}
            <nav
              ref={dockRef}
              aria-label="Primary Braj Poshak Collections"
              className="hidden lg:flex items-center justify-center gap-1 px-1.5 py-1 rounded-full bg-[#0C0709]/55 border border-[#B7A89A]/18 shadow-[inset_0_1px_0_rgba(232,220,198,0.08)]"
            >
              {navItems.slice(0, 6).map((item) => {
                const isActive = !bestSellersOnly && activeCategory === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    data-dock-item
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative h-9 px-3.5 rounded-full flex items-center justify-center gap-1.5 font-sans text-[12px] font-semibold whitespace-nowrap transition-colors cursor-pointer select-none ${
                      isActive
                        ? "text-[#0C0709]"
                        : "text-[#B7A89A] hover:text-[#FAF3E7] hover:bg-[#722F37]/25"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="topDockActivePill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#FAF3E7] to-[#DCCAB0] shadow-[0_4px_16px_rgba(232,220,198,0.3)] -z-0"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                    <span className="relative z-10">{item.shortLabel}</span>
                  </button>
                );
              })}
            </nav>

            {/* RIGHT: Search, Wishlist & Highlighted Bag CTA */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <span className="hidden lg:block h-5 w-px bg-[#B7A89A]/20 mr-0.5" />

              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="hidden lg:flex items-center gap-2 h-9 px-3.5 rounded-full glass-latte font-mono text-[11px] font-medium text-[#E8DCC6] hover:border-[#E8DCC6]/50 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#B7A89A]" />
                <span>Search</span>
              </button>

              <button
                onClick={toggleChime}
                aria-label={chimeEnabled ? "Mute chimes" : "Enable temple chimes"}
                title={chimeEnabled ? "Mute chimes" : "Enable temple chimes"}
                className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center border transition-all cursor-pointer ${
                  chimeEnabled
                    ? "bg-[#722F37]/75 border-[#F3C78A]/60 text-[#F3C78A]"
                    : "glass-latte text-[#B7A89A] hover:text-[#E8DCC6]"
                }`}
              >
                {chimeEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() => setWishlistOpen(true)}
                aria-label="Open wishlist"
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] active:scale-95 hover:border-[#E8DCC6]/50 transition-all cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#722F37] border border-[#E8DCC6]/60 text-[#E8DCC6] font-mono text-[8.5px] font-bold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCartOpen(true)}
                aria-label="Open bag"
                className="btn-cute-shine relative h-8 sm:h-10 px-2 sm:px-4 rounded-full bg-gradient-to-b from-[#FAF3E7] via-[#E8DCC6] to-[#D4C0A1] text-[#0C0709] font-bold flex items-center gap-1 sm:gap-1.5 shadow-[0_8px_24px_rgba(232,220,198,0.22)] active:scale-95 transition-transform cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider font-extrabold">
                  Bag
                </span>
                <span className="min-w-[16px] sm:min-w-[18px] h-[16px] sm:h-[18px] px-1 rounded-full bg-[#722F37] text-[#E8DCC6] font-mono text-[9.5px] sm:text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Slide-In Navigation Drawer via Portal */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-[100] h-[100dvh] w-full bg-black/70 backdrop-blur-md"
                onClick={() => setMenuOpen(false)}
              >
                <motion.aside
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ willChange: "transform" }}
                  className="w-[86%] max-w-sm h-[100dvh] bg-[#140A0E]/92 backdrop-blur-2xl border-r border-[#B7A89A]/25 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] flex flex-col justify-between overflow-y-auto shadow-2xl text-[#E8DCC6]"
                >
                  <div>
                    <div className="flex items-center justify-between pb-5 border-b border-[#B7A89A]/20">
                      <div className="flex items-center gap-3">
                        <img
                          src={logoSrc}
                          alt="Braj Poshak"
                          className="w-11 h-11 rounded-full border border-[#B7A89A]/50 object-cover"
                        />
                        <div>
                          <p className="font-display text-xl font-bold tracking-tight">
                            <span className="text-[#FFF8EC]">Braj </span>
                            <span className="italic text-[#F3C78A]">Poshak</span>
                          </p>
                          <p className="font-sans text-[9px] font-semibold uppercase tracking-widest text-[#B7A89A] mt-0.5">
                            {settings.ownerLine}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close menu"
                        className="w-10 h-10 rounded-full glass-latte flex items-center justify-center text-[#E8DCC6] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-5 space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B7A89A] px-2 pb-1">
                        Thakurji Collections
                      </p>
                      {navItems.map((item) => {
                        const isActive = !bestSellersOnly && activeCategory === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleNavClick(item.id)}
                            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#E8DCC6] text-[#0C0709] font-bold"
                                : "hover:bg-[#722F37]/25 active:bg-[#722F37]/35 text-[#E8DCC6]"
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <span
                                className={`font-mono text-[11px] ${
                                  isActive ? "text-[#722F37]" : "text-[#B7A89A]"
                                }`}
                              >
                                {item.tag}
                              </span>
                              <span className="text-base font-medium">
                                {item.label}
                              </span>
                            </span>
                            <ArrowUpRight className="w-4 h-4 opacity-75" />
                          </button>
                        );
                      })}

                      <button
                        onClick={() => {
                          setBestSellersOnly(true);
                          setActiveCategory("all");
                          setMenuOpen(false);
                          document
                            .getElementById("catalog")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-3 rounded-2xl glass-burgundy text-[#E8DCC6] mt-3 cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <Sparkles className="w-4 h-4 text-[#E8DCC6]" />
                          <span className="text-base font-medium">
                            Best Sellers
                          </span>
                        </span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#B7A89A]/20 space-y-3">
                    <ShaderActionButton
                      variant="cream"
                      useWebGL={false}
                      href={`https://wa.me/${settings.whatsappNumber.replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        "Jai Shri Krishna! I would love to order a custom Thakurji poshak from Braj Poshak 🪷"
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-4 text-xs sm:text-sm font-bold"
                    >
                      <span>Custom Poshak on WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </ShaderActionButton>
                    <div className="rounded-2xl bg-[#0C0709]/80 border border-[#F3C78A]/25 px-3 py-2 text-center">
                      <p className="font-sans text-[9px] font-bold tracking-[0.2em] uppercase text-[#F3C78A]/85">
                        Designed &amp; Created By
                      </p>
                      <p className="font-serif italic text-base font-bold text-[#FAF3E7] leading-tight mt-0.5">
                        Shaurya Bhatia
                      </p>
                    </div>
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
