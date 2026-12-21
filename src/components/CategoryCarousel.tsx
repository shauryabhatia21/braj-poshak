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
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", title: "All Poshaks", sub: "Full Studio", icon: LayoutGrid },
  { id: "premium", title: "Premium Silk", sub: "Zari & Kundan", icon: Crown },
  { id: "lights", title: "LED Poshak", sub: "Aarti Glow", icon: Sparkles },
  { id: "simple", title: "Nitya Seva", sub: "Daily Cotton", icon: Sun },
  { id: "shringar", title: "Mukut & Haar", sub: "Shringar Sets", icon: Gem },
  { id: "seva", title: "Singhasan", sub: "Jhula & Seva", icon: LampDesk },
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
    <section className="w-full overflow-hidden bg-[#12090C] py-12 sm:py-16 px-4 sm:px-6 border-b border-[#B7A89A]/20 text-[#E8DCC6]">
      <div className="max-w-7xl mx-auto min-w-0">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#B7A89A]">
              Sacred Collections ✦
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-[#E8DCC6]">
              Shop by Category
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
                ? "bg-[#E8DCC6] text-[#0C0709] shadow-lg"
                : "glass-burgundy text-[#E8DCC6]"
            }`}
          >
            <Flower2 className="w-3.5 h-3.5" />
            <span>Best Sellers</span>
          </button>
        </div>

        {/* Horizontal Swipeable Cards on Mobile, 6-Col Grid on Desktop */}
        <div className="flex lg:grid lg:grid-cols-6 gap-3 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory">
          {CATEGORIES.map((cat) => {
            const count =
              cat.id === "all"
                ? products.length
                : products.filter((p) => p.category === cat.id).length;
            const active = !bestSellersOnly && activeCategory === cat.id;

            return (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.96 }}
                whileHover={{ y: -3 }}
                onClick={() => handleSelect(cat.id)}
                className={`snap-start shrink-0 w-[144px] sm:w-[168px] lg:w-auto rounded-3xl p-4 text-left transition-all cursor-pointer border ${
                  active
                    ? "bg-gradient-to-br from-[#E8DCC6] to-[#D6C5A9] text-[#0C0709] border-[#E8DCC6] shadow-[0_14px_34px_rgba(0,0,0,0.5)]"
                    : "glass-burgundy text-[#E8DCC6] hover:border-[#E8DCC6]/45"
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <span
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center ${
                      active
                        ? "bg-[#722F37] text-[#E8DCC6]"
                        : "bg-[#E8DCC6]/12 text-[#E8DCC6]"
                    }`}
                  >
                    <cat.icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-[#0C0709]/12 text-[#0C0709]"
                        : "bg-[#E8DCC6]/12 text-[#B7A89A]"
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <p className="font-bold text-sm leading-tight">{cat.title}</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    active ? "text-[#4E1D24]" : "text-[#B7A89A]"
                  }`}
                >
                  {cat.sub}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
