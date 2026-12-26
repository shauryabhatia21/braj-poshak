import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { BackendStorageError, readStore, writeStore } from "@/lib/store";
import { StoreSettings } from "@/lib/types";

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<StoreSettings>;
    const store = await readStore();
    store.settings = {
      ...store.settings,
      brandName: body.brandName?.trim() || store.settings.brandName,
      brandTagline: body.brandTagline?.trim() || store.settings.brandTagline,
      ownerLine: body.ownerLine?.trim() || store.settings.ownerLine,
      designerCredit:
        body.designerCredit?.trim() || store.settings.designerCredit,
      contactEmail: body.contactEmail?.trim() || store.settings.contactEmail,
      whatsappNumber: body.whatsappNumber
        ? String(body.whatsappNumber).replace(/\D/g, "")
        : store.settings.whatsappNumber,
      announcements:
        Array.isArray(body.announcements) && body.announcements.length > 0
          ? body.announcements.map((a) => String(a).trim()).filter(Boolean)
          : store.settings.announcements,
      brandImages: body.brandImages
        ? {
            logo:
              body.brandImages.logo?.trim() ||
              store.settings.brandImages?.logo ||
              "/images/logo.jpg",
            krishna:
              body.brandImages.krishna?.trim() ||
              store.settings.brandImages?.krishna ||
              "/images/krishna.jpg",
            radha:
              body.brandImages.radha?.trim() ||
              store.settings.brandImages?.radha ||
              "/images/radha.jpg",
          }
        : store.settings.brandImages,
    };
    await writeStore(store);
    return NextResponse.json({ settings: store.settings });
  } catch (err) {
    if (err instanceof BackendStorageError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update settings." },
      { status: 400 }
    );
  }
}
