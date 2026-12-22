import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  firestoreListCollection,
  firestoreSetDoc,
  isFirebaseConfigured,
  isReadOnlyCloudWithoutFirebase,
} from "@/lib/firebase-rest";
import { CLOUD_FIREBASE_MISSING_MSG } from "@/lib/store";

const SUBSCRIBERS_PATH = path.join(process.cwd(), "data", "subscribers.json");

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (isFirebaseConfigured()) {
    const subscribers = await firestoreListCollection<{
      email: string;
      subscribedAt: string;
    }>("subscribers");
    return NextResponse.json({ subscribers });
  }
  let list: Array<{ email: string; subscribedAt: string }> = [];
  if (fs.existsSync(SUBSCRIBERS_PATH)) {
    try {
      list = JSON.parse(fs.readFileSync(SUBSCRIBERS_PATH, "utf-8"));
    } catch {
      list = [];
    }
  }
  return NextResponse.json({ subscribers: list });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const record = {
      email,
      subscribedAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured()) {
      const docId = crypto
        .createHash("sha256")
        .update(email)
        .digest("hex")
        .slice(0, 24);
      await firestoreSetDoc("subscribers", docId, record);
      return NextResponse.json({ ok: true, email });
    }

    if (isReadOnlyCloudWithoutFirebase()) {
      return NextResponse.json({ error: CLOUD_FIREBASE_MISSING_MSG }, { status: 503 });
    }

    fs.mkdirSync(path.dirname(SUBSCRIBERS_PATH), { recursive: true });
    let list: Array<{ email: string; subscribedAt: string }> = [];
    if (fs.existsSync(SUBSCRIBERS_PATH)) {
      try {
        list = JSON.parse(fs.readFileSync(SUBSCRIBERS_PATH, "utf-8"));
      } catch {
        list = [];
      }
    }
    if (!list.some((item) => item.email === email)) {
      list.unshift(record);
      fs.writeFileSync(SUBSCRIBERS_PATH, JSON.stringify(list, null, 2), "utf-8");
    }
    return NextResponse.json({ ok: true, email });
  } catch {
    return NextResponse.json(
      { error: "Could not save subscription right now." },
      { status: 500 }
    );
  }
}
