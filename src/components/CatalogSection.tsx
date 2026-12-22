"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Heart,
  MessageCircle,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice, getSavingsPercent } from "@/lib/format";
import { CategoryId, Product } from "@/lib/types";

type SortOption =
  | "featured"
  | "best-selling"
  | "title-asc"
  | "title-desc"
  | "price-asc"
  | "price-desc"
  | "newest";

type AvailabilityFilter = "all" | "in-stock" | "sold-out";

const CATEGORY_TABS: { id: CategoryId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "midrange", label: "Mid Range" },
  { id: "uppermid", label: "Upper Mid-Range" },
  { id: "premium", label: "Premium Silk" },
  { id: "lights", label: "LED Aarti" },
  { id: "simple", label: "Nitya Seva" },
  { id: "shringar", label: "Mukut & Shringar" },
  { id: "seva", label: "Singhasan & Seva" },
];

const CATEGORY_LABELS: Record<Exclude<CategoryId, "all">, string> = {
  midrange: "Mid Range",
  uppermid: "Upper Mid-Range",
  premium: "Premium Silk",
  lights: "LED Aarti",
  simple: "Nitya Seva",
  shringar: "Shringar",
  seva: "Seva",
};

export function CatalogSection() {
  const {
    categories,
    products,
    activeCategory,
    setActiveCategory,
    bestSellersOnly,
    setBestSellersOnly,
  } = useStore();

  const categoryTabs = useMemo(
    () => [
      { id: "all" as CategoryId, label: "All" },
      ...categories.map((c) => ({ id: c.id as CategoryId, label: c.label })),
    ],
    [categories]
  );

  const categoryLabelMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of categories) m.set(c.id, c.label);
    return m;
  }, [categories]);

  const [showFilters, setShowFilters] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (bestSellersOnly) {
      list = list.filter((p) => p.isBestSeller);
    }
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (availability === "in-stock") {
      list = list.filter((p) => p.inStock);
    } else if (availability === "sold-out") {
      list = list.filter((p) => !p.inStock);
    }

    const minNum = minPrice ? Number(minPrice) : null;
    const maxNum = maxPrice ? Number(maxPrice) : null;
    if (minNum !== null && Number.isFinite(minNum)) {
      list = list.filter((p) => p.price !== null && p.price >= minNum);
    }
    if (maxNum !== null && Number.isFinite(maxNum)) {
      list = list.filter((p) => p.price !== null && p.price <= maxNum);
    }

    switch (sortBy) {
      case "best-selling":
        list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
      case "title-asc":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "title-desc":
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "price-asc":
        list.sort(
          (a, b) =>
            (a.price ?? Number.MAX_SAFE_INTEGER) -
            (b.price ?? Number.MAX_SAFE_INTEGER)
        );
        break;
      case "price-desc":
        list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
        break;
      case "newest":
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        break;
    }

    return list;
  }, [
    products,
    activeCategory,
    bestSellersOnly,
    availability,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const resetFilters = () => {
    setActiveCategory("all");
    setBestSellersOnly(false);
    setAvailability("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("featured");
  };

  return (
    <section
      id="catalog"
      className="w-full overflow-hidden bg-[linear-gradient(180deg,#0C0709_0%,#160C10_50%,#0C0709_100%)] py-12 sm:py-20 px-4 sm:px-6 text-[#E8DCC6]"
    >
      <div className="max-w-7xl mx-auto min-w-0">
        {/* Heading + Filter Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#B7A89A]">
              {bestSellersOnly ? "Patron Favorites ✦" : "Sacred Collection ✦"}
            </p>
            <h2 className="font-display font-bold text-[25px] min-[390px]:text-[28px] sm:text-4xl leading-tight mt-0.5 pr-2">
              {bestSellersOnly ? (
                <>
                  <span className="text-[#FFF8EC]">Best Selling </span>
                  <span className="italic text-[#F3C78A] pr-1.5">Poshaks</span>
                </>
              ) : (
                <>
                  <span className="text-[#FFF8EC]">Thakurji Poshak </span>
                  <span className="italic text-[#F3C78A] pr-1.5">Gallery</span>
                </>
              )}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters((s) => !s)}
              className={`h-10 px-4 rounded-full font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                showFilters
                  ? "bg-[#E8DCC6] text-[#0C0709]"
                  : "glass-burgundy text-[#E8DCC6]"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter &amp; Sort</span>
            </button>

            <span className="font-mono text-xs text-[#B7A89A] px-2">
              {filteredProducts.length} items
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4">
          {categoryTabs.map((tab) => {
            const active = !bestSellersOnly && activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setBestSellersOnly(false);
                  setActiveCategory(tab.id);
                }}
                className={`shrink-0 h-10 px-4 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-[#E8DCC6] text-[#0C0709] shadow-lg"
                    : "glass-obsidian text-[#B7A89A] hover:text-[#E8DCC6] hover:border-[#E8DCC6]/40"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <button
            onClick={() => setBestSellersOnly(!bestSellersOnly)}
            className={`shrink-0 h-10 px-4 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              bestSellersOnly
                ? "bg-[#E8DCC6] text-[#0C0709] shadow-lg"
                : "glass-obsidian text-[#B7A89A]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Best Sellers</span>
          </button>
        </div>

        {/* Expandable Facets Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="glass-burgundy rounded-3xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                    Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) =>
                      setAvailability(e.target.value as AvailabilityFilter)
                    }
                    className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-sm text-[#E8DCC6]"
                  >
                    <option value="all">All Products</option>
                    <option value="in-stock">In Stock</option>
                    <option value="sold-out">Sold Out</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                    Price From (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-sm text-[#E8DCC6] placeholder:text-[#B7A89A]/60"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                    Price To (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-sm text-[#E8DCC6] placeholder:text-[#B7A89A]/60"
                  />
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                      Sort By
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-sm text-[#E8DCC6]"
                    >
                      <option value="featured">Featured</option>
                      <option value="best-selling">Best Selling</option>
                      <option value="title-asc">Alphabetically, A-Z</option>
                      <option value="title-desc">Alphabetically, Z-A</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="newest">Date: New to Old</option>
                    </select>
                  </div>
                  <button
                    onClick={resetFilters}
                    title="Reset filters"
                    className="h-10 w-10 rounded-xl bg-[#E8DCC6] text-[#0C0709] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Grid: 2 Columns on Mobile, 3-4 on Tablet/Desktop */}
        {filteredProducts.length === 0 ? (
          <div className="glass-burgundy rounded-3xl p-10 text-center">
            <p className="font-serif text-xl">
              No matching Thakurji poshaks found.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                categoryLabel={
                  categoryLabelMap.get(product.category) ||
                  CATEGORY_LABELS[product.category] ||
                  product.category
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ProductCard({
  product,
  index,
  categoryLabel,
}: {
  product: Product;
  index: number;
  categoryLabel: string;
}) {
  const {
    setActiveProduct,
    addToCart,
    buySingleOnWhatsApp,
    wishlistIds,
    toggleWishlist,
  } = useStore();

  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0] || "3 No. (7-8 in)"
  );
  const [imgSide, setImgSide] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const wished = wishlistIds.includes(product.id);
  const savings = getSavingsPercent(product.price, product.compareAtPrice);
  const hasBackView = product.images.length > 1;
  const activeSrc =
    product.images[imgSide % Math.max(product.images.length, 1)] ||
    "/images/placeholders/poshak-default.svg";
  const avgRating =
    product.reviews.length > 0
      ? (
          product.reviews.reduce((a, r) => a + r.rating, 0) /
          product.reviews.length
        ).toFixed(1)
      : null;

  const handleCardAdd = () => {
    addToCart(product, selectedVariant, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1150);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.45,
        delay: (index % 4) * 0.055,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{ y: -6 }}
      className="group glass-burgundy filigree-card rounded-[22px] sm:rounded-3xl overflow-hidden flex flex-col justify-between hover:shadow-[0_24px_56px_rgba(114,47,55,0.45)] hover:border-[#F3C78A]/65 transition-all duration-300"
    >
      {/* 4:5 Image Frame */}
      <div className="relative aspect-[4/5] bg-[#0C0709] overflow-hidden ring-1 ring-inset ring-[#F3C78A]/18">
        <button
          onClick={() => setActiveProduct(product)}
          className="w-full h-full block cursor-pointer"
        >
          <img
            src={activeSrc}
            alt={product.name}
            style={{ filter: "brightness(1.03) contrast(1.03) saturate(1.06)" }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-106"
          />
          {hasBackView && imgSide === 0 && (
            <img
              src={product.images[1]}
              alt={`${product.name} back view`}
              className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
            />
          )}
        </button>

        {/* Warm Temple Studio Vignette Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,transparent_54%,rgba(12,7,9,0.52)_100%)]"
        />

        {/* Mobile + Touch Front / Back View Flipper Pill (for multi-photo poshaks) */}
        {hasBackView && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setImgSide((s) => (s + 1) % product.images.length);
            }}
            className="absolute bottom-2 left-2 z-20 px-2 py-1 rounded-full bg-[#0C0709]/82 backdrop-blur-md border border-[#F3C78A]/45 text-[#FAF3E7] font-mono text-[8.5px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md cursor-pointer active:scale-90 transition-transform"
          >
            <RefreshCw className="w-2.5 h-2.5 text-[#F3C78A]" />
            <span>{imgSide === 0 ? "Back ↻" : "Front ↻"}</span>
          </button>
        )}

        {/* Subtle Hover Quick View Pill */}
        <button
          type="button"
          onClick={() => setActiveProduct(product)}
          className="hidden sm:flex opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0C0709]/78 backdrop-blur-xl border border-[#E8DCC6]/35 text-[#FAF3E7] font-mono text-[9.5px] font-bold uppercase tracking-wider cursor-pointer shadow-lg"
        >
          Quick View
        </button>

        {/* Subtle Twinkle Indicator for LED Poshaks */}
        {product.category === "lights" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 bottom-2 flex justify-around"
          >
            {[0, 0.3, 0.6, 0.9].map((delay, i) => (
              <span
                key={i}
                style={{ animationDelay: `${delay}s` }}
                className="animate-twinkle w-2 h-2 rounded-full bg-[#E8DCC6] shadow-[0_0_8px_#E8DCC6]"
              />
            ))}
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {!product.inStock && (
            <span className="px-2 py-0.5 rounded-full bg-[#0C0709]/75 backdrop-blur-md border border-[#B7A89A]/40 text-[#E8DCC6] font-mono text-[9px] font-bold uppercase tracking-wider">
              Sold Out
            </span>
          )}
          {product.inStock && product.badge && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3E7]/90 backdrop-blur-md text-[#0C0709] font-mono text-[9px] font-extrabold uppercase tracking-wider shadow">
              {product.badge}
            </span>
          )}
          {savings && (
            <span className="px-2 py-0.5 rounded-full bg-[#722F37]/88 backdrop-blur-md border border-[#E8DCC6]/40 text-[#E8DCC6] font-mono text-[9px] font-bold uppercase">
              {savings}% OFF
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          aria-label="Save to wishlist"
          onClick={() => toggleWishlist(product.id)}
          className="absolute top-2 right-2 w-9 h-9 rounded-full bg-[#0C0709]/60 backdrop-blur-md border border-[#B7A89A]/45 flex items-center justify-center text-[#E8DCC6] active:scale-90 transition-transform cursor-pointer shadow-md"
        >
          <Heart className={`w-4 h-4 ${wished ? "fill-[#E8DCC6]" : ""}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-1 font-mono text-[10px] uppercase tracking-wider text-[#B7A89A]">
            <span>{categoryLabel}</span>
            {avgRating && (
              <span className="flex items-center gap-0.5 text-[#E8DCC6]">
                <Star className="w-3 h-3 fill-[#E8DCC6]" />
                {avgRating}
              </span>
            )}
          </div>

          <button
            onClick={() => setActiveProduct(product)}
            className="mt-1 text-left w-full cursor-pointer"
          >
            <h3 className="font-serif text-sm sm:text-base font-bold text-[#E8DCC6] line-clamp-2 leading-snug group-hover:underline">
              {product.name}
            </h3>
          </button>

          {/* Variant / Size Pills */}
          {product.variants.length > 0 && (
            <div className="mt-2 flex items-center gap-1 overflow-x-auto no-scrollbar">
              {product.variants.slice(0, 3).map((variant) => {
                const isSel = selectedVariant === variant;
                return (
                  <button
                    key={variant}
                    onClick={() => setSelectedVariant(variant)}
                    className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[9px] sm:text-[10px] border transition-all cursor-pointer ${
                      isSel
                        ? "bg-[#E8DCC6] border-[#E8DCC6] text-[#0C0709] font-bold"
                        : "bg-[#0C0709]/60 border-[#B7A89A]/30 text-[#B7A89A]"
                    }`}
                  >
                    {isSel && <Check className="w-2.5 h-2.5 inline mr-0.5" />}
                    {variant}
                  </button>
                );
              })}
            </div>
          )}

          {/* Price Pill */}
          <div className="mt-2.5 flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {product.price !== null ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono text-xs sm:text-sm font-extrabold shadow-sm">
                {formatPrice(product.price)}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#722F37]/50 border border-[#B7A89A]/35 text-[#E8DCC6] font-mono text-[11px] font-medium italic">
                {formatPrice(product.price)}
              </span>
            )}
            {product.price !== null &&
              product.compareAtPrice !== null &&
              product.compareAtPrice > product.price && (
                <>
                  <span className="font-mono text-[11px] line-through text-[#B7A89A]/70">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                  {savings && (
                    <span className="px-2 py-0.5 rounded-full bg-[#722F37]/60 text-[#E8DCC6] font-mono text-[10px] font-bold">
                      {savings}% OFF
                    </span>
                  )}
                </>
              )}
          </div>
        </div>

        {/* Thumb-Friendly Single-Line Dual Bottom CTAs */}
        <div className="grid grid-cols-[1fr_1.32fr] sm:grid-cols-2 gap-1.5 pt-1">
          <motion.button
            whileTap={{ scale: 0.92 }}
            disabled={!product.inStock}
            onClick={handleCardAdd}
            className={`btn-cute-shine h-9 sm:h-10 px-1.5 sm:px-3 rounded-xl text-[10px] sm:text-[11px] font-bold whitespace-nowrap flex items-center justify-center gap-1 disabled:opacity-40 transition-all cursor-pointer ${
              justAdded
                ? "bg-[#722F37] text-[#FAF3E7] border border-[#F3C78A]/60"
                : "glass-latte hover:border-[#F3C78A]/45 text-[#FAF3E7]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#F3C78A]" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#F3C78A]" />
                <span>Cart</span>
              </>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.94 }}
            disabled={!product.inStock}
            onClick={() => buySingleOnWhatsApp(product, selectedVariant, 1)}
            className="btn-cute-shine h-9 sm:h-10 px-2 sm:px-3 rounded-xl bg-gradient-to-r from-[#FFF8EC] via-[#F3C78A] to-[#DFA663] border border-[#FFF8EC]/60 text-[#0C0709] text-[10px] sm:text-[11px] font-extrabold tracking-tight whitespace-nowrap flex items-center justify-center gap-1 disabled:opacity-40 shadow-[0_6px_18px_rgba(243,199,138,0.28)] transition-all cursor-pointer"
          >
            <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Buy Now</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
