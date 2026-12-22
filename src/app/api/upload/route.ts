import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  firestoreSetDoc,
  isFirebaseConfigured,
  isReadOnlyCloudWithoutFirebase,
} from "@/lib/firebase-rest";
import { CLOUD_FIREBASE_MISSING_MSG } from "@/lib/store";

const ALLOWED_EXT: Record<string, { ext: string; mime: string }> = {
  "image/jpeg": { ext: "jpg", mime: "image/jpeg" },
  "image/jpg": { ext: "jpg", mime: "image/jpeg" },
  "image/png": { ext: "png", mime: "image/png" },
  "image/webp": { ext: "webp", mime: "image/webp" },
  "image/avif": { ext: "avif", mime: "image/avif" },
  "image/heic": { ext: "heic", mime: "image/heic" },
  "image/heif": { ext: "heif", mime: "image/heif" },
};

const EXT_FALLBACK: Record<string, { ext: string; mime: string }> = {
  ".jpg": { ext: "jpg", mime: "image/jpeg" },
  ".jpeg": { ext: "jpg", mime: "image/jpeg" },
  ".png": { ext: "png", mime: "image/png" },
  ".webp": { ext: "webp", mime: "image/webp" },
  ".avif": { ext: "avif", mime: "image/avif" },
  ".heic": { ext: "heic", mime: "image/heic" },
  ".heif": { ext: "heif", mime: "image/heif" },
};

// Keep individual Firestore media docs well under Firestore's 1 MiB document limit
const MAX_LOCAL_BYTES = 15 * 1024 * 1024;
const MAX_FIRESTORE_MEDIA_BYTES = 700 * 1024;

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isReadOnlyCloudWithoutFirebase()) {
    return NextResponse.json({ error: CLOUD_FIREBASE_MISSING_MSG }, { status: 503 });
  }
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }
    const lowerMime = (file.type || "").toLowerCase().split(";")[0].trim();
    const nameExt = path.extname(file.name || "").toLowerCase();
    const spec =
      ALLOWED_EXT[lowerMime] ||
      (!lowerMime || lowerMime === "application/octet-stream"
        ? EXT_FALLBACK[nameExt]
        : undefined) ||
      EXT_FALLBACK[nameExt];
    if (!spec) {
      return NextResponse.json(
        { error: "Unsupported format. Upload JPG, PNG, WebP, or HEIC." },
        { status: 400 }
      );
    }
    if (file.size > MAX_LOCAL_BYTES) {
      return NextResponse.json({ error: "File exceeds 15 MB limit." }, { status: 400 });
    }

    const mediaId = crypto.randomUUID();
    const buf = Buffer.from(await file.arrayBuffer());
    const createdAt = new Date().toISOString();

    if (isFirebaseConfigured()) {
      if (buf.byteLength > MAX_FIRESTORE_MEDIA_BYTES) {
        return NextResponse.json(
          {
            error:
              "Compressed image exceeds 700 KB limit for Firestore media storage.",
          },
          { status: 400 }
        );
      }
      await firestoreSetDoc("media", mediaId, {
        mimeType: spec.mime,
        dataBase64: buf.toString("base64"),
        createdAt,
      });
      return NextResponse.json({ url: `/api/media/${mediaId}` });
    }

    // Store locally in data/uploads/{mediaId}.json so `/api/media/{mediaId}` works cleanly in `next start`
    const uploadsDir = path.join(process.cwd(), "data", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    fs.writeFileSync(
      path.join(uploadsDir, `${mediaId}.json`),
      JSON.stringify({
        mimeType: spec.mime,
        dataBase64: buf.toString("base64"),
        createdAt,
      }),
      "utf-8"
    );

    return NextResponse.json({ url: `/api/media/${mediaId}` });
  } catch (err) {
    console.error("[/api/upload] error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
