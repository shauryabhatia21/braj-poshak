import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { firestoreSetDoc, isFirebaseConfigured } from "@/lib/firebase-rest";
import { BackendStorageError, readStore, writeStore } from "@/lib/store";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      author?: string;
      rating?: number;
      comment?: string;
    };

    const author = String(body.author || "").trim().slice(0, 60);
    const comment = String(body.comment || "").trim().slice(0, 500);
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));

    if (!author || !comment) {
      return NextResponse.json(
        { error: "Name and review message are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const product = store.products.find((p) => p.id === id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      author,
      rating,
      comment,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    product.reviews.unshift(review);
    await writeStore(store);

    if (isFirebaseConfigured()) {
      await firestoreSetDoc("reviews", review.id, {
        ...review,
        productId: product.id,
        productName: product.name,
      });
    }

    return NextResponse.json({ review, product });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit review." },
      { status: 400 }
    );
  }
}
