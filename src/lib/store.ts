import fs from "node:fs";
import path from "node:path";
import {
  firestoreGetDoc,
  firestoreSetDoc,
  isFirebaseConfigured,
} from "./firebase-rest";
import { CURRENT_SEED_VERSION, DEFAULT_STORE_DATA } from "./seed";
import type { StoreData } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const FIRESTORE_COLLECTION = "store";
const FIRESTORE_DOC_ID = "catalog";

function normalizeStore(parsed: Partial<StoreData> | null | undefined): StoreData {
  if (!parsed || (parsed.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
    return structuredClone(DEFAULT_STORE_DATA);
  }
  return {
    seedVersion: parsed.seedVersion,
    products: Array.isArray(parsed.products)
      ? parsed.products
      : DEFAULT_STORE_DATA.products,
    coupons: Array.isArray(parsed.coupons)
      ? parsed.coupons
      : DEFAULT_STORE_DATA.coupons,
    settings: { ...DEFAULT_STORE_DATA.settings, ...(parsed.settings ?? {}) },
  };
}

export async function readStore(): Promise<StoreData> {
  if (isFirebaseConfigured()) {
    try {
      const doc = await firestoreGetDoc<Partial<StoreData>>(
        FIRESTORE_COLLECTION,
        FIRESTORE_DOC_ID
      );
      if (!doc) {
        await writeStore(DEFAULT_STORE_DATA);
        return structuredClone(DEFAULT_STORE_DATA);
      }
      const normalized = normalizeStore(doc);
      if ((doc.seedVersion ?? 1) < CURRENT_SEED_VERSION) {
        await writeStore(normalized);
      }
      return normalized;
    } catch {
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
    await firestoreSetDoc(
      FIRESTORE_COLLECTION,
      FIRESTORE_DOC_ID,
      data as unknown as Record<string, unknown>
    );
    return;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}
