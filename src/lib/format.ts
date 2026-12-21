import type { CartItem, Coupon, Product } from "./types";

export function formatPrice(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return "Price on Request";
  }
  return `₹${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(price)}`;
}

export function getSavingsPercent(
  price: number | null,
  compareAtPrice: number | null
): number | null {
  if (
    price === null ||
    compareAtPrice === null ||
    compareAtPrice <= price ||
    compareAtPrice <= 0
  ) {
    return null;
  }
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export interface CartSummary {
  subtotal: number;
  hasNilPrice: boolean;
  discount: number;
  total: number;
  couponError: string | null;
}

export function calculateCartSummary(
  items: CartItem[],
  coupon: Coupon | null
): CartSummary {
  let subtotal = 0;
  let hasNilPrice = false;

  for (const item of items) {
    if (item.price === null || item.price === undefined) {
      hasNilPrice = true;
    } else {
      subtotal += item.price * item.quantity;
    }
  }

  let discount = 0;
  let couponError: string | null = null;

  if (coupon) {
    if (!coupon.active) {
      couponError = "This coupon is currently inactive.";
    } else if (subtotal > 0 && subtotal < coupon.minOrder) {
      couponError = `Minimum order of ${formatPrice(coupon.minOrder)} required.`;
    } else if (subtotal > 0) {
      discount =
        coupon.discountType === "percent"
          ? Math.round((subtotal * coupon.value) / 100)
          : Math.min(subtotal, coupon.value);
    }
  }

  return {
    subtotal,
    hasNilPrice,
    discount,
    total: Math.max(0, subtotal - discount),
    couponError,
  };
}

function resolvePhotoLink(imagePath: string, origin?: string): string {
  if (!imagePath) return "";
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  if (imagePath.startsWith("data:")) {
    return "(Uploaded Product Photo)";
  }
  return origin ? `${origin.replace(/\/$/, "")}${imagePath}` : imagePath;
}

export function buildWhatsAppSingleOrderUrl(params: {
  whatsappNumber: string;
  product: Product;
  variant: string;
  quantity: number;
  giftNote?: string;
  coupon?: Coupon | null;
  origin?: string;
}): string {
  const { whatsappNumber, product, variant, quantity, giftNote, coupon, origin } =
    params;
  const cleanPhone = whatsappNumber.replace(/\D/g, "");
  const unitPrice = product.price;
  const subtotal = unitPrice !== null ? unitPrice * quantity : null;

  let discount = 0;
  if (coupon && coupon.active && subtotal !== null && subtotal >= coupon.minOrder) {
    discount =
      coupon.discountType === "percent"
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);
  }

  const lines = [
    `Jai Shri Krishna! Hello *Braj Poshak by Shaurya Bhatia*! 🪷`,
    `I would like to order for Thakurji:`,
    ``,
    `*Poshak / Item:* ${product.name}`,
    `*Collection:* ${product.category.toUpperCase()}`,
    variant ? `*Thakurji Size / Style:* ${variant}` : "",
    `*Quantity:* ${quantity}`,
    `*Price:* ${
      unitPrice !== null
        ? `${formatPrice(unitPrice)} × ${quantity} = ${formatPrice(subtotal)}`
        : "Price on Request (Please share quote)"
    }`,
    coupon && coupon.active
      ? `*Coupon Applied:* ${coupon.code} (${
          coupon.discountType === "percent"
            ? `${coupon.value}% OFF`
            : `${formatPrice(coupon.value)} OFF`
        }${discount > 0 ? ` — Saved ${formatPrice(discount)}` : ""})`
      : "",
    subtotal !== null && discount > 0
      ? `*Final Total:* ${formatPrice(Math.max(0, subtotal - discount))}`
      : "",
    giftNote?.trim() ? `*Seva / Gift Message:* "${giftNote.trim()}"` : "",
    product.images[0]
      ? `*Photo:* ${resolvePhotoLink(product.images[0], origin)}`
      : "",
    ``,
    `Please confirm Thakurji size availability and delivery details!`,
  ].filter(Boolean);

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildWhatsAppCartOrderUrl(params: {
  whatsappNumber: string;
  items: CartItem[];
  coupon?: Coupon | null;
  orderGiftNote?: string;
  origin?: string;
}): string {
  const { whatsappNumber, items, coupon, orderGiftNote, origin } = params;
  const cleanPhone = whatsappNumber.replace(/\D/g, "");
  const summary = calculateCartSummary(items, coupon ?? null);

  const itemBlocks = items.map((item, idx) => {
    const linePrice =
      item.price !== null
        ? `${formatPrice(item.price)} × ${item.quantity} = ${formatPrice(
            item.price * item.quantity
          )}`
        : "Price on Request";
    return [
      `${idx + 1}. *${item.name}*`,
      item.variant ? `   • Size / Style: ${item.variant}` : "",
      `   • Qty: ${item.quantity}`,
      `   • Price: ${linePrice}`,
      item.giftNote?.trim() ? `   • Note: "${item.giftNote.trim()}"` : "",
      item.image ? `   • Photo: ${resolvePhotoLink(item.image, origin)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const lines = [
    `Jai Shri Krishna! Hello *Braj Poshak by Shaurya Bhatia*! 🪷`,
    `I would like to place a seva order (${items.reduce((a, b) => a + b.quantity, 0)} item(s)):`,
    ``,
    ...itemBlocks,
    ``,
    coupon && !summary.couponError
      ? `*Coupon Code:* ${coupon.code} (${
          coupon.discountType === "percent"
            ? `${coupon.value}% OFF`
            : `${formatPrice(coupon.value)} OFF`
        })`
      : "",
    summary.subtotal > 0
      ? `*Subtotal:* ${formatPrice(summary.subtotal)}${
          summary.hasNilPrice ? " + Pending Price Items" : ""
        }`
      : `*Total:* Price on Request (Please share quote)`,
    summary.discount > 0 ? `*Discount:* -${formatPrice(summary.discount)}` : "",
    summary.subtotal > 0
      ? `*Estimated Total:* ${formatPrice(summary.total)}${
          summary.hasNilPrice ? " (+ pending items)" : ""
        }`
      : "",
    orderGiftNote?.trim()
      ? `*Delivery / Seva Note:* "${orderGiftNote.trim()}"`
      : "",
    ``,
    `Please confirm order details & dispatch timeline!`,
  ].filter(Boolean);

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
