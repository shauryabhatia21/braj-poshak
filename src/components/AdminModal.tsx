"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Cloud,
  FolderTree,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice } from "@/lib/format";
import { CategoryId, CategoryItem, Coupon, Product } from "@/lib/types";

type AdminTab = "products" | "categories" | "coupons" | "settings";

interface FirebaseStatus {
  configured: boolean;
  connectionOk?: boolean;
  connectionError?: string | null;
  projectId: string | null;
  isVercel?: boolean;
  counts: {
    products: number;
    categories: number;
    coupons: number;
    mediaDocs: number;
    subscribers: number;
  };
}

const EMPTY_FORM = {
  id: "",
  name: "",
  category: "premium" as Exclude<CategoryId, "all">,
  description: "",
  price: "",
  compareAtPrice: "",
  variants: "2 No. (5-6 in), 3 No. (7-8 in), 4 No. (9-10 in)",
  badge: "",
  inStock: true,
  isBestSeller: false,
  images: [] as string[],
};

export function AdminModal() {
  const {
    adminOpen,
    setAdminOpen,
    categories,
    products,
    settings,
    refreshStore,
    showToast,
  } = useStore();

  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>("products");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingAllPrices, setSavingAllPrices] = useState(false);
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement | null>(null);

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "flat">("percent");
  const [couponValue, setCouponValue] = useState("");
  const [couponMin, setCouponMin] = useState("0");
  const [couponDesc, setCouponDesc] = useState("");

  const [waNumber, setWaNumber] = useState(settings.whatsappNumber);
  const [contactEmailInput, setContactEmailInput] = useState(settings.contactEmail);
  const [brandTaglineInput, setBrandTaglineInput] = useState(settings.brandTagline);
  const [logoUrl, setLogoUrl] = useState(
    settings.brandImages?.logo || "/images/logo.jpg"
  );
  const [krishnaUrl, setKrishnaUrl] = useState(
    settings.brandImages?.krishna || "/images/krishna.jpg"
  );
  const [radhaUrl, setRadhaUrl] = useState(
    settings.brandImages?.radha || "/images/radha.jpg"
  );
  const [announcementText, setAnnouncementText] = useState(
    settings.announcements.join("\n")
  );
  const [subscribers, setSubscribers] = useState<
    Array<{ email: string; subscribedAt: string }>
  >([]);

  const [catEditingId, setCatEditingId] = useState<string | null>(null);
  const [catLabel, setCatLabel] = useState("");
  const [catShortLabel, setCatShortLabel] = useState("");
  const [catSubtitle, setCatSubtitle] = useState("");
  const [catImage, setCatImage] = useState("");
  const [catOrder, setCatOrder] = useState("1");
  const [savingCat, setSavingCat] = useState(false);

  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseStatus | null>(
    null
  );
  const [syncingFirebase, setSyncingFirebase] = useState(false);

  useEffect(() => {
    setWaNumber(settings.whatsappNumber);
    setContactEmailInput(settings.contactEmail);
    setBrandTaglineInput(settings.brandTagline);
    setLogoUrl(settings.brandImages?.logo || "/images/logo.jpg");
    setKrishnaUrl(settings.brandImages?.krishna || "/images/krishna.jpg");
    setRadhaUrl(settings.brandImages?.radha || "/images/radha.jpg");
    setAnnouncementText(settings.announcements.join("\n"));
  }, [settings]);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const p of products) {
      next[p.id] = p.price !== null ? String(p.price) : "";
    }
    setDraftPrices(next);
  }, [products]);

  const loadAdminExtras = async () => {
    try {
      const [cRes, fbRes, subRes] = await Promise.all([
        fetch("/api/admin/coupons", { cache: "no-store" }),
        fetch("/api/admin/firebase-sync", { cache: "no-store" }),
        fetch("/api/subscribers", { cache: "no-store" }),
      ]);
      if (cRes.ok) {
        const cData = (await cRes.json()) as { coupons?: Coupon[] };
        setCoupons(cData.coupons || []);
      }
      if (fbRes.ok) {
        const fbData = (await fbRes.json()) as FirebaseStatus;
        setFirebaseStatus(fbData);
      }
      if (subRes.ok) {
        const subData = (await subRes.json()) as {
          subscribers?: Array<{ email: string; subscribedAt: string }>;
        };
        setSubscribers(subData.subscribers || []);
      }
    } catch {
      // ignore optional load errors
    }
  };

  useEffect(() => {
    if (!adminOpen) return;
    (async () => {
      try {
        const res = await fetch("/api/auth", { cache: "no-store" });
        const data = (await res.json()) as { authenticated?: boolean };
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) {
          await loadAdminExtras();
        }
      } catch {
        setAuthenticated(false);
      }
    })();
  }, [adminOpen]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Invalid credentials.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadAdminExtras();
      showToast("Braj Poshak Studio Vault unlocked");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
    setAdminOpen(false);
  };

  const compressForMobile = async (file: File): Promise<File> => {
    const looksLikeImg =
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name || "");
    if (!looksLikeImg) return file;
    try {
      let source: CanvasImageSource;
      let srcW = 0;
      let srcH = 0;
      let objectUrl: string | null = null;
      try {
        const bitmap = await createImageBitmap(file);
        source = bitmap;
        srcW = bitmap.width;
        srcH = bitmap.height;
      } catch {
        objectUrl = URL.createObjectURL(file);
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error("Image decode failed"));
          el.src = objectUrl!;
        });
        source = img;
        srcW = img.naturalWidth;
        srcH = img.naturalHeight;
      }

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        return file;
      }

      let outBlob: Blob | null = null;
      let outMime = "image/webp";

      for (const maxDim of [1100, 820, 620]) {
        const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        canvas.width = Math.max(1, Math.round(srcW * scale));
        canvas.height = Math.max(1, Math.round(srcH * scale));
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

        for (const q of [0.82, 0.68, 0.52, 0.38]) {
          outMime = "image/webp";
          outBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob(res, outMime, q)
          );
          if (!outBlob || outBlob.size === 0) {
            outMime = "image/jpeg";
            outBlob = await new Promise<Blob | null>((res) =>
              canvas.toBlob(res, outMime, q)
            );
          }
          if (outBlob && outBlob.size <= 640_000) break;
        }
        if (outBlob && outBlob.size <= 640_000) break;
      }

      if (objectUrl) URL.revokeObjectURL(objectUrl);
      if (!outBlob) return file;
      const ext = outMime === "image/jpeg" ? "jpg" : "webp";
      return new File(
        [outBlob],
        `${(file.name || "poshak").replace(/\.[^.]+$/, "")}.${ext}`,
        { type: outMime }
      );
    } catch {
      return file;
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      let lastError = "";
      for (const rawFile of Array.from(files)) {
        const file = await compressForMobile(rawFile);
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        if (res.status === 401) {
          setAuthenticated(false);
          showToast("Session expired — please sign in again");
          return;
        }
        const data = (await res.json()) as { url?: string; error?: string };
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        } else if (data.error) {
          lastError = data.error;
        }
      }
      if (uploadedUrls.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...uploadedUrls],
        }));
        showToast(`Uploaded ${uploadedUrls.length} photo(s)`);
      } else if (lastError) {
        showToast(lastError);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const startEditProduct = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price !== null ? String(p.price) : "",
      compareAtPrice:
        p.compareAtPrice !== null ? String(p.compareAtPrice) : "",
      variants: p.variants.join(", "),
      badge: p.badge || "",
      inStock: p.inStock,
      isBestSeller: p.isBestSeller,
      images: p.images,
    });
    setEditing(true);
    setShowForm(true);
    setTab("products");
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSavingProduct(true);
    try {
      const payload = {
        id: editing ? form.id : undefined,
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        price: form.price.trim() === "" ? null : Number(form.price),
        compareAtPrice:
          form.compareAtPrice.trim() === ""
            ? null
            : Number(form.compareAtPrice),
        variants: form.variants
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
        badge: form.badge.trim() || undefined,
        inStock: form.inStock,
        isBestSeller: form.isBestSeller,
        images: form.images,
      };
      const res = await fetch("/api/admin/products", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        showToast("Session expired — please sign in again");
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Could not save product");
        return;
      }
      setForm(EMPTY_FORM);
      setEditing(false);
      setShowForm(false);
      await refreshStore();
      showToast(editing ? "Poshak updated live!" : "Poshak published live!");
    } catch {
      showToast("Network error while saving product");
    } finally {
      setSavingProduct(false);
    }
  };

  const dirtyPriceUpdates = products.flatMap((p) => {
    const saved = p.price !== null ? String(p.price) : "";
    const draft = (draftPrices[p.id] ?? saved).trim();
    if (draft === saved) return [];
    const parsed = draft === "" ? null : Number(draft);
    const valid = parsed === null || (Number.isFinite(parsed) && parsed >= 0);
    return [
      {
        id: p.id,
        price: parsed === null || !valid ? null : Math.round(parsed),
        valid,
      },
    ];
  });

  const saveAllPrices = async () => {
    if (dirtyPriceUpdates.length === 0) return;
    if (dirtyPriceUpdates.some((u) => !u.valid)) {
      showToast("Enter valid non-negative prices in ₹");
      return;
    }
    setSavingAllPrices(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updates: dirtyPriceUpdates.map(({ id, price }) => ({ id, price })),
        }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        showToast("Session expired — please sign in again");
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Could not save prices");
        return;
      }
      await refreshStore();
      showToast(`Saved ${dirtyPriceUpdates.length} live price update(s)!`);
    } catch {
      showToast("Network error while saving prices");
    } finally {
      setSavingAllPrices(false);
    }
  };

  const quickUpdatePrice = async (p: Product, rawPrice: string) => {
    const trimmed = rawPrice.trim();
    const parsedPrice = trimmed === "" ? null : Number(trimmed);
    if (
      parsedPrice !== null &&
      (!Number.isFinite(parsedPrice) || parsedPrice < 0)
    ) {
      showToast("Enter a valid non-negative price in ₹");
      return;
    }

    setSavingRowId(p.id);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: p.id,
          price: parsedPrice === null ? null : Math.round(parsedPrice),
        }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        showToast("Session expired — please sign in again");
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Could not update price");
        return;
      }
      await refreshStore();
      showToast(
        parsedPrice === null
          ? `Set ${p.name} to Price on Request`
          : `Live price ₹${Math.round(parsedPrice)} saved for ${p.name}`
      );
    } catch {
      showToast("Network error while saving price");
    } finally {
      setSavingRowId(null);
    }
  };

  const toggleProductStock = async (p: Product) => {
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, inStock: !p.inStock }),
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      await refreshStore();
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(err.error || "Could not update stock status");
    }
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      await refreshStore();
      showToast("Product removed");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(err.error || "Could not delete product");
    }
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim() || !couponValue.trim()) return;
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        discountType: couponType,
        value: Number(couponValue),
        minOrder: Number(couponMin || 0),
        description: couponDesc,
      }),
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { coupons?: Coupon[] };
      setCoupons(data.coupons || []);
      setCouponCode("");
      setCouponValue("");
      setCouponMin("0");
      setCouponDesc("");
      showToast("Coupon created");
    } else {
      const err = (await res.json()) as { error?: string };
      showToast(err.error || "Could not create coupon");
    }
  };

  const toggleCoupon = async (c: Coupon) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, active: !c.active }),
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { coupons?: Coupon[] };
      setCoupons(data.coupons || []);
    }
  };

  const deleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { coupons?: Coupon[] };
      setCoupons(data.coupons || []);
      showToast("Coupon deleted");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(err.error || "Could not delete coupon");
    }
  };

  const uploadSingleImage = async (rawFile: File): Promise<string | null> => {
    const file = await compressForMobile(rawFile);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return null;
    }
    const data = (await res.json()) as { url?: string; error?: string };
    if (res.ok && data.url) {
      return data.url;
    }
    if (data.error) showToast(data.error);
    return null;
  };

  const handleSingleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onUploaded: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadSingleImage(file);
      if (url) {
        onUploaded(url);
        showToast("Photo uploaded & ready!");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsappNumber: waNumber,
        contactEmail: contactEmailInput,
        brandTagline: brandTaglineInput,
        brandImages: {
          logo: logoUrl,
          krishna: krishnaUrl,
          radha: radhaUrl,
        },
        announcements: announcementText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
      }),
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      await refreshStore();
      showToast("Studio settings saved live");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(err.error || "Could not save settings");
    }
  };

  const resetCategoryForm = () => {
    setCatEditingId(null);
    setCatLabel("");
    setCatShortLabel("");
    setCatSubtitle("");
    setCatImage("");
    setCatOrder(String(categories.length + 1));
  };

  const startEditCategory = (c: CategoryItem) => {
    setCatEditingId(c.id);
    setCatLabel(c.label);
    setCatShortLabel(c.shortLabel);
    setCatSubtitle(c.subtitle);
    setCatImage(c.image);
    setCatOrder(String(c.order));
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catLabel.trim()) return;
    setSavingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: catEditingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: catEditingId || undefined,
          label: catLabel.trim(),
          shortLabel: catShortLabel.trim() || catLabel.trim(),
          subtitle: catSubtitle.trim() || "Curated Poshaks",
          image: catImage.trim() || undefined,
          order: Number(catOrder || categories.length + 1),
        }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        showToast("Session expired — please sign in again");
        return;
      }
      if (res.ok) {
        await refreshStore();
        await loadAdminExtras();
        resetCategoryForm();
        showToast(catEditingId ? "Category updated live" : "Category added live");
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Could not save category");
      }
    } finally {
      setSavingCat(false);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category from the storefront?")) return;
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.status === 401) {
      setAuthenticated(false);
      showToast("Session expired — please sign in again");
      return;
    }
    if (res.ok) {
      await refreshStore();
      await loadAdminExtras();
      showToast("Category removed");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(err.error || "Could not delete category");
    }
  };

  const syncAllToFirebase = async () => {
    setSyncingFirebase(true);
    try {
      const res = await fetch("/api/admin/firebase-sync", { method: "POST" });
      if (res.status === 401) {
        setAuthenticated(false);
        showToast("Session expired — please sign in again");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mediaUploaded?: number;
        error?: string;
      };
      if (res.ok && data.ok) {
        await refreshStore();
        await loadAdminExtras();
        showToast(
          `Synced ${data.mediaUploaded ?? 0} photos & live catalog to Firebase!`
        );
      } else {
        showToast(data.error || "Firebase sync failed.");
      }
    } finally {
      setSyncingFirebase(false);
    }
  };

  if (!adminOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] h-[100dvh] bg-black/85 flex items-end sm:items-center justify-center sm:p-4"
        onClick={() => setAdminOpen(false)}
      >
        <motion.div
          initial={{ y: 32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 32, opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl max-h-[94dvh] bg-[#0C0709] text-[#E8DCC6] rounded-t-3xl sm:rounded-3xl border border-[#B7A89A]/35 overflow-y-auto shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 z-20 glass-burgundy px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#E8DCC6]" />
              <h2 className="font-serif text-lg font-bold">
                Studio Vault • {settings.brandName}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {authenticated && (
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="px-3 h-8 rounded-full glass-latte font-mono text-[11px] font-bold uppercase flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              )}
              <button
                onClick={() => setAdminOpen(false)}
                className="w-8 h-8 rounded-full bg-[#E8DCC6] text-[#0C0709] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {!authenticated ? (
              <form
                onSubmit={handleLogin}
                className="max-w-sm mx-auto py-8 space-y-4"
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#E8DCC6] text-[#0C0709] mx-auto flex items-center justify-center mb-3">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold">
                    Admin Verification
                  </h3>
                  <p className="text-xs text-[#B7A89A] mt-1">
                    Enter your studio email and password to manage poshaks, prices, photos, and coupons.
                  </p>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="brajposhakbyshaurya@gmail.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#160C10] border border-[#B7A89A]/35 text-sm text-[#E8DCC6]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter studio password"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#160C10] border border-[#B7A89A]/35 text-sm text-[#E8DCC6]"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-amber-200 text-center">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full h-11 rounded-full bg-[#E8DCC6] text-[#0C0709] font-bold text-sm cursor-pointer"
                >
                  {authBusy ? "Verifying..." : "Unlock Admin Studio"}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                {firebaseStatus && (!firebaseStatus.configured || !firebaseStatus.connectionOk) && (
                  <div className="rounded-2xl bg-amber-500/12 border border-amber-400/40 px-4 py-3 text-xs text-amber-100 space-y-1">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      {!firebaseStatus.configured
                        ? firebaseStatus.isVercel
                          ? "Firebase Cloud Keys Missing on Vercel"
                          : "Local Storage Mode Active (Firebase Cloud Optional)"
                        : "Firebase Connection Issue"}
                    </p>
                    <p className="text-[11px] leading-relaxed text-amber-100/90">
                      {!firebaseStatus.configured
                        ? firebaseStatus.isVercel
                          ? "Vercel serverless disk is read-only — add FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL & FIREBASE_PRIVATE_KEY in Vercel to upload photos and save prices live here, or edit on your Localhost link."
                          : "Photos and prices currently save locally on your PC (data/uploads & data/store.json). Add Firebase Service Account keys to sync across cloud + Vercel."
                        : firebaseStatus.connectionError ||
                          "Check Firebase Service Account key formatting & Firestore Database status."}
                    </p>
                  </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  {(
                    [
                      ["products", "Products & Photos", Plus],
                      ["categories", "Categories", FolderTree],
                      ["coupons", "Coupons", Tag],
                      ["settings", "Settings & Cloud", Settings],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className={`shrink-0 px-4 py-2 rounded-full font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${tab === id
                          ? "bg-[#E8DCC6] text-[#0C0709]"
                          : "bg-[#160C10] text-[#E8DCC6]/85 border border-[#B7A89A]/30"
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>

                {tab === "products" && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (showForm && !editing) {
                            setShowForm(false);
                          } else {
                            setEditing(false);
                            setForm(EMPTY_FORM);
                            setShowForm(true);
                          }
                        }}
                        className="h-9 px-4 rounded-full glass-burgundy text-[#E8DCC6] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {showForm && !editing
                            ? "Hide New Product"
                            : "+ Add New Product"}
                        </span>
                      </button>

                      {dirtyPriceUpdates.length > 0 && (
                        <button
                          type="button"
                          disabled={savingAllPrices}
                          onClick={saveAllPrices}
                          className="h-9 px-4 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {savingAllPrices
                              ? "Saving Prices..."
                              : `Save All Prices (${dirtyPriceUpdates.length})`}
                          </span>
                        </button>
                      )}
                    </div>

                    {(showForm || editing) && (
                      <form
                        ref={formRef}
                        onSubmit={saveProduct}
                        className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/40 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-serif text-lg font-bold">
                            {editing
                              ? `Editing: ${form.name}`
                              : "Add New Thakurji Product"}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(false);
                              setShowForm(false);
                              setForm(EMPTY_FORM);
                            }}
                            className="text-xs underline text-[#B7A89A] cursor-pointer"
                          >
                            {editing ? "Cancel Edit" : "Close"}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder="Product name (e.g. Sharad Purnima Poshak)"
                            value={form.name}
                            onChange={(e) =>
                              setForm({ ...form, name: e.target.value })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          />

                          <select
                            value={form.category}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                category: e.target.value as Exclude<
                                  CategoryId,
                                  "all"
                                >,
                              })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          >
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.label}
                              </option>
                            ))}
                          </select>

                          <input
                            type="number"
                            min="0"
                            placeholder="Price ₹ (leave blank for On Request)"
                            value={form.price}
                            onChange={(e) =>
                              setForm({ ...form, price: e.target.value })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          />

                          <input
                            type="number"
                            min="0"
                            placeholder="Compare-at MRP ₹ (optional)"
                            value={form.compareAtPrice}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                compareAtPrice: e.target.value,
                              })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          />
                        </div>

                        <textarea
                          rows={2}
                          placeholder="Fabric, embroidery, occasion & Thakurji fit details..."
                          value={form.description}
                          onChange={(e) =>
                            setForm({ ...form, description: e.target.value })
                          }
                          className="w-full p-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Variants / Sizes (comma separated)"
                            value={form.variants}
                            onChange={(e) =>
                              setForm({ ...form, variants: e.target.value })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          />
                          <input
                            type="text"
                            placeholder="Badge (e.g. Best Seller, LED Halo)"
                            value={form.badge}
                            onChange={(e) =>
                              setForm({ ...form, badge: e.target.value })
                            }
                            className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs text-[#E8DCC6]"
                          />
                        </div>

                        {/* Photo Uploader */}
                        <div className="space-y-2">
                          <label className="flex items-center justify-center gap-2 h-11 rounded-2xl border border-dashed border-[#B7A89A]/50 bg-[#0C0709]/80 text-xs cursor-pointer hover:bg-[#0C0709]">
                            <ImagePlus className="w-4 h-4" />
                            <span>
                              {uploading
                                ? "Uploading photo(s)..."
                                : "Upload Product Photos from Phone / Gallery"}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handlePhotoUpload}
                              className="hidden"
                            />
                          </label>

                          {form.images.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {form.images.map((url, idx) => (
                                <div
                                  key={idx}
                                  className="relative w-16 h-16 shrink-0"
                                >
                                  <img
                                    src={url}
                                    alt=""
                                    className="w-full h-full rounded-xl object-cover border border-[#B7A89A]/40"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setForm((prev) => ({
                                        ...prev,
                                        images: prev.images.filter(
                                          (_, i) => i !== idx
                                        ),
                                      }))
                                    }
                                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#722F37] border border-[#E8DCC6] text-[#E8DCC6] flex items-center justify-center text-[10px]"
                                  >
                                    ×
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-4 text-xs">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={form.inStock}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    inStock: e.target.checked,
                                  })
                                }
                              />
                              <span>In Stock</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={form.isBestSeller}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    isBestSeller: e.target.checked,
                                  })
                                }
                              />
                              <span>Best Seller</span>
                            </label>
                          </div>

                          <button
                            type="submit"
                            disabled={savingProduct}
                            className="px-6 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
                          >
                            {savingProduct
                              ? "Saving..."
                              : editing
                                ? "Save Changes"
                                : "Publish Product"}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Live Catalog Manager */}
                    <div className="space-y-2.5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A]">
                        Live Catalog ({products.length}) — Type Price ₹ &amp; Tap Save (or Save All)
                      </p>
                      {products.map((p) => (
                        <QuickProductRow
                          key={p.id}
                          product={p}
                          priceDraft={draftPrices[p.id] ?? ""}
                          onDraftChange={(val) =>
                            setDraftPrices((prev) => ({
                              ...prev,
                              [p.id]: val,
                            }))
                          }
                          saving={savingRowId === p.id || savingAllPrices}
                          onEdit={() => startEditProduct(p)}
                          onPriceSave={() =>
                            quickUpdatePrice(p, draftPrices[p.id] ?? "")
                          }
                          onToggleStock={() => toggleProductStock(p)}
                          onDelete={() => deleteProduct(p.id)}
                        />
                      ))}

                      {dirtyPriceUpdates.length > 0 && (
                        <div className="sticky bottom-2 z-10 pt-2">
                          <button
                            type="button"
                            disabled={savingAllPrices}
                            onClick={saveAllPrices}
                            className="w-full h-11 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase tracking-wider shadow-2xl flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>
                              {savingAllPrices
                                ? "Saving Live Prices..."
                                : `Save All Unsaved Prices (${dirtyPriceUpdates.length})`}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {tab === "categories" && (
                  <div className="space-y-5">
                    <form
                      onSubmit={saveCategory}
                      className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/30 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-lg font-bold">
                          {catEditingId ? "Edit Category" : "Add Store Category"}
                        </h3>
                        {catEditingId && (
                          <button
                            type="button"
                            onClick={resetCategoryForm}
                            className="text-xs underline text-[#B7A89A] cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Category Name (e.g. Janmashtami Special)"
                          value={catLabel}
                          onChange={(e) => setCatLabel(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Short Pill Label (e.g. Janmashtami)"
                          value={catShortLabel}
                          onChange={(e) => setCatShortLabel(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle (e.g. Handcrafted Poshaks)"
                          value={catSubtitle}
                          onChange={(e) => setCatSubtitle(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="number"
                          min="1"
                          placeholder="Sort Order (1, 2...)"
                          value={catOrder}
                          onChange={(e) => setCatOrder(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Cover Image URL (/api/media/... or /images/...)"
                          value={catImage}
                          onChange={(e) => setCatImage(e.target.value)}
                          className="flex-1 h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <label className="px-4 h-10 rounded-full border border-dashed border-[#B7A89A]/50 font-mono text-[10px] font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#F3C78A]">
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>{uploading ? "..." : "Upload"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSingleImageUpload(e, setCatImage)}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="submit"
                          disabled={savingCat}
                          className="px-5 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase cursor-pointer"
                        >
                          {savingCat
                            ? "Saving..."
                            : catEditingId
                            ? "Save Category"
                            : "Add Category"}
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2">
                      {categories.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-2xl bg-[#160C10] border border-[#B7A89A]/30 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={c.image}
                              alt={c.label}
                              className="w-10 h-10 rounded-xl object-cover shrink-0 bg-[#0C0709]"
                            />
                            <div className="min-w-0">
                              <p className="font-serif text-sm font-bold truncate">
                                {c.label}{" "}
                                <span className="font-mono text-[10px] text-[#B7A89A] font-normal">
                                  ({c.id} • #{c.order})
                                </span>
                              </p>
                              <p className="text-[11px] text-[#B7A89A] truncate">
                                {c.shortLabel} • {c.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditCategory(c)}
                              className="w-8 h-8 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCategory(c.id)}
                              className="w-8 h-8 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 text-amber-200 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "categories" && (
                  <div className="space-y-5">
                    <form
                      onSubmit={saveCategory}
                      className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/30 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-serif text-lg font-bold">
                          {catEditingId ? "Edit Category" : "Add Store Category"}
                        </h3>
                        {catEditingId && (
                          <button
                            type="button"
                            onClick={resetCategoryForm}
                            className="text-xs underline text-[#B7A89A] cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Category Name (e.g. Janmashtami Special)"
                          value={catLabel}
                          onChange={(e) => setCatLabel(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Short Pill Label (e.g. Janmashtami)"
                          value={catShortLabel}
                          onChange={(e) => setCatShortLabel(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Subtitle (e.g. Handcrafted Poshaks)"
                          value={catSubtitle}
                          onChange={(e) => setCatSubtitle(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="number"
                          min="1"
                          placeholder="Sort Order (1, 2...)"
                          value={catOrder}
                          onChange={(e) => setCatOrder(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Cover Image URL (/api/media/... or /images/...)"
                          value={catImage}
                          onChange={(e) => setCatImage(e.target.value)}
                          className="flex-1 h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={savingCat}
                          className="px-5 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase cursor-pointer"
                        >
                          {savingCat
                            ? "Saving..."
                            : catEditingId
                              ? "Save Category"
                              : "Add Category"}
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2">
                      {categories.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-2xl bg-[#160C10] border border-[#B7A89A]/30 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={c.image}
                              alt={c.label}
                              className="w-10 h-10 rounded-xl object-cover shrink-0 bg-[#0C0709]"
                            />
                            <div className="min-w-0">
                              <p className="font-serif text-sm font-bold truncate">
                                {c.label}{" "}
                                <span className="font-mono text-[10px] text-[#B7A89A] font-normal">
                                  ({c.id} • #{c.order})
                                </span>
                              </p>
                              <p className="text-[11px] text-[#B7A89A] truncate">
                                {c.shortLabel} • {c.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditCategory(c)}
                              className="w-8 h-8 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCategory(c.id)}
                              className="w-8 h-8 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 text-amber-200 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "coupons" && (
                  <div className="space-y-5">
                    <form
                      onSubmit={createCoupon}
                      className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/30 p-4 space-y-3"
                    >
                      <h3 className="font-serif text-lg font-bold">
                        Create Promo Coupon
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="CODE (e.g. RADHE15)"
                          value={couponCode}
                          onChange={(e) =>
                            setCouponCode(e.target.value.toUpperCase())
                          }
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 font-mono text-xs uppercase"
                        />
                        <select
                          value={couponType}
                          onChange={(e) =>
                            setCouponType(e.target.value as "percent" | "flat")
                          }
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        >
                          <option value="percent">% Percent Off</option>
                          <option value="flat">₹ Flat Off</option>
                        </select>
                        <input
                          type="number"
                          required
                          min="1"
                          placeholder="Value (e.g. 15)"
                          value={couponValue}
                          onChange={(e) => setCouponValue(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder="Min Order ₹"
                          value={couponMin}
                          onChange={(e) => setCouponMin(e.target.value)}
                          className="h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Description (optional)"
                          value={couponDesc}
                          onChange={(e) => setCouponDesc(e.target.value)}
                          className="flex-1 h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                        <button
                          type="submit"
                          className="px-5 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase cursor-pointer"
                        >
                          Add Coupon
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2">
                      {coupons.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-2xl bg-[#160C10] border border-[#B7A89A]/30 px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-mono text-sm font-bold">
                              {c.code}{" "}
                              <span className="text-xs font-normal text-[#B7A89A]">
                                (
                                {c.discountType === "percent"
                                  ? `${c.value}%`
                                  : `₹${c.value}`}{" "}
                                off
                                {c.minOrder > 0 ? `, min ₹${c.minOrder}` : ""})
                              </span>
                            </p>
                            <p className="text-[11px] text-[#B7A89A]">
                              {c.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleCoupon(c)}
                              className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase cursor-pointer ${c.active
                                  ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                                  : "bg-white/10 text-white/60"
                                }`}
                            >
                              {c.active ? "Active" : "Paused"}
                            </button>
                            <button
                              onClick={() => deleteCoupon(c.id)}
                              className="p-1.5 text-[#B7A89A] hover:text-amber-200 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {tab === "settings" && (
                  <div className="space-y-5">
                    {/* Firebase Cloud Backend Panel */}
                    <div className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/35 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Cloud className="w-4 h-4 text-[#F3C78A]" />
                          <h3 className="font-serif text-base font-bold">
                            Firebase Firestore Backend
                          </h3>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase ${
                            firebaseStatus?.configured && firebaseStatus?.connectionOk
                              ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30"
                              : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                          }`}
                        >
                          {firebaseStatus?.configured
                            ? firebaseStatus.connectionOk
                              ? `Live • ${firebaseStatus.projectId || "Firebase"}`
                              : `Error • ${firebaseStatus.projectId || "Firebase"}`
                            : firebaseStatus?.isVercel
                            ? "Blocked on Vercel (Add Firebase Keys)"
                            : "Local Fallback (Add Firebase Keys)"}
                        </span>
                      </div>

                      {firebaseStatus && (
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                          {[
                            ["Products", firebaseStatus.counts.products],
                            ["Categories", firebaseStatus.counts.categories],
                            ["Coupons", firebaseStatus.counts.coupons],
                            ["Cloud Media", firebaseStatus.counts.mediaDocs],
                            ["Subscribers", firebaseStatus.counts.subscribers],
                          ].map(([lbl, val]) => (
                            <div
                              key={String(lbl)}
                              className="rounded-2xl bg-[#0C0709] border border-[#B7A89A]/20 py-2 px-1"
                            >
                              <p className="font-mono text-base font-bold text-[#FAF3E7]">
                                {val}
                              </p>
                              <p className="font-mono text-[9px] uppercase tracking-wider text-[#B7A89A]">
                                {lbl}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <p className="text-[11px] text-[#B7A89A]">
                          Uploads all 21 brand/product photos and mirrors products, categories, coupons &amp; settings into Firestore.
                        </p>
                        <button
                          type="button"
                          disabled={syncingFirebase || !firebaseStatus?.configured}
                          onClick={syncAllToFirebase}
                          className="px-4 h-9 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-[11px] uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              syncingFirebase ? "animate-spin" : ""
                            }`}
                          />
                          <span>
                            {syncingFirebase
                              ? "Syncing Cloud..."
                              : "Sync All Photos & Data"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <form
                      onSubmit={saveSettings}
                      className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/30 p-4 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                            WhatsApp Order Number (with country code)
                          </label>
                          <input
                            type="text"
                            value={waNumber}
                            onChange={(e) => setWaNumber(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                            Studio Contact Email
                          </label>
                          <input
                            type="email"
                            value={contactEmailInput}
                            onChange={(e) => setContactEmailInput(e.target.value)}
                            className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                          Brand Tagline
                        </label>
                        <input
                          type="text"
                          value={brandTaglineInput}
                          onChange={(e) => setBrandTaglineInput(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                      </div>

                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-2">
                          Brand &amp; Sanctuary Photos (Saved to Cloud / Media)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {(
                            [
                              ["Brand Logo", logoUrl, setLogoUrl],
                              ["Shri Krishna", krishnaUrl, setKrishnaUrl],
                              ["Radha Rani", radhaUrl, setRadhaUrl],
                            ] as const
                          ).map(([lbl, url, setter]) => (
                            <div
                              key={lbl}
                              className="rounded-2xl bg-[#0C0709] border border-[#B7A89A]/25 p-2.5 flex items-center gap-2.5"
                            >
                              <img
                                src={url}
                                alt={lbl}
                                className="w-10 h-10 rounded-xl object-cover shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-mono text-[9.5px] uppercase text-[#B7A89A] mb-1">
                                  {lbl}
                                </p>
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-latte font-mono text-[9px] font-bold uppercase cursor-pointer">
                                  <ImagePlus className="w-3 h-3" />
                                  <span>{uploading ? "..." : "Change"}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                      handleSingleImageUpload(e, setter)
                                    }
                                    className="hidden"
                                  />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A] mb-1">
                          Announcement Ticker Lines (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={announcementText}
                          onChange={(e) => setAnnouncementText(e.target.value)}
                          className="w-full p-3 rounded-xl bg-[#0C0709] border border-[#B7A89A]/35 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-6 h-10 rounded-full bg-[#E8DCC6] text-[#0C0709] font-mono font-bold text-xs uppercase cursor-pointer"
                      >
                        Save Settings
                      </button>
                    </form>

                    {subscribers.length > 0 && (
                      <div className="rounded-3xl bg-[#160C10] border border-[#B7A89A]/30 p-4 space-y-2">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#B7A89A]">
                          Drop Alert Subscribers ({subscribers.length})
                        </p>
                        <div className="max-h-36 overflow-y-auto space-y-1 text-xs font-mono text-[#E8DCC6]/85">
                          {subscribers.map((s) => (
                            <div
                              key={s.email}
                              className="flex items-center justify-between py-1 border-b border-[#B7A89A]/10"
                            >
                              <span className="truncate">{s.email}</span>
                              <span className="text-[10px] text-[#B7A89A] shrink-0">
                                {s.subscribedAt.slice(0, 10)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function QuickProductRow({
  product,
  priceDraft,
  onDraftChange,
  saving,
  onEdit,
  onPriceSave,
  onToggleStock,
  onDelete,
}: {
  product: Product;
  priceDraft: string;
  onDraftChange: (val: string) => void;
  saving: boolean;
  onEdit: () => void;
  onPriceSave: () => void;
  onToggleStock: () => void;
  onDelete: () => void;
}) {
  const savedStr = product.price !== null ? String(product.price) : "";
  const isDirty = priceDraft.trim() !== savedStr;

  return (
    <div className="rounded-2xl bg-[#160C10] border border-[#B7A89A]/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={product.images[0] || "/images/placeholders/poshak-default.svg"}
          alt={product.name}
          className="w-12 h-14 rounded-xl object-cover shrink-0 bg-[#0C0709]"
        />
        <div className="min-w-0">
          <p className="font-serif text-sm font-semibold truncate">
            {product.name}
          </p>
          <p className="font-mono text-[10px] font-semibold text-[#B7A89A] uppercase">
            {product.category} •{" "}
            <span className="text-[#E8DCC6] font-bold">
              {formatPrice(product.price)}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="number"
          min="0"
          placeholder="Set ₹"
          value={priceDraft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onPriceSave();
            }
          }}
          className={`w-24 h-9 px-2.5 rounded-lg bg-[#0C0709] border font-mono text-xs ${isDirty
              ? "border-[#E8DCC6] ring-1 ring-[#E8DCC6]/60 text-[#E8DCC6]"
              : "border-[#B7A89A]/35 text-[#E8DCC6]"
            }`}
        />
        <button
          type="button"
          disabled={saving}
          onClick={onPriceSave}
          title="Save price to live website"
          className={`h-9 px-3 rounded-lg font-mono text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${isDirty
              ? "bg-[#E8DCC6] text-[#0C0709] shadow-sm"
              : "glass-latte text-[#E8DCC6]"
            }`}
        >
          <Check className="w-3 h-3" />
          <span>{saving ? "..." : "Save"}</span>
        </button>

        <button
          onClick={onToggleStock}
          className={`h-9 px-2.5 rounded-lg font-mono text-[10px] font-bold uppercase cursor-pointer ${product.inStock
              ? "bg-emerald-500/20 text-emerald-200"
              : "bg-red-500/20 text-red-200"
            }`}
        >
          {product.inStock ? "Stock" : "Out"}
        </button>

        <button
          onClick={onEdit}
          title="Edit details & photos"
          className="w-9 h-9 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 flex items-center justify-center cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onDelete}
          title="Delete product"
          className="w-9 h-9 rounded-lg bg-[#0C0709] border border-[#B7A89A]/35 text-amber-200 flex items-center justify-center cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
