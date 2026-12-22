import fs from "node:fs";
import path from "node:path";
import { firestoreGetDoc, firestoreSetDoc, isFirebaseConfigured } from "./firebase-rest.ts";

export interface SeededMediaAsset {
  id: string;
  publicPath: string;
  relativeDiskPath: string;
  mimeType: string;
}

export const SEEDED_MEDIA_ASSETS: SeededMediaAsset[] = [
  { id: "bp-brand-logo", publicPath: "/images/logo.jpg", relativeDiskPath: "images/logo.jpg", mimeType: "image/jpeg" },
  { id: "bp-brand-krishna", publicPath: "/images/krishna.jpg", relativeDiskPath: "images/krishna.jpg", mimeType: "image/jpeg" },
  { id: "bp-brand-radha", publicPath: "/images/radha.jpg", relativeDiskPath: "images/radha.jpg", mimeType: "image/jpeg" },
  { id: "bp-haldi-kundan-front", publicPath: "/images/products/haldi-kundan-front.jpg", relativeDiskPath: "images/products/haldi-kundan-front.jpg", mimeType: "image/jpeg" },
  { id: "bp-haldi-kundan-back", publicPath: "/images/products/haldi-kundan-back.jpg", relativeDiskPath: "images/products/haldi-kundan-back.jpg", mimeType: "image/jpeg" },
  { id: "bp-neel-kamal-front", publicPath: "/images/products/neel-kamal-front.jpg", relativeDiskPath: "images/products/neel-kamal-front.jpg", mimeType: "image/jpeg" },
  { id: "bp-neel-kamal-back", publicPath: "/images/products/neel-kamal-back.jpg", relativeDiskPath: "images/products/neel-kamal-back.jpg", mimeType: "image/jpeg" },
  { id: "bp-lavender-gulab-front", publicPath: "/images/products/lavender-gulab-front.jpg", relativeDiskPath: "images/products/lavender-gulab-front.jpg", mimeType: "image/jpeg" },
  { id: "bp-lavender-gulab-back", publicPath: "/images/products/lavender-gulab-back.jpg", relativeDiskPath: "images/products/lavender-gulab-back.jpg", mimeType: "image/jpeg" },
  { id: "bp-morpankh-shahi-front", publicPath: "/images/products/morpankh-shahi-front.jpg", relativeDiskPath: "images/products/morpankh-shahi-front.jpg", mimeType: "image/jpeg" },
  { id: "bp-morpankh-shahi-back", publicPath: "/images/products/morpankh-shahi-back.jpg", relativeDiskPath: "images/products/morpankh-shahi-back.jpg", mimeType: "image/jpeg" },
  { id: "bp-pista-kamal-front", publicPath: "/images/products/pista-kamal-front.jpg", relativeDiskPath: "images/products/pista-kamal-front.jpg", mimeType: "image/jpeg" },
  { id: "bp-pista-kamal-back", publicPath: "/images/products/pista-kamal-back.jpg", relativeDiskPath: "images/products/pista-kamal-back.jpg", mimeType: "image/jpeg" },
  { id: "bp-basant-utsav-poshak", publicPath: "/images/products/basant-utsav-poshak.jpg", relativeDiskPath: "images/products/basant-utsav-poshak.jpg", mimeType: "image/jpeg" },
  { id: "bp-jyoti-mahatsav-led-poshak", publicPath: "/images/products/jyoti-mahatsav-led-poshak.jpg", relativeDiskPath: "images/products/jyoti-mahatsav-led-poshak.jpg", mimeType: "image/jpeg" },
  { id: "bp-nitya-seva-cotton-poshak", publicPath: "/images/products/nitya-seva-cotton-poshak.jpg", relativeDiskPath: "images/products/nitya-seva-cotton-poshak.jpg", mimeType: "image/jpeg" },
  { id: "bp-kundan-shahi-poshak", publicPath: "/images/products/kundan-shahi-poshak.jpg", relativeDiskPath: "images/products/kundan-shahi-poshak.jpg", mimeType: "image/jpeg" },
  { id: "bp-radha-krishna-yugal-poshak", publicPath: "/images/products/radha-krishna-yugal-poshak.jpg", relativeDiskPath: "images/products/radha-krishna-yugal-poshak.jpg", mimeType: "image/jpeg" },
  { id: "bp-morpankh-mukut-bansuri", publicPath: "/images/products/morpankh-mukut-bansuri.jpg", relativeDiskPath: "images/products/morpankh-mukut-bansuri.jpg", mimeType: "image/jpeg" },
  { id: "bp-shringar-pearl-haar", publicPath: "/images/products/shringar-pearl-haar.jpg", relativeDiskPath: "images/products/shringar-pearl-haar.jpg", mimeType: "image/jpeg" },
  { id: "bp-velvet-jhula-singhasan", publicPath: "/images/products/velvet-jhula-singhasan.jpg", relativeDiskPath: "images/products/velvet-jhula-singhasan.jpg", mimeType: "image/jpeg" },
];

const BY_ID = new Map(SEEDED_MEDIA_ASSETS.map((a) => [a.id, a]));
const BY_PUBLIC_PATH = new Map(SEEDED_MEDIA_ASSETS.map((a) => [a.publicPath, a]));

export function toFirebaseMediaUrl(pathOrUrl: string): string {
  const asset = BY_PUBLIC_PATH.get(pathOrUrl);
  return asset ? `/api/media/${asset.id}` : pathOrUrl;
}

export function getSeededAssetById(id: string): SeededMediaAsset | undefined {
  return BY_ID.get(id);
}

export function readLocalSeededAssetBytes(
  id: string
): { mimeType: string; buffer: Buffer } | null {
  const asset = BY_ID.get(id);
  if (asset) {
    const diskPath = path.join(process.cwd(), "public", asset.relativeDiskPath);
    if (fs.existsSync(diskPath)) {
      return {
        mimeType: asset.mimeType,
        buffer: fs.readFileSync(diskPath),
      };
    }
  }

  const localUploadJson = path.join(process.cwd(), "data", "uploads", `${id}.json`);
  if (fs.existsSync(localUploadJson)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(localUploadJson, "utf-8")) as {
        mimeType?: string;
        dataBase64?: string;
      };
      if (parsed.dataBase64) {
        return {
          mimeType: parsed.mimeType || "image/webp",
          buffer: Buffer.from(parsed.dataBase64, "base64"),
        };
      }
    } catch {
      // ignore malformed upload JSON
    }
  }
  return null;
}

export async function syncLocalUploadsToFirebase(): Promise<{
  uploaded: number;
  skipped: number;
}> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase service account is not configured.");
  }
  const uploadsDir = path.join(process.cwd(), "data", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    return { uploaded: 0, skipped: 0 };
  }

  let uploaded = 0;
  let skipped = 0;
  for (const file of fs.readdirSync(uploadsDir)) {
    if (!file.endsWith(".json")) continue;
    const mediaId = file.replace(/\.json$/, "");
    if (!/^[a-zA-Z0-9-]+$/.test(mediaId)) continue;
    try {
      const existing = await firestoreGetDoc<{ mimeType?: string }>("media", mediaId);
      if (existing?.mimeType) {
        skipped += 1;
        continue;
      }
      const parsed = JSON.parse(
        fs.readFileSync(path.join(uploadsDir, file), "utf-8")
      ) as { mimeType?: string; dataBase64?: string; createdAt?: string };
      if (!parsed.dataBase64) {
        skipped += 1;
        continue;
      }
      const byteLen = Buffer.from(parsed.dataBase64, "base64").byteLength;
      if (byteLen > 700 * 1024) {
        skipped += 1;
        continue;
      }
      await firestoreSetDoc("media", mediaId, {
        mimeType: parsed.mimeType || "image/webp",
        dataBase64: parsed.dataBase64,
        createdAt: parsed.createdAt || new Date().toISOString(),
      });
      uploaded += 1;
    } catch {
      skipped += 1;
    }
  }
  return { uploaded, skipped };
}

/**
 * Uploads all seeded & locally uploaded images into Firestore `media/{id}` if missing.
 * Keeps every file well below Firestore's 1 MiB document size limit.
 */
export async function syncSeededMediaToFirebase(): Promise<{
  uploaded: number;
  skipped: number;
}> {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase service account is not configured.");
  }

  let uploaded = 0;
  let skipped = 0;

  for (const asset of SEEDED_MEDIA_ASSETS) {
    const existing = await firestoreGetDoc<{ mimeType?: string }>("media", asset.id);
    if (existing?.mimeType) {
      skipped += 1;
      continue;
    }
    const local = readLocalSeededAssetBytes(asset.id);
    if (!local || local.buffer.byteLength > 700 * 1024) {
      skipped += 1;
      continue;
    }
    await firestoreSetDoc("media", asset.id, {
      mimeType: local.mimeType,
      dataBase64: local.buffer.toString("base64"),
      createdAt: new Date().toISOString(),
    });
    uploaded += 1;
  }

  const localStats = await syncLocalUploadsToFirebase();
  return {
    uploaded: uploaded + localStats.uploaded,
    skipped: skipped + localStats.skipped,
  };
}
