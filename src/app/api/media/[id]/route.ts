import { NextRequest, NextResponse } from "next/server";
import {
  firestoreGetDoc,
  firestoreSetDoc,
  isFirebaseConfigured,
} from "@/lib/firebase-rest";
import { readLocalSeededAssetBytes } from "@/lib/media-catalog";

interface MediaDoc {
  mimeType?: string;
  dataBase64?: string;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  if (isFirebaseConfigured()) {
    const doc = await firestoreGetDoc<MediaDoc>("media", id);
    if (doc?.dataBase64) {
      const buffer = Buffer.from(doc.dataBase64, "base64");
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": doc.mimeType || "image/webp",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    // Lazily populate Firestore media doc if requested by a known seeded media ID
    const local = readLocalSeededAssetBytes(id);
    if (local && local.buffer.byteLength <= 700 * 1024) {
      try {
        await firestoreSetDoc("media", id, {
          mimeType: local.mimeType,
          dataBase64: local.buffer.toString("base64"),
          createdAt: new Date().toISOString(),
        });
      } catch {
        // Serve local bytes cleanly even if lazy write races
      }
      return new NextResponse(new Uint8Array(local.buffer), {
        status: 200,
        headers: {
          "Content-Type": local.mimeType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  // Fallback when running locally without Firebase env vars
  const local = readLocalSeededAssetBytes(id);
  if (local) {
    return new NextResponse(new Uint8Array(local.buffer), {
      status: 200,
      headers: {
        "Content-Type": local.mimeType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  return NextResponse.json({ error: "Not configured" }, { status: 404 });
}
