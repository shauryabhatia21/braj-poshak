import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  formatPrice,
  getSavingsPercent,
  calculateCartSummary,
  buildWhatsAppSingleOrderUrl,
  buildWhatsAppCartOrderUrl,
} from "../src/lib/format.ts";
import {
  createAdminSessionToken,
  verifyAdminSessionToken,
  verifyAdminCredentials,
} from "../src/lib/auth.ts";
import { DEFAULT_CATEGORIES, DEFAULT_STORE_DATA } from "../src/lib/seed.ts";
import {
  toFirestoreValue,
  fromFirestoreValue,
  getFirebaseServiceAccount,
  isReadOnlyCloudWithoutFirebase,
} from "../src/lib/firebase-rest.ts";
import { SEEDED_MEDIA_ASSETS, toFirebaseMediaUrl } from "../src/lib/media-catalog.ts";
import type { Coupon, Product, CartItem } from "../src/lib/types.ts";

// 1. Price & Discount Helpers
assert.equal(formatPrice(null), "Price on Request");
assert.equal(formatPrice(undefined), "Price on Request");
assert.equal(formatPrice(2499), "₹2,499");
assert.equal(getSavingsPercent(null, 3000), null);
assert.equal(getSavingsPercent(2400, 3000), 20);

const couponBraj10: Coupon = {
  id: "c1",
  code: "BRAJ10",
  discountType: "percent",
  value: 10,
  minOrder: 500,
  active: true,
  description: "10% blessing off",
};

const couponFlat200: Coupon = {
  id: "c2",
  code: "RADHE200",
  discountType: "flat",
  value: 200,
  minOrder: 1999,
  active: true,
  description: "₹200 off",
};

const sampleItems: CartItem[] = [
  {
    key: "p1-3no",
    productId: "prod-basant-utsav",
    name: "Basant Utsav Zari Silk Poshak",
    price: 2499,
    image: "/images/products/basant-utsav-poshak.jpg",
    variant: "3 No. (7-8 in)",
    quantity: 1,
    giftNote: "For Janmashtami Seva",
  },
  {
    key: "p2-yugal",
    productId: "prod-yugal-sarkar",
    name: "Yugal Sarkar Bridal Silk Ensemble",
    price: null,
    image: "/images/products/radha-krishna-yugal-poshak.jpg",
    variant: "9 Inch Pair",
    quantity: 1,
    giftNote: "",
  },
];

const summaryPercent = calculateCartSummary(sampleItems, couponBraj10);
assert.equal(summaryPercent.subtotal, 2499);
assert.equal(summaryPercent.discount, 250);
assert.equal(summaryPercent.total, 2249);
assert.equal(summaryPercent.hasNilPrice, true);
assert.equal(summaryPercent.couponError, null);

const summaryFlat = calculateCartSummary(sampleItems, couponFlat200);
assert.equal(summaryFlat.discount, 200);
assert.equal(summaryFlat.total, 2299);

// Min order check
const lowCartSummary = calculateCartSummary(
  [{ ...sampleItems[0], price: 699 }],
  couponFlat200
);
assert.equal(lowCartSummary.discount, 0);
assert.ok(lowCartSummary.couponError?.includes("Minimum order"));

// 2. WhatsApp Order Redirect Builders
const customProduct: Product = {
  id: "p-custom",
  slug: "yugal-sarkar-bridal-silk-ensemble",
  name: "Yugal Sarkar Bridal Silk Ensemble",
  category: "premium",
  description: "Custom Yugal Sarkar poshak",
  price: null,
  compareAtPrice: null,
  images: ["/images/products/radha-krishna-yugal-poshak.jpg"],
  variants: ["9 Inch Pair"],
  inStock: true,
  isBestSeller: false,
  specs: {
    material: "Banarasi Silk",
    height: "9 Inch Pair",
    wrapping: "Temple gift box",
    care: "Dry clean",
    dispatch: "7-10 days",
  },
  reviews: [],
  createdAt: "2026-12-20T00:00:00Z",
};

const singleWa = buildWhatsAppSingleOrderUrl({
  whatsappNumber: "+91 92867 75371",
  product: customProduct,
  variant: "9 Inch Pair",
  quantity: 1,
  giftNote: "Jai Shri Krishna",
  coupon: couponBraj10,
  origin: "https://brajposhak.vercel.app",
});
assert.ok(singleWa.startsWith("https://wa.me/919286775371?text="));
assert.ok(decodeURIComponent(singleWa).includes("Yugal Sarkar Bridal Silk Ensemble"));
assert.ok(decodeURIComponent(singleWa).includes("Price on Request"));
assert.ok(
  decodeURIComponent(singleWa).includes(
    "https://brajposhak.vercel.app/images/products/radha-krishna-yugal-poshak.jpg"
  )
);

const cartWa = buildWhatsAppCartOrderUrl({
  whatsappNumber: "919286775371",
  items: sampleItems,
  coupon: couponBraj10,
  orderGiftNote: "Deliver in Muzaffarnagar",
  origin: "https://brajposhak.vercel.app",
});
assert.ok(cartWa.startsWith("https://wa.me/919286775371?text="));
assert.ok(decodeURIComponent(cartWa).includes("BRAJ10"));
assert.ok(decodeURIComponent(cartWa).includes("Basant Utsav Zari Silk Poshak"));
assert.ok(decodeURIComponent(cartWa).includes("Deliver in Muzaffarnagar"));

// 3. Admin Auth Signing & Timing-Safe Verification
process.env.ADMIN_EMAIL = "shauryabhatia177@gmail.com";
process.env.ADMIN_PASSWORD = "test-braj-password";
process.env.AUTH_SECRET = "test-braj-secret";

assert.equal(
  verifyAdminCredentials("SHAURYABHATIA177@GMAIL.COM ", "test-braj-password"),
  true
);
assert.equal(
  verifyAdminCredentials("shauryabhatia177@gmail.com", "wrong-password"),
  false
);

const token = createAdminSessionToken("shauryabhatia177@gmail.com");
assert.equal(verifyAdminSessionToken(token), true);
assert.equal(verifyAdminSessionToken(`${token}tampered`), false);

// 4. Seed Catalog Integrity (13 Thakurji products, all 7 categories, valid local images)
assert.equal(DEFAULT_STORE_DATA.products.length, 13);
assert.ok(DEFAULT_STORE_DATA.products.some((p) => p.price === null));
assert.ok(DEFAULT_STORE_DATA.products.some((p) => p.price === 2499));
assert.equal(
  DEFAULT_STORE_DATA.products.filter((p) => p.category === "midrange").length,
  4
);
assert.equal(
  DEFAULT_STORE_DATA.products.filter((p) => p.category === "uppermid").length,
  1
);
assert.equal(DEFAULT_STORE_DATA.settings.whatsappNumber, "919286775371");
assert.equal(DEFAULT_STORE_DATA.settings.contactEmail, "shauryabhatia177@gmail.com");
for (const prod of DEFAULT_STORE_DATA.products) {
  assert.ok(prod.images.length >= 1);
  for (const img of prod.images) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), "public", img.replace(/^\//, ""))),
      `Missing product image: ${img}`
    );
  }
}
const cats = new Set(DEFAULT_STORE_DATA.products.map((p) => p.category));
for (const c of ["midrange", "uppermid", "premium", "lights", "simple", "shringar", "seva"]) {
  assert.ok(cats.has(c as Product["category"]), `Missing category: ${c}`);
}

// 5. Firestore Value Encoding Roundtrip (null, integer, string, nested arrays/objects)
const encodedStore = toFirestoreValue(DEFAULT_STORE_DATA);
const decodedStore = fromFirestoreValue(encodedStore) as typeof DEFAULT_STORE_DATA;
assert.equal(decodedStore.products.length, DEFAULT_STORE_DATA.products.length);
assert.equal(
  decodedStore.products.find((p) => p.id === "prod-yugal-sarkar")?.price,
  null
);
assert.equal(decodedStore.coupons[0].code, "BRAJ10");
assert.equal(decodedStore.settings.whatsappNumber, "919286775371");

// 6. Categories & Seeded Firebase Media Integrity (all 21 photos < 700 KB)
assert.equal(DEFAULT_CATEGORIES.length, 7);
assert.equal(DEFAULT_STORE_DATA.categories.length, 7);
assert.equal(
  toFirebaseMediaUrl("/images/logo.jpg"),
  "/api/media/bp-brand-logo"
);
assert.equal(
  toFirebaseMediaUrl("/images/products/haldi-kundan-front.jpg"),
  "/api/media/bp-haldi-kundan-front"
);
assert.equal(SEEDED_MEDIA_ASSETS.length, 21);
for (const asset of SEEDED_MEDIA_ASSETS) {
  const fullPath = path.join(process.cwd(), "public", asset.relativeDiskPath);
  assert.ok(fs.existsSync(fullPath), `Missing asset on disk: ${asset.relativeDiskPath}`);
  const bytes = fs.statSync(fullPath).size;
  assert.ok(
    bytes < 700 * 1024,
    `Asset exceeds Firestore 700 KB safe doc budget: ${asset.relativeDiskPath} (${bytes} bytes)`
  );
}

// 7. Firebase Service Account Parsing & Read-Only Cloud Guard
const prevEnv = {
  pid: process.env.FIREBASE_PROJECT_ID,
  email: process.env.FIREBASE_CLIENT_EMAIL,
  key: process.env.FIREBASE_PRIVATE_KEY,
  vercel: process.env.VERCEL,
};
process.env.FIREBASE_PROJECT_ID = '"braj-poshak-studio"';
process.env.FIREBASE_CLIENT_EMAIL = 'firebase-admin@braj-poshak-studio.iam.gserviceaccount.com';
process.env.FIREBASE_PRIVATE_KEY = '"line1\\nline2"';
process.env.VERCEL = "1";
const saParsed = getFirebaseServiceAccount();
assert.equal(saParsed?.project_id, "braj-poshak-studio");
assert.equal(saParsed?.private_key, "line1\nline2");
assert.equal(isReadOnlyCloudWithoutFirebase(), false);

delete process.env.FIREBASE_CLIENT_EMAIL;
delete process.env.FIREBASE_PRIVATE_KEY;
assert.equal(isReadOnlyCloudWithoutFirebase(), true);
delete process.env.VERCEL;
assert.equal(isReadOnlyCloudWithoutFirebase(), false);

// Restore env vars
if (prevEnv.pid !== undefined) process.env.FIREBASE_PROJECT_ID = prevEnv.pid;
else delete process.env.FIREBASE_PROJECT_ID;
if (prevEnv.email !== undefined) process.env.FIREBASE_CLIENT_EMAIL = prevEnv.email;
else delete process.env.FIREBASE_CLIENT_EMAIL;
if (prevEnv.key !== undefined) process.env.FIREBASE_PRIVATE_KEY = prevEnv.key;
else delete process.env.FIREBASE_PRIVATE_KEY;
if (prevEnv.vercel !== undefined) process.env.VERCEL = prevEnv.vercel;
else delete process.env.VERCEL;

console.log(
  "All Braj Poshak store, WhatsApp, catalog seed, Firebase media assets, Firestore codec, and admin auth assertions passed!"
);
