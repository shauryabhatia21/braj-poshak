import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/store";
import { formatPrice } from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { code?: string; subtotal?: number };
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) {
      return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });
    }

    const store = await readStore();
    const coupon = store.coupons.find((c) => c.code.toUpperCase() === code);

    if (!coupon) {
      return NextResponse.json({ error: "Coupon code not found." }, { status: 404 });
    }
    if (!coupon.active) {
      return NextResponse.json(
        { error: "This coupon is currently inactive." },
        { status: 400 }
      );
    }
    if (subtotal > 0 && subtotal < coupon.minOrder) {
      return NextResponse.json(
        { error: `Minimum order of ${formatPrice(coupon.minOrder)} required.` },
        { status: 400 }
      );
    }

    return NextResponse.json({ valid: true, coupon });
  } catch {
    return NextResponse.json({ error: "Invalid coupon request." }, { status: 400 });
  }
}
