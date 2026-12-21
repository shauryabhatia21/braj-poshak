"use client";

import React, { useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";
import { CategoryId } from "@/lib/types";

export function Footer() {
  const {
    settings,
    setActiveCategory,
    setActivePolicy,
    setAdminOpen,
    showToast,
  } = useStore();

  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Stealth Admin Studio trigger: tap footer copyright 5 times within 1.8s
  const handleSecretTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      setAdminOpen(true);
      return;
    }

    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 1800);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribing(true);
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      if (res.ok) {
        setEmail("");
        showToast("Jai Shri Krishna! You're on the Braj Poshak drop alert list.");
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Enter a valid email address.");
      }
    } catch {
      showToast("Could not save right now, please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  const goCategory = (cat: CategoryId) => {
    setActiveCategory(cat);
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const formattedPhone = (() => {
    const clean = settings.whatsappNumber.replace(/\D/g, "");
    if (clean.length === 12 && clean.startsWith("91")) {
      return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
    }
    return `+${clean}`;
  })();

  return (
    <footer className="w-full overflow-hidden bg-[#080406] text-[#E8DCC6] pt-16 pb-20 sm:pb-12 px-4 sm:px-6 border-t border-[#B7A89A]/20">
      <div className="max-w-7xl mx-auto space-y-12 min-w-0">
        {/* Top Closing Editorial Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#B7A89A]/20">
          <div className="lg:col-span-7">
            <h2 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              <span className="text-[#FFF8EC]">Adorn Thakurji with</span>
              <br />
              <span className="italic text-[#F3C78A]">
                devotion &amp; royal grace.
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm text-[#B7A89A] leading-relaxed">
              Every poshak is crafted in small batches with pure silk, cotton, zari, and devotion. Save your favorites, apply blessing coupons, and order directly with {settings.ownerLine.replace(/^by\s+/i, "")} on WhatsApp.
            </p>
          </div>
        </div>

        {/* 4-Column Index */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A] mb-3">
              COLLECTIONS
            </p>
            <ul className="space-y-2 text-[#E8DCC6]/85">
              {(
                [
                  ["all", "All Poshaks"],
                  ["midrange", "Mid Range Poshaks"],
                  ["uppermid", "Upper Mid-Range"],
                  ["premium", "Premium Silk"],
                  ["lights", "LED Aarti Poshaks"],
                  ["simple", "Nitya Seva Cotton"],
                  ["shringar", "Mukut & Shringar"],
                  ["seva", "Singhasan & Seva"],
                ] as [CategoryId, string][]
              ).map(([id, label]) => (
                <li key={id}>
                  <button
                    onClick={() => goCategory(id)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A] mb-3">
              POLICIES
            </p>
            <ul className="space-y-2 text-[#E8DCC6]/85">
              <li>
                <button
                  onClick={() => setActivePolicy("privacy")}
                  className="hover:text-white cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePolicy("terms")}
                  className="hover:text-white cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePolicy("refund")}
                  className="hover:text-white cursor-pointer"
                >
                  Refund &amp; Unboxing Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePolicy("shipping")}
                  className="hover:text-white cursor-pointer"
                >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePolicy("contact")}
                  className="hover:text-white cursor-pointer"
                >
                  Contact Studio
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A] mb-3">
              STUDIO INFO
            </p>
            <ul className="space-y-2 font-mono text-[11px] text-[#E8DCC6]/85">
              <li>FOUNDER: SHAURYA BHATIA</li>
              <li className="whitespace-nowrap">WHATSAPP: {formattedPhone}</li>
              <li className="break-all">EMAIL: {settings.contactEmail}</li>
              <li>SIZES: 1 NO. TO 6 NO.</li>
              <li>SHIPPING: PAN-INDIA</li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#B7A89A] mb-3">
              BRAJ POSHAK
            </p>
            <img
              src="/images/logo.jpg"
              alt="Braj Poshak logo"
              className="w-16 h-16 rounded-full border border-[#B7A89A]/50 mb-3 object-cover"
            />
            <p className="text-[11px] text-[#B7A89A]">
              {settings.brandTagline} • Muzaffarnagar &amp; Noida, UP
            </p>
          </div>
        </div>

        {/* Drop Alert Newsletter Bar */}
        <div className="glass-burgundy rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div>
            <p className="font-serif text-base sm:text-lg font-bold text-[#E8DCC6]">
              Join Festival Drop Alerts &amp; Seva Offers
            </p>
            <p className="text-xs text-[#B7A89A]">
              Early access to Janmashtami, Radhashtami &amp; Holi limited poshak drops.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-2 sm:w-80">
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 h-10 px-3.5 rounded-full bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6] placeholder:text-[#B7A89A]/65"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="h-10 px-4 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono text-xs font-extrabold uppercase flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              <span>{subscribing ? "..." : "Join"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Bottom Copyright & Designer Credit + Stealth 5-Tap Admin Trigger */}
        <div className="pt-4 border-t border-[#B7A89A]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <button
            type="button"
            onClick={handleSecretTap}
            className="font-mono text-[11px] text-[#B7A89A] select-none cursor-default"
          >
            © 2026 {settings.brandName} {settings.ownerLine} • All Rights Reserved
          </button>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-latte backdrop-blur-xl">
            <Sparkles className="w-3.5 h-3.5 text-[#E8DCC6] shrink-0" />
            <span className="text-[11px] sm:text-xs font-semibold text-[#E8DCC6]">
              {settings.designerCredit}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
