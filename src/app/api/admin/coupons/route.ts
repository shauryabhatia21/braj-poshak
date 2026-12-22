import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  BackendStorageError,
  deleteNormalizedDoc,
  readStore,
  writeStore,
} from "@/lib/store";
import { Coupon } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await readStore();
  return NextResponse.json({ coupons: store.coupons });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Coupon>;
    const code = String(body.code || "").trim().toUpperCase().replace(/\s+/g, "");
    const value = Number(body.value || 0);
    if (!code || value <= 0) {
      return NextResponse.json(
        { error: "Coupon code and positive discount value are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    if (store.coupons.some((c) => c.code === code)) {
      return NextResponse.json({ error: "Coupon code already exists." }, { status: 409 });
    }

    const coupon: Coupon = {
      id: `cpn-${crypto.randomUUID().slice(0, 8)}`,
      code,
      discountType: body.discountType === "flat" ? "flat" : "percent",
      value: body.discountType === "flat" ? Math.round(value) : Math.min(95, Math.round(value)),
      minOrder: Math.max(0, Math.round(Number(body.minOrder || 0))),
      active: body.active ?? true,
      description:
        String(body.description || "").trim() ||
        `${value}${body.discountType === "flat" ? "₹" : "%"} off`,
    };

    store.coupons.unshift(coupon);
    await writeStore(store);
    return NextResponse.json({ coupon, coupons: store.coupons });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create coupon." },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { id?: string; active?: boolean };
    const store = await readStore();
    const coupon = store.coupons.find((c) => c.id === body.id);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }
    if (typeof body.active === "boolean") coupon.active = body.active;
    await writeStore(store);
    return NextResponse.json({ coupons: store.coupons });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update coupon." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  try {
    const store = await readStore();
    store.coupons = store.coupons.filter((c) => c.id !== id);
    await writeStore(store);
    if (id) await deleteNormalizedDoc("coupons", id);
    return NextResponse.json({ coupons: store.coupons });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete coupon." },
      { status: 400 }
    );
  }
}
