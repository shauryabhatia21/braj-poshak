import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  BackendStorageError,
  deleteNormalizedDoc,
  readStore,
  writeStore,
} from "@/lib/store";
import { Product } from "@/lib/types";

function parsePrice(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null;
}

function makeSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `poshak-${Date.now()}`
  );
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Product>;
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }

    const store = await readStore();
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: makeSlug(name),
      name,
      category: body.category || "premium",
      description:
        String(body.description || "").trim() ||
        "Handcrafted Thakurji creation made with devotion by Braj Poshak.",
      price: parsePrice(body.price),
      compareAtPrice: parsePrice(body.compareAtPrice),
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["/images/placeholders/poshak-default.svg"],
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants.map((v) => String(v).trim()).filter(Boolean)
          : ["3 No. (7-8 in)"],
      inStock: body.inStock ?? true,
      isBestSeller: Boolean(body.isBestSeller),
      isViral: Boolean(body.isViral),
      badge: body.badge ? String(body.badge).trim() : undefined,
      specs: {
        material: body.specs?.material || "Pure Silk, Velvet & Handcrafted Zari",
        height: body.specs?.height || "Available in Thakurji Sizes 1–6 No.",
        wrapping: body.specs?.wrapping || "Signature Velvet & Mocha Cream Seva Box",
        care: body.specs?.care || "Keep dry; store gently wrapped in muslin",
        dispatch: body.specs?.dispatch || "Dispatched within 3–4 working days",
      },
      reviews: [],
      createdAt: new Date().toISOString(),
    };

    store.products.unshift(product);
    await writeStore(store);
    return NextResponse.json({ product, products: store.products });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add product." },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Product> & {
      id?: string;
      updates?: Array<{ id?: string; price?: unknown; compareAtPrice?: unknown }>;
    };

    if (Array.isArray(body.updates)) {
      const updatesById = new Map(
        body.updates
          .filter((u): u is { id: string; price?: unknown; compareAtPrice?: unknown } =>
            Boolean(u.id)
          )
          .map((u) => [u.id, u])
      );
      if (updatesById.size === 0) {
        return NextResponse.json(
          { error: "No valid updates provided." },
          { status: 400 }
        );
      }
      const store = await readStore();
      let updatedCount = 0;
      store.products = store.products.map((existing) => {
        const patch = updatesById.get(existing.id);
        if (!patch) return existing;
        updatedCount += 1;
        return {
          ...existing,
          price: patch.price !== undefined ? parsePrice(patch.price) : existing.price,
          compareAtPrice:
            patch.compareAtPrice !== undefined
              ? parsePrice(patch.compareAtPrice)
              : existing.compareAtPrice,
        };
      });
      await writeStore(store);
      return NextResponse.json({ updatedCount, products: store.products });
    }

    if (!body.id) {
      return NextResponse.json({ error: "Product id is required." }, { status: 400 });
    }

    const store = await readStore();
    const idx = store.products.findIndex((p) => p.id === body.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const existing = store.products[idx];
    const updated: Product = {
      ...existing,
      ...body,
      id: existing.id,
      price: body.price !== undefined ? parsePrice(body.price) : existing.price,
      compareAtPrice:
        body.compareAtPrice !== undefined
          ? parsePrice(body.compareAtPrice)
          : existing.compareAtPrice,
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : existing.images,
      variants:
        Array.isArray(body.variants) && body.variants.length > 0
          ? body.variants.map((v) => String(v).trim()).filter(Boolean)
          : existing.variants,
      specs: { ...existing.specs, ...(body.specs ?? {}) },
    };

    store.products[idx] = updated;
    await writeStore(store);
    return NextResponse.json({ product: updated, products: store.products });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }
  try {
    const store = await readStore();
    store.products = store.products.filter((p) => p.id !== id);
    await writeStore(store);
    await deleteNormalizedDoc("products", id);
    return NextResponse.json({ products: store.products });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product." },
      { status: 400 }
    );
  }
}
