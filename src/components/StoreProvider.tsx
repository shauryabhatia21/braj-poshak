"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_DATA,
} from "@/lib/seed";
import {
  buildWhatsAppCartOrderUrl,
  buildWhatsAppSingleOrderUrl,
  calculateCartSummary,
  CartSummary,
} from "@/lib/format";
import {
  CartItem,
  CategoryId,
  CategoryItem,
  Coupon,
  Product,
  StoreSettings,
} from "@/lib/types";

export type PolicyKey =
  | "privacy"
  | "terms"
  | "refund"
  | "shipping"
  | "contact"
  | null;

interface StoreContextValue {
  categories: CategoryItem[];
  products: Product[];
  settings: StoreSettings;
  loading: boolean;
  refreshStore: () => Promise<void>;
  activeCategory: CategoryId;
  setActiveCategory: (c: CategoryId) => void;
  bestSellersOnly: boolean;
  setBestSellersOnly: (v: boolean) => void;
  cart: CartItem[];
  cartCount: number;
  cartSummary: CartSummary;
  appliedCoupon: Coupon | null;
  orderGiftNote: string;
  setOrderGiftNote: (note: string) => void;
  addToCart: (
    product: Product,
    variant?: string,
    quantity?: number,
    giftNote?: string
  ) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  buySingleOnWhatsApp: (
    product: Product,
    variant?: string,
    quantity?: number,
    giftNote?: string
  ) => void;
  buyCartOnWhatsApp: () => void;
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  activeProduct: Product | null;
  setActiveProduct: (product: Product | null) => void;
  activePolicy: PolicyKey;
  setActivePolicy: (policy: PolicyKey) => void;
  adminOpen: boolean;
  setAdminOpen: (open: boolean) => void;
  chimeEnabled: boolean;
  toggleChime: () => void;
  playSoftChime: () => void;
  shareWishlistOnWhatsApp: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "bp_cart_v1";
const WISHLIST_STORAGE_KEY = "bp_wishlist_v1";
const COUPON_STORAGE_KEY = "bp_coupon_v1";

export function StoreProvider({
  children,
  initialCategories,
  initialProducts,
  initialSettings,
}: {
  children: React.ReactNode;
  initialCategories?: CategoryItem[];
  initialProducts?: Product[];
  initialSettings?: StoreSettings;
}) {
  const [categories, setCategories] = useState<CategoryItem[]>(
    initialCategories ?? DEFAULT_CATEGORIES
  );
  const [products, setProducts] = useState<Product[]>(
    initialProducts ?? DEFAULT_STORE_DATA.products
  );
  const [settings, setSettings] = useState<StoreSettings>(
    initialSettings ?? DEFAULT_STORE_DATA.settings
  );
  const [loading, setLoading] = useState(!initialProducts);

  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [bestSellersOnly, setBestSellersOnly] = useState(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [orderGiftNote, setOrderGiftNote] = useState("");

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const playSoftChime = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(
          0.035,
          ctx.currentTime + idx * 0.09 + 0.03
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          ctx.currentTime + idx * 0.09 + 0.75
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.8);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch {
      // Ignore blocked audio contexts cleanly
    }
  }, []);

  const toggleChime = useCallback(() => {
    setChimeEnabled((prev) => {
      const next = !prev;
      if (next) {
        playSoftChime();
        showToast("Sacred temple chimes ON");
      } else {
        showToast("Temple chimes muted");
      }
      return next;
    });
  }, [playSoftChime, showToast]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch(`/api/store?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          categories?: CategoryItem[];
          products?: Product[];
          settings?: StoreSettings;
          activeCoupons?: Coupon[];
        };
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.products)) {
          setProducts(data.products);
          const liveIds = new Set(data.products.map((p) => p.id));
          setActiveProduct((prev) =>
            prev ? data.products!.find((p) => p.id === prev.id) ?? null : null
          );
          setWishlistIds((prev) => {
            const next = prev.filter((id) => liveIds.has(id));
            return next.length === prev.length ? prev : next;
          });
        }
        if (Array.isArray(data.activeCoupons)) {
          setAppliedCoupon((prev) => {
            if (!prev) return null;
            return (
              data.activeCoupons!.find(
                (c) => c.code.toUpperCase() === prev.code.toUpperCase()
              ) ?? null
            );
          });
        }
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // Fall back to default seeded catalog gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
    const handleFocus = () => {
      refreshStore();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshStore();
      }
    };
    const pollId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshStore();
      }
    }, 15000);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(pollId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [refreshStore]);

  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart) setCart(JSON.parse(rawCart) as CartItem[]);
      const rawWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (rawWish) setWishlistIds(JSON.parse(rawWish) as string[]);
      const rawCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (rawCoupon) setAppliedCoupon(JSON.parse(rawCoupon) as Coupon);
      const params = new URLSearchParams(window.location.search);
      if (params.get("studio") === "1") {
        setAdminOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Keep persisted cart synced whenever admin edits price, photo, name, or removes product
  useEffect(() => {
    if (products.length === 0) return;
    const byId = new Map(products.map((p) => [p.id, p]));
    setCart((prev) => {
      let changed = false;
      const next: CartItem[] = [];
      for (const item of prev) {
        const live = byId.get(item.productId);
        if (!live) {
          changed = true;
          continue;
        }
        const liveImg = live.images[0] || item.image;
        if (
          live.price !== item.price ||
          liveImg !== item.image ||
          live.name !== item.name
        ) {
          changed = true;
          next.push({ ...item, price: live.price, image: liveImg, name: live.name });
        } else {
          next.push(item);
        }
      }
      return changed ? next : prev;
    });
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {}
  }, [appliedCoupon]);

  const addToCart = useCallback(
    (product: Product, variant?: string, quantity = 1, giftNote = "") => {
      if (!product.inStock) {
        showToast("This poshak is currently out of stock");
        return;
      }
      const chosenVariant = variant || product.variants[0] || "3 No. (7-8 in)";
      const trimmedNote = giftNote.trim();
      const key = `${product.id}__${chosenVariant}__${trimmedNote}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0] || "/images/placeholders/poshak-default.svg",
            variant: chosenVariant,
            quantity,
            giftNote: trimmedNote,
          },
        ];
      });
      if (chimeEnabled) playSoftChime();
      showToast(`Added ${product.name} to seva bag`);
      setCartOpen(true);
    },
    [chimeEnabled, playSoftChime, showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const resolvedCart = useMemo(
    () =>
      cart.map((item) => {
        const live = products.find((p) => p.id === item.productId);
        if (!live) return item;
        return {
          ...item,
          price: live.price,
          image: live.images[0] || item.image,
          name: live.name,
        };
      }),
    [cart, products]
  );

  const cartSummary = useMemo(
    () => calculateCartSummary(resolvedCart, appliedCoupon),
    [resolvedCart, appliedCoupon]
  );

  const cartCount = useMemo(
    () => resolvedCart.reduce((acc, item) => acc + item.quantity, 0),
    [resolvedCart]
  );

  const applyCouponCode = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: rawCode, subtotal: cartSummary.subtotal }),
        });
        const data = (await res.json()) as {
          valid?: boolean;
          coupon?: Coupon;
          error?: string;
        };
        if (!res.ok || !data.valid || !data.coupon) {
          return { ok: false, error: data.error || "Invalid coupon code." };
        }
        setAppliedCoupon(data.coupon);
        showToast(`Coupon ${data.coupon.code} applied!`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not verify coupon right now." };
      }
    },
    [cartSummary.subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast("Coupon removed");
  }, [showToast]);

  const buySingleOnWhatsApp = useCallback(
    (product: Product, variant?: string, quantity = 1, giftNote = "") => {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = buildWhatsAppSingleOrderUrl({
        whatsappNumber: settings.whatsappNumber,
        product,
        variant: variant || product.variants[0] || "3 No. (7-8 in)",
        quantity,
        giftNote,
        coupon: appliedCoupon,
        origin,
      });
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [appliedCoupon, settings.whatsappNumber]
  );

  const buyCartOnWhatsApp = useCallback(() => {
    if (resolvedCart.length === 0) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = buildWhatsAppCartOrderUrl({
      whatsappNumber: settings.whatsappNumber,
      items: resolvedCart,
      coupon: appliedCoupon,
      orderGiftNote,
      origin,
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }, [appliedCoupon, resolvedCart, orderGiftNote, settings.whatsappNumber]);

  const shareWishlistOnWhatsApp = useCallback(() => {
    const saved = products.filter((p) => wishlistIds.includes(p.id));
    if (saved.length === 0) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const lines = [
      "Jai Shri Krishna! Please check these shortlisted Thakurji poshaks from Braj Poshak by Shaurya Bhatia:",
      "",
      ...saved.map((p, idx) => {
        const priceTxt =
          p.price !== null
            ? `₹${new Intl.NumberFormat("en-IN").format(p.price)}`
            : "Price on Request";
        return `${idx + 1}. ${p.name} (${priceTxt})\n${origin}/#${p.slug}`;
      }),
      "",
      "Which one looks best for our Thakurji?",
    ];
    window.open(
      `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank",
      "noopener,noreferrer"
    );
  }, [products, wishlistIds]);
  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        settings,
        loading,
        refreshStore,
        activeCategory,
        setActiveCategory,
        bestSellersOnly,
        setBestSellersOnly,
        cart: resolvedCart,
        cartCount,
        cartSummary,
        appliedCoupon,
        orderGiftNote,
        setOrderGiftNote,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        applyCouponCode,
        removeCoupon,
        buySingleOnWhatsApp,
        buyCartOnWhatsApp,
        wishlistIds,
        toggleWishlist,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        wishlistOpen,
        setWishlistOpen,
        menuOpen,
        setMenuOpen,
        activeProduct,
        setActiveProduct,
        activePolicy,
        setActivePolicy,
        adminOpen,
        setAdminOpen,
        chimeEnabled,
        toggleChime,
        playSoftChime,
        shareWishlistOnWhatsApp,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
