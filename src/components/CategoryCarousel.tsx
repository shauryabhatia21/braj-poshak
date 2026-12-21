"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Crown,
  Flower2,
  Gem,
  LampDesk,
  LayoutGrid,
  Sparkles,
  Sun,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { CategoryId } from "@/lib/types";

const CATEGORIES: {
  id: CategoryId;
  title: string;
  sub: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "all",
    title: "All Poshaks",
    sub: "Complete Atelier",
    image: "/images/products/kundan-shahi-poshak.jpg",
    icon: LayoutGrid,
  },
  {
    id: "midrange",
    title: "Mid Range",
    sub: "Pearl & Stone Work",
    image: "/images/products/haldi-kundan-front.jpg",
    icon: Flower2,
  },
  {
    id: "uppermid",
    title: "Upper Mid-Range",
    sub: "Mor Pankh & Kundan",
    image: "/images/products/morpankh-shahi-front.jpg",
    icon: Crown,
  },
  {
    id: "premium",
    title: "Premium Silk",
    sub: "Zari & Kundan",
    image: "/images/products/basant-utsav-poshak.jpg",
    icon: Crown,
  },
  {
    id: "lights",
    title: "LED Poshak",
    sub: "Sandhya Aarti",
    image: "/images/products/jyoti-mahatsav-led-poshak.jpg",
    icon: Sparkles,
  },
  {
    id: "simple",
    title: "Nitya Seva",
    sub: "Pure Mulmul",
    image: "/images/products/nitya-seva-cotton-poshak.jpg",
    icon: Sun,
  },
  {
    id: "shringar",
    title: "Mukut & Haar",
    sub: "Royal Shringar",
    image: "/images/products/morpankh-mukut-bansuri.jpg",
    icon: Gem,
  },
  {
    id: "seva",
    title: "Singhasan",
    sub: "Jhula & Velvet",
    image: "/images/products/velvet-jhula-singhasan.jpg",
    icon: LampDesk,
  },
];

export function CategoryCarousel() {
  const {
    products,
    activeCategory,
    setActiveCategory,
    bestSellersOnly,
    setBestSellersOnly,
  } = useStore();

  const handleSelect = (id: CategoryId) => {
    setBestSellersOnly(false);
    setActiveCategory(id);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#12090C] py-14 sm:py-20 px-4 sm:px-6 border-b border-[#B7A89A]/20 text-[#E8DCC6]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/3 w-96 h-60 rounded-full bg-[#722F37]/24 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto min-w-0">
        <div className="flex items-end justify-between gap-3 mb-7">
          <div>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#B7A89A]">
              Curated Divine Archives ✦
            </p>
            <h2 className="font-display font-bold text-[26px] sm:text-4xl tracking-tight mt-1">
              <span className="text-[#FFF8EC]">Shop by </span>
              <span className="italic text-[#F3C78A] pr-1.5">Collection</span>
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveCategory("all");
              setBestSellersOnly(!bestSellersOnly);
              document
                .getElementById("catalog")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`shrink-0 whitespace-nowrap px-4 py-2.5 rounded-full font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              bestSellersOnly
                ? "bg-gradient-to-r from-[#FAF3E7] to-[#D6C4A8] text-[#0C0709] shadow-[0_8px_24px_rgba(232,220,198,0.3)]"
                : "glass-burgundy text-[#E8DCC6] hover:border-[#E8DCC6]/50"
            }`}
          >
            <Flower2 className="w-3.5 h-3.5" />
            <span>Best Sellers</span>
          </button>
        </div>

        {/* Photo-Rich Arched Collection Cards: Horizontal Swipe on Mobile, 4x2 Grid on Desktop */}
        <div className="flex lg:grid lg:grid-cols-4 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory">
          {CATEGORIES.map((cat, idx) => {
            const count =
              cat.id === "all"
                ? products.length
                : products.filter((p) => p.category === cat.id).length;
            const active = !bestSellersOnly && activeCategory === cat.id;

            return (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.42,
                  delay: idx * 0.055,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileTap={{ scale: 0.95 }}
                whileHover={{ y: -6 }}
                onClick={() => handleSelect(cat.id)}
                className={`group snap-start relative shrink-0 w-[152px] sm:w-[176px] lg:w-auto rounded-[26px] p-2 text-left transition-all cursor-pointer border overflow-hidden ${
                  active
                    ? "bg-gradient-to-b from-[#FAF3E7] via-[#E8DCC6] to-[#D6C4A8] text-[#0C0709] border-[#FAF3E7] shadow-[0_18px_42px_rgba(232,220,198,0.22)]"
                    : "glass-burgundy text-[#E8DCC6] border-[#B7A89A]/25 hover:border-[#E8DCC6]/50"
                }`}
              >
                {/* Arched Poshak Preview Photo */}
                <div className="relative aspect-[4/3.6] rounded-t-[52px] sm:rounded-t-[64px] rounded-b-2xl overflow-hidden bg-[#0C0709]">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0709]/65 via-transparent to-transparent"
                  />
                  <span
                    className={`absolute bottom-2 left-2 w-7 h-7 rounded-xl backdrop-blur-md flex items-center justify-center border ${
                      active
                        ? "bg-[#FAF3E7] text-[#722F37] border-[#FAF3E7]"
                        : "bg-[#0C0709]/65 text-[#E8DCC6] border-[#E8DCC6]/25"
                    }`}
                  >
                    <cat.icon className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Title, Live Count Pill & Subtitle */}
                <div className="px-2 pt-2.5 pb-1.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="font-serif font-bold text-sm leading-tight truncate">
                      {cat.title}
                    </p>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        active
                          ? "bg-[#722F37] text-[#FAF3E7] border-[#722F37]"
                          : "bg-[#0C0709]/75 text-[#F3C78A] border-[#F3C78A]/30"
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <p
                    className={`font-mono text-[10px] mt-0.5 truncate ${
                      active ? "text-[#4E1D24] font-semibold" : "text-[#B7A89A]"
                    }`}
                  >
                    {cat.sub}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
