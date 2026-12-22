import fs from "node:fs";
import path from "node:path";
import {
  firestoreDeleteDoc,
  firestoreGetDoc,
  firestoreSetDoc,
  isFirebaseConfigured,
  isReadOnlyCloudWithoutFirebase,
} from "./firebase-rest";
import { syncSeededMediaToFirebase, toFirebaseMediaUrl } from "./media-catalog";
import {
  CURRENT_SEED_VERSION,
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_DATA,
} from "./seed";
import type { StoreData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const FIRESTORE_COLLECTION = "store";
const FIRESTORE_DOC_ID = "catalog";

export class BackendStorageError extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = "BackendStorageError";
    this.status = status;
  }
}

export const CLOUD_FIREBASE_MISSING_MSG =
  "Firebase Firestore keys (FIREBASE_CLIENT_EMAIL & FIREBASE_PRIVATE_KEY) are not configured on Vercel yet — edits/uploads cannot be saved to cloud until connected. Localhost saves locally in the meantime.";

function mapMediaUrlsForFirebase(data: StoreData): StoreData {
  return {
    ...data,
    categories: data.categories.map((cat) => ({
      ...cat,
      image: toFirebaseMediaUrl(cat.image),
    })),
    products: data.products.map((prod) => ({
      ...prod,
      images: prod.images.map((img) => toFirebaseMediaUrl(img)),
    })),
    settings: {
      ...data.settings,
      brandImages: data.settings.brandImages
        ? {
            logo: toFirebaseMediaUrl(data.settings.brandImages.logo),
            krishna: toFirebaseMediaUrl(data.settings.brandImages.krishna),
            radha: toFirebaseMediaUrl(data.settings.brandImages.radha),
          }
        : undefined,
    },
  };
}

function normalizeStore(parsed: Partial<StoreData> | null | undefined): StoreData {
  if (!parsed || (parsed.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
    return structuredClone(DEFAULT_STORE_DATA);
  }
  return {
    seedVersion: parsed.seedVersion,
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : structuredClone(DEFAULT_CATEGORIES),
    products: Array.isArray(parsed.products)
      ? parsed.products
      : DEFAULT_STORE_DATA.products,
    coupons: Array.isArray(parsed.coupons)
      ? parsed.coupons
      : DEFAULT_STORE_DATA.coupons,
    settings: { ...DEFAULT_STORE_DATA.settings, ...(parsed.settings ?? {}) },
  };
}

async function mirrorNormalizedCollections(data: StoreData): Promise<void> {
  await Promise.all([
    ...data.categories.map((cat) =>
      firestoreSetDoc(
        "categories",
        cat.id,
        cat as unknown as Record<string, unknown>
      )
    ),
    ...data.products.map((prod) =>
      firestoreSetDoc(
        "products",
        prod.id,
        prod as unknown as Record<string, unknown>
      )
    ),
    ...data.coupons.map((cpn) =>
      firestoreSetDoc("coupons", cpn.id, cpn as unknown as Record<string, unknown>)
    ),
    firestoreSetDoc(
      "settings",
      "main",
      data.settings as unknown as Record<string, unknown>
    ),
  ]);
}

export async function readStore(): Promise<StoreData> {
  if (isFirebaseConfigured()) {
    try {
      const doc = await firestoreGetDoc<Partial<StoreData>>(
        FIRESTORE_COLLECTION,
        FIRESTORE_DOC_ID
      );
      if (!doc) {
        const seeded = await syncAllStoreAndMediaToFirebase();
        return seeded.store;
      }
      const normalized = normalizeStore(doc);
      if ((doc.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
        const synced = await syncAllStoreAndMediaToFirebase(normalized);
        return synced.store;
      }
      return normalized;
    } catch (err) {
      console.error("[readStore] Firestore fallback to seed:", err);
      return structuredClone(DEFAULT_STORE_DATA);
    }
  }

  try {
    if (!fs.existsSync(STORE_PATH)) {
      await writeStore(DEFAULT_STORE_DATA);
      return structuredClone(DEFAULT_STORE_DATA);
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const rawParsed = JSON.parse(raw) as Partial<StoreData>;
    const normalized = normalizeStore(rawParsed);
    if ((rawParsed.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
      await writeStore(normalized);
    }
    return normalized;
  } catch {
    return structuredClone(DEFAULT_STORE_DATA);
  }
}

export async function writeStore(data: StoreData): Promise<void> {
  if (isFirebaseConfigured()) {
    const firebaseReady = mapMediaUrlsForFirebase(data);
    await firestoreSetDoc(
      FIRESTORE_COLLECTION,
      FIRESTORE_DOC_ID,
      firebaseReady as unknown as Record<string, unknown>
    );
    await mirrorNormalizedCollections(firebaseReady);
    return;
  }

  if (isReadOnlyCloudWithoutFirebase()) {
    throw new BackendStorageError(CLOUD_FIREBASE_MISSING_MSG, 503);
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}

export async function deleteNormalizedDoc(
  collectionPath: "products" | "categories" | "coupons",
  docId: string
): Promise<void> {
  if (!isFirebaseConfigured() || !docId) return;
  try {
    await firestoreDeleteDoc(collectionPath, docId);
  } catch {
    // Non-fatal if doc already absent
  }
}

export async function syncAllStoreAndMediaToFirebase(
  sourceData?: StoreData
): Promise<{
  store: StoreData;
  mediaUploaded: number;
  mediaSkipped: number;
}> {
  const mediaStats = await syncSeededMediaToFirebase();
  const base = sourceData ?? structuredClone(DEFAULT_STORE_DATA);
  const mapped = mapMediaUrlsForFirebase({
    ...base,
    seedVersion: CURRENT_SEED_VERSION,
  });
  await firestoreSetDoc(
    FIRESTORE_COLLECTION,
    FIRESTORE_DOC_ID,
    mapped as unknown as Record<string, unknown>
  );
  await mirrorNormalizedCollections(mapped);
  return {
    store: mapped,
    mediaUploaded: mediaStats.uploaded,
    mediaSkipped: mediaStats.skipped,
  };
}
