import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  BackendStorageError,
  deleteNormalizedDoc,
  readStore,
  writeStore,
} from "@/lib/store";
import { CategoryItem } from "@/lib/types";

function slugifyId(val: string): string {
  return (
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `cat-${Date.now()}`
  );
}

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ categories: store.categories });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<CategoryItem>;
    const label = String(body.label || "").trim();
    if (!label) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const id = slugifyId(body.id || label);
    if (id === "all" || store.categories.some((c) => c.id === id)) {
      return NextResponse.json(
        { error: "Category ID already exists." },
        { status: 409 }
      );
    }

    const item: CategoryItem = {
      id,
      label,
      shortLabel: String(body.shortLabel || label).trim().slice(0, 18),
      subtitle: String(body.subtitle || "Curated Poshaks").trim(),
      image:
        String(body.image || "").trim() ||
        "/images/products/haldi-kundan-front.jpg",
      order:
        typeof body.order === "number"
          ? body.order
          : store.categories.length + 1,
    };

    store.categories.push(item);
    store.categories.sort((a, b) => a.order - b.order);
    await writeStore(store);

    return NextResponse.json({ category: item, categories: store.categories });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add category." },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<CategoryItem>;
    if (!body.id) {
      return NextResponse.json(
        { error: "Category id is required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const idx = store.categories.findIndex((c) => c.id === body.id);
    if (idx === -1) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    const existing = store.categories[idx];
    store.categories[idx] = {
      ...existing,
      ...body,
      id: existing.id,
      label: body.label ? String(body.label).trim() : existing.label,
      shortLabel: body.shortLabel
        ? String(body.shortLabel).trim()
        : existing.shortLabel,
      subtitle: body.subtitle ? String(body.subtitle).trim() : existing.subtitle,
      image: body.image ? String(body.image).trim() : existing.image,
      order: typeof body.order === "number" ? body.order : existing.order,
    };
    store.categories.sort((a, b) => a.order - b.order);
    await writeStore(store);

    return NextResponse.json({ categories: store.categories });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update category." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id || id === "all") {
    return NextResponse.json(
      { error: "Valid category id required." },
      { status: 400 }
    );
  }
  try {
    const store = await readStore();
    store.categories = store.categories.filter((c) => c.id !== id);
    await writeStore(store);
    await deleteNormalizedDoc("categories", id);
    return NextResponse.json({ categories: store.categories });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete category." },
      { status: 400 }
    );
  }
}
