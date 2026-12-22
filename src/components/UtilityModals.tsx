"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart,
  Home,
  MessageCircle,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { PolicyKey, useStore } from "./StoreProvider";
import { formatPrice } from "@/lib/format";

export function UtilityModals() {
  const {
    products,
    settings,
    cartCount,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    wishlistOpen,
    setWishlistOpen,
    wishlistIds,
    toggleWishlist,
    setActiveProduct,
    addToCart,
    buySingleOnWhatsApp,
    shareWishlistOnWhatsApp,
    activePolicy,
    setActivePolicy,
    toast,
  } = useStore();

  const [query, setQuery] = useState("");

  const policyCopy: Record<
    Exclude<PolicyKey, null>,
    { title: string; body: string[] }
  > = {
    privacy: {
      title: "Privacy Policy",
      body: [
        `${settings.brandName} ${settings.ownerLine} respects your privacy. Details shared while confirming an order on WhatsApp (name, delivery address, phone number, and Thakurji size notes) are used strictly to prepare and deliver your seva order.`,
        "We never sell or share patron details with third-party marketers.",
      ],
    },
    terms: {
      title: "Terms of Service",
      body: [
        "All Thakurji poshaks, mukuts, and shringar accessories are handcrafted; slight organic variations in embroidery placement and zari shine reflect authentic artisan craftsmanship.",
        `Orders are confirmed personally over WhatsApp (+91 ${settings.whatsappNumber
          .replace(/\D/g, "")
          .replace(/^91/, "")}) before dispatch.`,
      ],
    },
    refund: {
      title: "Refund & Unboxing Policy",
      body: [
        "Because every poshak is crafted and checked specifically for your Thakurji size, orders are final once dispatched.",
        "If an item experiences transit damage, please share an uncut 360° unboxing video within 24 hours of delivery on WhatsApp so our studio can replace or resolve it promptly.",
      ],
    },
    shipping: {
      title: "Shipping Policy",
      body: [
        "Ready-to-ship poshaks dispatch within 2–4 working days; bespoke Zardozi & Yugal Sarkar sets take 5–8 working days.",
        "Complimentary delivery is included across Muzaffarnagar & Noida (UP), with reliable tracked courier service across all of India.",
      ],
    },
    contact: {
      title: "Contact Braj Poshak Studio",
      body: [
        `Studio Founder: Shaurya Bhatia`,
        `WhatsApp Orders & Custom Fitting: +91 92867 75371`,
        `Studio Email: ${settings.contactEmail}`,
        `Locations Served: Muzaffarnagar & Noida (UP) + Pan-India Delivery`,
      ],
    },
  };

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [products, query]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  return (
    <>
      {/* Predictive Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[100] h-[100dvh] bg-black/72 backdrop-blur-md flex items-start justify-center p-3 sm:pt-16"
          >
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -24, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#160C10]/92 backdrop-blur-2xl text-[#E8DCC6] rounded-3xl border border-[#B7A89A]/30 p-4 sm:p-5 shadow-2xl"
            >
              <div className="flex items-center gap-2 border-b border-[#B7A89A]/25 pb-3">
                <Search className="w-4 h-4 text-[#B7A89A]" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search silk poshak, LED, cotton, mukut, singhasan..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-[#E8DCC6] placeholder:text-[#B7A89A]/70 focus:outline-none"
                />
                <button
                  onClick={() => setSearchOpen(false)}
                  className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 max-h-[60vh] overflow-y-auto space-y-2">
                {searchResults.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#B7A89A]">
                    No matching poshaks found. Try &ldquo;LED&rdquo;, &ldquo;silk&rdquo;, or &ldquo;mukut&rdquo;.
                  </p>
                ) : (
                  searchResults.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSearchOpen(false);
                        setActiveProduct(p);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-[#722F37]/25 text-left transition-colors cursor-pointer"
                    >
                      <img
                        src={
                          p.images[0] || "/images/placeholders/poshak-default.svg"
                        }
                        alt={p.name}
                        className="w-12 h-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-sm font-semibold truncate">
                          {p.name}
                        </p>
                        <p className="font-mono text-[10px] font-bold uppercase text-[#B7A89A] mt-0.5">
                          {p.category} •{" "}
                          <span className="text-[#E8DCC6]">
                            {formatPrice(p.price)}
                          </span>
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wishlist Drawer */}
      <AnimatePresence>
        {wishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setWishlistOpen(false)}
            className="fixed inset-0 z-[100] h-[100dvh] bg-black/80 flex justify-end"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{ willChange: "transform" }}
              className="w-full max-w-sm h-[100dvh] bg-[#160C10] text-[#E8DCC6] border-l border-[#B7A89A]/30 flex flex-col pb-[env(safe-area-inset-bottom)]"
            >
              <div className="px-5 py-4 border-b border-[#B7A89A]/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 fill-[#E8DCC6]" />
                  <h2 className="font-serif text-xl font-bold">
                    Saved Poshaks ({wishlistProducts.length})
                  </h2>
                </div>
                <button
                  onClick={() => setWishlistOpen(false)}
                  className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {wishlistProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={shareWishlistOnWhatsApp}
                    className="w-full h-10 rounded-full bg-gradient-to-r from-[#FFF8EC] to-[#F3C78A] text-[#0C0709] font-mono text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Shortlist with Family on WhatsApp</span>
                  </button>
                )}

                {wishlistProducts.length === 0 ? (
                  <p className="text-center text-xs text-[#B7A89A] py-16">
                    Tap the heart icon on any Thakurji poshak to save it here.
                  </p>
                ) : (
                  wishlistProducts.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#0C0709]/85 border border-[#B7A89A]/25 p-3 flex gap-3"
                    >
                      <img
                        src={
                          item.images[0] ||
                          "/images/placeholders/poshak-default.svg"
                        }
                        alt={item.name}
                        className="w-16 h-20 rounded-xl object-cover cursor-pointer"
                        onClick={() => {
                          setWishlistOpen(false);
                          setActiveProduct(item);
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-serif text-sm font-semibold line-clamp-1">
                            {item.name}
                          </p>
                          <button
                            onClick={() => toggleWishlist(item.id)}
                            className="text-[#B7A89A] hover:text-[#E8DCC6] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="font-mono text-xs font-bold text-[#E8DCC6] mt-0.5">
                          {formatPrice(item.price)}
                        </p>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            onClick={() => {
                              setWishlistOpen(false);
                              addToCart(item);
                            }}
                            className="flex-1 h-9 rounded-lg glass-latte font-mono text-[10px] font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Cart</span>
                          </button>
                          <button
                            onClick={() => buySingleOnWhatsApp(item)}
                            className="flex-1 h-9 rounded-lg bg-[#E8DCC6] text-[#0C0709] font-mono text-[10px] font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>Buy</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Policy Modal */}
      <AnimatePresence>
        {activePolicy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePolicy(null)}
            className="fixed inset-0 z-[100] h-[100dvh] bg-black/72 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#160C10]/92 backdrop-blur-2xl text-[#E8DCC6] rounded-t-3xl sm:rounded-3xl border border-[#B7A89A]/30 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold">
                  {policyCopy[activePolicy].title}
                </h2>
                <button
                  onClick={() => setActivePolicy(null)}
                  className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3 text-sm text-[#E8DCC6]/90 leading-relaxed">
                {policyCopy[activePolicy].body.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Glass Bottom Dock (Zero overlap with product Buy buttons) + Desktop WhatsApp FAB */}
      <div className="sm:hidden fixed bottom-2.5 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <nav
          aria-label="Mobile Quick Navigation"
          className="pointer-events-auto mx-auto max-w-md rounded-full glass-command-dock px-2 py-1.5 grid grid-cols-5 items-center gap-1 shadow-[0_18px_44px_rgba(0,0,0,0.8)]"
        >
          <a
            href="#top"
            className="flex flex-col items-center justify-center py-1 text-[#B7A89A] hover:text-[#FAF3E7]"
          >
            <Home className="w-4 h-4" />
            <span className="font-mono text-[8.5px] mt-0.5">Home</span>
          </a>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex flex-col items-center justify-center py-1 text-[#B7A89A] hover:text-[#FAF3E7] cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span className="font-mono text-[8.5px] mt-0.5">Search</span>
          </button>

          <a
            href="#catalog"
            className="flex flex-col items-center justify-center py-1 text-[#F3C78A]"
          >
            <Sparkles className="w-4 h-4" />
            <span className="font-mono text-[8.5px] mt-0.5 font-bold">Gallery</span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex flex-col items-center justify-center py-1 text-[#FAF3E7] cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-2 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#F3C78A] text-[#0C0709] font-mono text-[8px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            )}
            <span className="font-mono text-[8.5px] mt-0.5">Bag</span>
          </button>

          <a
            href={`https://wa.me/${settings.whatsappNumber.replace(
              /\D/g,
              ""
            )}?text=${encodeURIComponent(
              "Jai Shri Krishna! I want to order a Thakurji Poshak from Braj Poshak 🪷"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center py-1 rounded-full bg-gradient-to-tr from-[#722F37] to-[#4E1D24] border border-[#F3C78A]/50 text-[#FFF8EC]"
          >
            <MessageCircle className="w-4 h-4 animate-cute-heartbeat" />
            <span className="font-mono text-[8.5px] mt-0.5 font-bold">Chat</span>
          </a>
        </nav>
      </div>

      <a
        href={`https://wa.me/${settings.whatsappNumber.replace(
          /\D/g,
          ""
        )}?text=${encodeURIComponent(
          "Jai Shri Krishna! I have a question about a Thakurji Poshak on Braj Poshak 🪷"
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="hidden sm:flex fixed bottom-5 right-5 z-40 h-12 px-4 rounded-full bg-gradient-to-tr from-[#722F37] to-[#4E1D24] text-[#E8DCC6] font-mono font-bold text-xs shadow-[0_12px_32px_rgba(0,0,0,0.65)] border border-[#B7A89A]/60 items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-transform"
      >
        <MessageCircle className="w-4 h-4 text-[#E8DCC6] animate-cute-heartbeat" />
        <span>WhatsApp Studio</span>
      </a>

      {/* Toast Notification (z-[130] above all modals) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[130] max-w-[92vw] truncate px-4 py-2.5 rounded-full bg-[#E8DCC6] text-[#0C0709] border border-[#722F37]/30 font-bold text-xs shadow-2xl flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#722F37] shrink-0" />
            <span className="truncate">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
