import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  firestoreGetDoc,
  firestoreListCollection,
  getFirebaseAccessToken,
  getFirebaseServiceAccount,
  isFirebaseConfigured,
} from "@/lib/firebase-rest";
import { readStore, syncAllStoreAndMediaToFirebase } from "@/lib/store";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sa = getFirebaseServiceAccount();
  const configured = isFirebaseConfigured();
  const store = await readStore();

  let subscribersCount = 0;
  let mediaDocsCount = 0;
  let connectionOk = false;
  let connectionError: string | null = null;

  if (configured) {
    try {
      await getFirebaseAccessToken();
      await firestoreGetDoc("store", "catalog");
      const [subs, mediaDocs] = await Promise.all([
        firestoreListCollection("subscribers"),
        firestoreListCollection("media"),
      ]);
      subscribersCount = subs.length;
      mediaDocsCount = mediaDocs.length;
      connectionOk = true;
    } catch (err) {
      connectionError =
        err instanceof Error ? err.message : "Could not connect to Firestore.";
    }
  }

  return NextResponse.json({
    configured,
    connectionOk,
    connectionError,
    projectId: sa?.project_id || process.env.FIREBASE_PROJECT_ID || null,
    isVercel: Boolean(process.env.VERCEL),
    counts: {
      products: store.products.length,
      categories: store.categories.length,
      coupons: store.coupons.length,
      mediaDocs: mediaDocsCount,
      subscribers: subscribersCount,
    },
  });
}

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isFirebaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Firebase environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are not configured yet.",
      },
      { status: 400 }
    );
  }
  try {
    const current = await readStore();
    const res = await syncAllStoreAndMediaToFirebase(current);
    return NextResponse.json({
      ok: true,
      mediaUploaded: res.mediaUploaded,
      mediaSkipped: res.mediaSkipped,
      store: res.store,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Firebase sync failed." },
      { status: 500 }
    );
  }
}
