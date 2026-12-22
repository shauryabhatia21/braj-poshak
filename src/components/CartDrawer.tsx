"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice } from "@/lib/format";
import { ShaderActionButton } from "./ShaderActionButton";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSummary,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    orderGiftNote,
    setOrderGiftNote,
    buyCartOnWhatsApp,
    settings,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    setCouponMsg(null);
    const result = await applyCouponCode(couponInput);
    setCheckingCoupon(false);
    if (!result.ok) {
      setCouponMsg(result.error || "Invalid coupon.");
    } else {
      setCouponInput("");
      setCouponMsg(null);
    }
  };

  const phoneDisplay = (() => {
    const clean = settings.whatsappNumber.replace(/\D/g, "");
    if (clean.length === 12 && clean.startsWith("91")) {
      return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
    }
    return `+${clean}`;
  })();

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] h-[100dvh] bg-black/72 backdrop-blur-md flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ willChange: "transform" }}
            className="w-full max-w-md h-[100dvh] bg-[#160C10]/92 backdrop-blur-2xl text-[#E8DCC6] border-l border-[#B7A89A]/30 flex flex-col justify-between pb-[env(safe-area-inset-bottom)]"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#B7A89A]/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#E8DCC6]" />
                <h2 className="font-serif text-xl font-bold">
                  Your Seva Bag ({cartCount})
                </h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="w-9 h-9 rounded-full glass-latte flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-16 h-16 rounded-full glass-latte flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#E8DCC6]/80" />
                  </div>
                  <p className="font-serif text-xl font-semibold">
                    Your seva bag is empty
                  </p>
                  <p className="text-xs text-[#B7A89A] mt-1 max-w-xs">
                    Add your chosen Thakurji poshaks or shringar sets, then place your full order directly via WhatsApp with one tap.
                  </p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-5 px-6 py-2.5 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <>
                  {/* Complimentary Seva Box / RADHE200 Progress Meter */}
                  <div className="rounded-2xl bg-[#0C0709]/85 border border-[#F3C78A]/25 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 font-medium text-[#FAF3E7]">
                        <Sparkles className="w-3.5 h-3.5 text-[#F3C78A] shrink-0" />
                        {cartSummary.subtotal >= 1999 ? (
                          <span>Unlocked: Free Sacred Tulsi Card &amp; RADHE200!</span>
                        ) : (
                          <span>
                            Add{" "}
                            <strong className="text-[#F3C78A]">
                              {formatPrice(1999 - cartSummary.subtotal)}
                            </strong>{" "}
                            to unlock RADHE200 (₹200 OFF)
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-[10px] text-[#F3C78A] font-bold">
                        {Math.min(
                          100,
                          Math.round((cartSummary.subtotal / 1999) * 100)
                        )}
                        %
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#160C10] overflow-hidden">
                      <div
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round((cartSummary.subtotal / 1999) * 100)
                          )}%`,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-[#722F37] via-[#F3C78A] to-[#FFF8EC] transition-all duration-300"
                      />
                    </div>
                  </div>

                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-2xl bg-[#0C0709]/85 border border-[#B7A89A]/25 p-3 flex gap-3"
                    >
                      <img
                        src={
                          item.image ||
                          "/images/placeholders/poshak-default.svg"
                        }
                        alt={item.name}
                        className="w-20 h-24 rounded-xl object-cover shrink-0 bg-[#160C10]"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-sm font-semibold line-clamp-1">
                              {item.name}
                            </h3>
                            <button
                              aria-label="Remove item"
                              onClick={() => removeFromCart(item.key)}
                              className="text-[#B7A89A] hover:text-[#E8DCC6] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-mono text-[10px] font-bold text-[#B7A89A] uppercase">
                            {item.variant}
                          </p>
                          {item.giftNote && (
                            <p className="text-[11px] italic text-[#E8DCC6]/80 mt-1 line-clamp-1">
                              Note: &ldquo;{item.giftNote}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="font-mono text-xs font-bold">
                            {item.price !== null
                              ? item.quantity > 1
                                ? `${formatPrice(item.price)} × ${
                                    item.quantity
                                  } = ${formatPrice(item.price * item.quantity)}`
                                : formatPrice(item.price * item.quantity)
                              : "Price on Request"}
                          </span>

                          <div className="inline-flex items-center rounded-full border border-[#B7A89A]/35 bg-[#160C10]">
                            <button
                              onClick={() => updateCartQty(item.key, -1)}
                              className="w-8 h-8 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center font-mono text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQty(item.key, 1)}
                              className="w-8 h-8 flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Order Gift / Seva Note */}
                  <div className="pt-2">
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1.5">
                      Seva / Delivery Note (Optional)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Add preferred colors, Thakurji measurements, or city (Muzaffarnagar / Noida / Pan-India)..."
                      value={orderGiftNote}
                      onChange={(e) => setOrderGiftNote(e.target.value)}
                      className="w-full rounded-2xl bg-[#0C0709] border border-[#B7A89A]/30 px-3 py-2 text-xs text-[#E8DCC6] placeholder:text-[#B7A89A]/60"
                    />
                  </div>

                  {/* Coupon Input */}
                  <div className="rounded-2xl bg-[#0C0709]/85 border border-[#B7A89A]/25 p-3">
                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider mb-2 text-[#E8DCC6]">
                      <Tag className="w-3.5 h-3.5 text-[#B7A89A]" />
                      <span>Promo / Blessing Code</span>
                    </div>

                    {appliedCoupon ? (
                      <div className="flex items-center justify-between bg-[#160C10] rounded-xl px-3 py-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#E8DCC6]">
                            {appliedCoupon.code}
                          </span>
                          <span className="text-[11px] text-[#B7A89A] ml-2">
                            (
                            {appliedCoupon.discountType === "percent"
                              ? `${appliedCoupon.value}% OFF`
                              : `${formatPrice(appliedCoupon.value)} OFF`}
                            )
                          </span>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="font-mono text-[11px] font-bold uppercase text-amber-200 underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <form onSubmit={handleApplyCoupon} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter code (e.g. BRAJ10)"
                            value={couponInput}
                            onChange={(e) =>
                              setCouponInput(e.target.value.toUpperCase())
                            }
                            className="flex-1 h-10 px-3 rounded-xl bg-[#160C10] border border-[#B7A89A]/30 font-mono text-xs text-[#E8DCC6] uppercase placeholder:normal-case placeholder:text-[#B7A89A]/65"
                          />
                          <button
                            type="submit"
                            disabled={checkingCoupon}
                            className="px-4 h-10 rounded-xl bg-[#E8DCC6] text-[#0C0709] font-mono text-xs font-bold uppercase cursor-pointer"
                          >
                            {checkingCoupon ? "..." : "Apply"}
                          </button>
                        </form>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => applyCouponCode("BRAJ10")}
                            className="px-2.5 py-1 rounded-full bg-[#722F37]/50 border border-[#F3C78A]/35 font-mono text-[10px] font-bold text-[#F3C78A] hover:bg-[#722F37] cursor-pointer"
                          >
                            Tap to Apply BRAJ10 (10% OFF)
                          </button>
                        </div>
                      </div>
                    )}

                    {(couponMsg || cartSummary.couponError) && (
                      <p className="mt-1.5 text-[11px] text-amber-200">
                        {couponMsg || cartSummary.couponError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-4 sm:p-5 bg-[#0C0709] border-t border-[#B7A89A]/25 space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[#B7A89A]">
                    <span>Subtotal</span>
                    <span className="font-mono font-bold text-[#E8DCC6]">
                      {cartSummary.subtotal > 0
                        ? `${formatPrice(cartSummary.subtotal)}${
                            cartSummary.hasNilPrice ? " (+ On Request)" : ""
                          }`
                        : "Price on Request"}
                    </span>
                  </div>
                  {cartSummary.discount > 0 && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span className="font-mono">
                        -{formatPrice(cartSummary.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-[#B7A89A]/20">
                    <span>Estimated Total</span>
                    <span className="font-mono">
                      {cartSummary.subtotal > 0
                        ? `${formatPrice(cartSummary.total)}${
                            cartSummary.hasNilPrice ? " (+ On Request)" : ""
                          }`
                        : "Confirm on WhatsApp"}
                    </span>
                  </div>
                  {cartSummary.subtotal === 0 && (
                    <p className="text-[11px] text-[#B7A89A] pt-0.5">
                      Custom quotes will be shared &amp; confirmed with you directly on WhatsApp.
                    </p>
                  )}
                </div>

                <ShaderActionButton
                  variant="cream"
                  useWebGL
                  onClick={buyCartOnWhatsApp}
                  className="w-full h-12 text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4 animate-cute-heartbeat" />
                  <span>Buy All via WhatsApp</span>
                </ShaderActionButton>
                <p className="text-center font-mono text-[10px] text-[#B7A89A]">
                  Sends full bag details, sizes &amp; photo links to {phoneDisplay}
                </p>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
