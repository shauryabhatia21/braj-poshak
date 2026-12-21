import { NextRequest, NextResponse } from "next/server";
import { firestoreGetDoc, isFirebaseConfigured } from "@/lib/firebase-rest";

interface MediaDoc {
  mimeType?: string;
  dataBase64?: string;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isFirebaseConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 404 });
  }
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    return NextResponse.json({ error: "Invalid media ID" }, { status: 400 });
  }

  const doc = await firestoreGetDoc<MediaDoc>("media", id);
  if (!doc || !doc.dataBase64) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }

  const buffer = Buffer.from(doc.dataBase64, "base64");
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": doc.mimeType || "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
