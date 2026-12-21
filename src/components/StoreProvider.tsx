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
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch("/api/store", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          categories?: CategoryItem[];
          products?: Product[];
          settings?: StoreSettings;
        };
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
        if (Array.isArray(data.products)) {
          setProducts(data.products);
          setActiveProduct((prev) =>
            prev ? data.products!.find((p) => p.id === prev.id) ?? null : null
          );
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
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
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

  // Keep persisted cart synced whenever admin edits price, photo, or name
  useEffect(() => {
    if (products.length === 0) return;
    setCart((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        const live = products.find((p) => p.id === item.productId);
        if (!live) return item;
        const liveImg = live.images[0] || item.image;
        if (
          live.price !== item.price ||
          liveImg !== item.image ||
          live.name !== item.name
        ) {
          changed = true;
          return { ...item, price: live.price, image: liveImg, name: live.name };
        }
        return item;
      });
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
      showToast(`Added ${product.name} to seva bag`);
      setCartOpen(true);
    },
    [showToast]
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
