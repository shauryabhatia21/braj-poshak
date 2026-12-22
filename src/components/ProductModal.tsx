"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice, getSavingsPercent } from "@/lib/format";
import { ShaderActionButton } from "./ShaderActionButton";

export function ProductModal() {
  const {
    categories,
    activeProduct,
    setActiveProduct,
    products,
    addToCart,
    buySingleOnWhatsApp,
    wishlistIds,
    toggleWishlist,
    refreshStore,
    showToast,
  } = useStore();

  const [imgIdx, setImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [comboIds, setComboIds] = useState<string[]>([]);
  const [variant, setVariant] = useState("");
  const [qty, setQty] = useState(1);
  const [isGift, setIsGift] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [openAccordion, setOpenAccordion] = useState<
    "specs" | "care" | "shipping"
  >("specs");

  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (activeProduct) {
      setImgIdx(0);
      setLightboxOpen(false);
      setZoomed(false);
      setComboIds([]);
      setVariant(activeProduct.variants[0] || "3 No. (7-8 in)");
      setQty(1);
      setIsGift(false);
      setGiftNote("");
    }
  }, [activeProduct]);

  if (!activeProduct) return null;

  const images =
    activeProduct.images.length > 0
      ? activeProduct.images
      : ["/images/placeholders/poshak-default.svg"];
  const wished = wishlistIds.includes(activeProduct.id);
  const savings = getSavingsPercent(
    activeProduct.price,
    activeProduct.compareAtPrice
  );
  const related = products
    .filter((p) => p.id !== activeProduct.id)
    .slice(0, 4);
  const shringarPairings = products
    .filter(
      (p) =>
        p.id !== activeProduct.id &&
        p.inStock &&
        (p.category === "shringar" || p.category === "seva") &&
        activeProduct.category !== "shringar" &&
        activeProduct.category !== "seva"
    )
    .slice(0, 2);

  const handleLoupeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  const handleAddWithBundle = () => {
    addToCart(activeProduct, variant, qty, isGift ? giftNote : "");
    for (const id of comboIds) {
      const pairing = shringarPairings.find((p) => p.id === id);
      if (pairing) {
        addToCart(pairing, pairing.variants[0], 1, "");
      }
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/#${activeProduct.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: activeProduct.name,
          text: `Check out ${activeProduct.name} on Braj Poshak by Shaurya Bhatia 🪷`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(shareUrl);
    showToast("Product link copied!");
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${activeProduct.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: reviewAuthor,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      if (res.ok) {
        setReviewAuthor("");
        setReviewComment("");
        setReviewRating(5);
        showToast("Thank you for your blessing & review!");
        await refreshStore();
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] h-[100dvh] bg-black/72 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
        onClick={() => setActiveProduct(null)}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          style={{ willChange: "transform" }}
          className="w-full max-w-4xl max-h-[93dvh] sm:max-h-[90dvh] bg-[#160C10]/92 backdrop-blur-2xl text-[#E8DCC6] rounded-t-[28px] sm:rounded-3xl border border-[#B7A89A]/30 overflow-y-auto shadow-2xl"
        >
          {/* Sticky Header */}
          <div className="sticky top-0 z-20 glass-burgundy px-4 py-3 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A]">
              {categories.find((c) => c.id === activeProduct.category)?.label ||
                activeProduct.category}{" "}
              • {imgIdx + 1} OF {images.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                aria-label="Share product"
                className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => toggleWishlist(activeProduct.id)}
                aria-label="Wishlist"
                className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wished ? "fill-[#E8DCC6]" : ""}`} />
              </button>
              <button
                onClick={() => setActiveProduct(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-[#E8DCC6] text-[#0C0709] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Image Gallery with 2x HD Embroidery Loupe Zoom */}
            <div className="md:col-span-6 space-y-3">
              <div
                onPointerMove={handleLoupeMove}
                onClick={() => setZoomed((z) => !z)}
                className={`relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#0C0709] border border-[#B7A89A]/25 ${
                  zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
              >
                <img
                  src={images[imgIdx]}
                  alt={activeProduct.name}
                  style={{
                    transform: zoomed ? "scale(2)" : "scale(1)",
                    transformOrigin: zoomOrigin,
                  }}
                  className="w-full h-full object-cover transition-transform duration-200 select-none"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomed((z) => !z);
                  }}
                  aria-label="Toggle 2x embroidery zoom"
                  className={`absolute bottom-3 left-3 h-9 px-3 rounded-full border font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer ${
                    zoomed
                      ? "bg-[#E8DCC6] text-[#0C0709] border-[#E8DCC6]"
                      : "bg-[#0C0709]/85 text-[#E8DCC6] border-[#B7A89A]/40"
                  }`}
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>1x Reset</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5 text-[#F3C78A]" />
                      <span>2x Embroidery</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Zoom image"
                  className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#0C0709]/85 text-[#E8DCC6] border border-[#B7A89A]/40 flex items-center justify-center cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setImgIdx((i) => (i - 1 + images.length) % images.length)
                      }
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0C0709]/85 text-[#E8DCC6] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setImgIdx((i) => (i + 1) % images.length)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#0C0709]/85 text-[#E8DCC6] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIdx(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                        imgIdx === i
                          ? "border-[#E8DCC6]"
                          : "border-transparent opacity-60"
                      }`}
                    >
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details & Controls */}
            <div className="md:col-span-6 space-y-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {activeProduct.badge && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono text-[10px] font-bold uppercase">
                      {activeProduct.badge}
                    </span>
                  )}
                  <span
                    className={`font-mono text-[10px] font-bold uppercase tracking-widest ${
                      activeProduct.inStock ? "text-[#B7A89A]" : "text-amber-200"
                    }`}
                  >
                    {activeProduct.inStock
                      ? "In Stock • Handcrafted"
                      : "Sold Out"}
                  </span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#E8DCC6] mt-2">
                  {activeProduct.name}
                </h2>

                <div className="mt-2 flex items-baseline gap-3 font-mono">
                  <span className="text-xl font-extrabold text-[#E8DCC6]">
                    {formatPrice(activeProduct.price)}
                  </span>
                  {activeProduct.price !== null &&
                    activeProduct.compareAtPrice !== null &&
                    activeProduct.compareAtPrice > activeProduct.price && (
                      <>
                        <span className="text-sm line-through text-[#B7A89A]">
                          {formatPrice(activeProduct.compareAtPrice)}
                        </span>
                        {savings && (
                          <span className="px-2 py-0.5 rounded-full bg-[#722F37] border border-[#B7A89A]/40 text-[#E8DCC6] text-[10px] font-bold">
                            SAVE {savings}%
                          </span>
                        )}
                      </>
                    )}
                </div>
              </div>

              <p className="text-sm text-[#E8DCC6]/90 leading-relaxed">
                {activeProduct.description}
              </p>

              {/* Variant / Size Selector */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A]">
                    Size / Variant:{" "}
                    <strong className="text-[#E8DCC6]">{variant}</strong>
                  </p>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#B7A89A]">
                    <Ruler className="w-3 h-3" />
                    1–6 No. Guide
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeProduct.variants.map((v) => (
                    <button
                      key={v}
                      onClick={() => setVariant(v)}
                      className={`px-3.5 py-2 rounded-full font-mono text-xs border transition-all cursor-pointer ${
                        variant === v
                          ? "bg-[#E8DCC6] text-[#0C0709] border-[#E8DCC6] font-bold"
                          : "border-[#B7A89A]/35 text-[#E8DCC6]/85 hover:border-[#E8DCC6]"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                    Quantity
                  </p>
                  <div className="inline-flex items-center rounded-full border border-[#B7A89A]/35 bg-[#0C0709]">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-bold">
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty((q) => q + 1)}
                      className="w-10 h-10 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Gift Note Checkbox */}
              <div className="bg-[#0C0709]/80 border border-[#B7A89A]/25 rounded-2xl p-3.5">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isGift}
                    onChange={(e) => setIsGift(e.target.checked)}
                    className="w-4 h-4 accent-[#E8DCC6]"
                  />
                  <Gift className="w-4 h-4 text-[#B7A89A]" />
                  <span className="text-xs sm:text-sm font-medium">
                    Is this a gift? Send a personal message with it
                  </span>
                </label>
                {isGift && (
                  <textarea
                    rows={2}
                    placeholder="Write your seva card or gift note here..."
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    className="mt-2.5 w-full rounded-xl bg-[#160C10] border border-[#B7A89A]/30 px-3 py-2 text-xs text-[#E8DCC6] placeholder:text-[#B7A89A]/65"
                  />
                )}
              </div>

              {/* Complete Thakurji's Shringar 1-Tap Bundle Pairing */}
              {shringarPairings.length > 0 && (
                <div className="rounded-2xl bg-[#0C0709]/85 border border-[#F3C78A]/28 p-3 space-y-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F3C78A] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    <span>Complete Thakurji&apos;s Shringar Set</span>
                  </p>
                  <div className="space-y-1.5">
                    {shringarPairings.map((item) => {
                      const picked = comboIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setComboIds((prev) =>
                              picked
                                ? prev.filter((id) => id !== item.id)
                                : [...prev, item.id]
                            )
                          }
                          className={`w-full flex items-center justify-between gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            picked
                              ? "bg-[#722F37]/45 border-[#F3C78A] text-[#FFF8EC]"
                              : "bg-[#160C10]/80 border-[#B7A89A]/20 text-[#E8DCC6]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={item.images[0]}
                              alt={item.name}
                              className="w-8 h-8 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold truncate">
                                + {item.name}
                              </p>
                              <p className="font-mono text-[9.5px] text-[#F3C78A]">
                                {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase ${
                              picked
                                ? "bg-[#F3C78A] text-[#0C0709]"
                                : "border border-[#B7A89A]/35 text-[#B7A89A]"
                            }`}
                          >
                            {picked ? "Paired ✓" : "+ Pair"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add to Cart + Buy on WhatsApp with WebGL ShaderActionButton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <ShaderActionButton
                  variant="dark"
                  useWebGL={false}
                  disabled={!activeProduct.inStock}
                  onClick={handleAddWithBundle}
                  className="h-12 text-sm font-semibold"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {comboIds.length > 0
                      ? `Add Look + ${comboIds.length} Pairing`
                      : "Add to Cart"}
                  </span>
                </ShaderActionButton>

                <ShaderActionButton
                  variant="cream"
                  useWebGL
                  disabled={!activeProduct.inStock}
                  onClick={() =>
                    buySingleOnWhatsApp(
                      activeProduct,
                      variant,
                      qty,
                      isGift ? giftNote : ""
                    )
                  }
                  className="h-12 text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4 animate-cute-heartbeat" />
                  <span>Buy on WhatsApp</span>
                </ShaderActionButton>
              </div>

              {/* Accordions */}
              <div className="divide-y divide-[#B7A89A]/20 border-y border-[#B7A89A]/20 pt-1">
                {(
                  [
                    {
                      key: "specs",
                      label: "Specifications",
                      body: (
                        <ul className="text-xs text-[#E8DCC6]/85 space-y-1.5">
                          <li>
                            <strong>Fabric &amp; Craft:</strong>{" "}
                            {activeProduct.specs.material}
                          </li>
                          <li>
                            <strong>Thakurji Fit:</strong>{" "}
                            {activeProduct.specs.height}
                          </li>
                          <li>
                            <strong>Seva Packaging:</strong>{" "}
                            {activeProduct.specs.wrapping}
                          </li>
                          <li>
                            <strong>Artisan Guarantee:</strong> 100% handcrafted
                            in Braj style
                          </li>
                        </ul>
                      ),
                    },
                    {
                      key: "care",
                      label: "Care Instructions",
                      body: (
                        <p className="text-xs text-[#E8DCC6]/85">
                          {activeProduct.specs.care}
                        </p>
                      ),
                    },
                    {
                      key: "shipping",
                      label: "Shipping Information",
                      body: (
                        <p className="text-xs text-[#E8DCC6]/85">
                          {activeProduct.specs.dispatch}. Free doorstep delivery
                          in Muzaffarnagar &amp; Noida, plus fast tracked delivery
                          across India.
                        </p>
                      ),
                    },
                  ] as const
                ).map((tab) => (
                  <div key={tab.key} className="py-3">
                    <button
                      onClick={() =>
                        setOpenAccordion(
                          openAccordion === tab.key ? "specs" : tab.key
                        )
                      }
                      className="w-full flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider text-[#E8DCC6] cursor-pointer"
                    >
                      <span>{tab.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          openAccordion === tab.key ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openAccordion === tab.key && (
                      <div className="mt-2">{tab.body}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="px-4 sm:px-6 pb-6 pt-3 border-t border-[#B7A89A]/20 space-y-4">
            <h3 className="font-serif text-lg font-bold">
              Patron Reviews ({activeProduct.reviews.length})
            </h3>

            {activeProduct.reviews.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeProduct.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl bg-[#0C0709]/80 border border-[#B7A89A]/25 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs">
                        {rev.author}
                      </span>
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-3 h-3 fill-[#E8DCC6] text-[#E8DCC6]"
                          />
                        ))}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#E8DCC6]/85">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={submitReview}
              className="rounded-2xl bg-[#0C0709]/80 border border-[#B7A89A]/25 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
            >
              <input
                type="text"
                required
                placeholder="Your name"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                className="sm:col-span-3 h-10 px-3 rounded-xl bg-[#160C10] border border-[#B7A89A]/30 text-xs text-[#E8DCC6]"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="sm:col-span-2 h-10 px-2 rounded-xl bg-[#160C10] border border-[#B7A89A]/30 text-xs text-[#E8DCC6]"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} ★
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Share your experience with Thakurji's poshak..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="sm:col-span-5 h-10 px-3 rounded-xl bg-[#160C10] border border-[#B7A89A]/30 text-xs text-[#E8DCC6]"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="sm:col-span-2 h-10 rounded-xl bg-[#E8DCC6] text-[#0C0709] font-bold text-xs cursor-pointer"
              >
                {submittingReview ? "..." : "Post"}
              </button>
            </form>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="px-4 sm:px-6 pb-8 pt-4 border-t border-[#B7A89A]/20">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A] mb-3">
                YOU MAY ALSO LOVE
              </p>
              <div className="flex gap-3 overflow-x-auto no-scrollbar">
                {related.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveProduct(item)}
                    className="shrink-0 w-36 rounded-2xl bg-[#0C0709]/85 border border-[#B7A89A]/25 p-2 text-left cursor-pointer hover:border-[#E8DCC6]/60"
                  >
                    <img
                      src={
                        item.images[0] ||
                        "/images/placeholders/poshak-default.svg"
                      }
                      alt={item.name}
                      className="w-full aspect-square rounded-xl object-cover"
                    />
                    <p className="mt-1.5 text-xs font-medium line-clamp-1">
                      {item.name}
                    </p>
                    <p className="font-mono text-[10px] text-[#B7A89A]">
                      {formatPrice(item.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Fullscreen Lightbox */}
        {lightboxOpen && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
            className="fixed inset-0 z-[120] bg-black/95 flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={images[imgIdx]}
              alt={activeProduct.name}
              className="max-w-full max-h-[88vh] rounded-2xl object-contain"
            />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
