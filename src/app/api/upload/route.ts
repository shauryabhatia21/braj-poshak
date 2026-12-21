import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { firestoreSetDoc, isFirebaseConfigured } from "@/lib/firebase-rest";

const ALLOWED_EXT: Record<string, { ext: string; mime: string }> = {
  "image/jpeg": { ext: "jpg", mime: "image/jpeg" },
  "image/jpg": { ext: "jpg", mime: "image/jpeg" },
  "image/png": { ext: "png", mime: "image/png" },
  "image/webp": { ext: "webp", mime: "image/webp" },
  "image/avif": { ext: "avif", mime: "image/avif" },
  "image/heic": { ext: "heic", mime: "image/heic" },
  "image/heif": { ext: "heif", mime: "image/heif" },
};

// Keep individual Firestore media docs well under Firestore's 1 MiB document limit
const MAX_LOCAL_BYTES = 15 * 1024 * 1024;
const MAX_FIRESTORE_MEDIA_BYTES = 700 * 1024;

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }
    const spec = ALLOWED_EXT[file.type.toLowerCase()];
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
        createdAt: new Date().toISOString(),
      });
      return NextResponse.json({ url: `/api/media/${mediaId}` });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    const filename = `${mediaId}.${spec.ext}`;
    fs.writeFileSync(path.join(uploadsDir, filename), buf);

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch {
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
