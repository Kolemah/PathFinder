import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  const settings = await prisma.accountSettings.upsert({ where: { userId }, update: {}, create: { userId } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  try {
    const { userId, ...input } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    const allowed = ["phone", "country", "businessName", "supportEmail", "supportUrl", "returnUrl", "checkoutFeePreference", "adaptivePricing", "emailPaymentReceipt", "emailRefundReceipt", "showInvoiceHistory", "allowPaymentMethodUpdates", "allowCancellation", "cancellationTiming", "requireCancellationReason", "allowPlanChanges", "brandColor", "accentColor", "checkoutSuccessMessage", "connectOnboardingHeadline", "logoUrl", "enabledPaymentMethods"];
    const data = Object.fromEntries(Object.entries(input).filter(([key]) => allowed.includes(key)));
    const settings = await prisma.accountSettings.upsert({ where: { userId }, update: data, create: { userId, ...data } });
    return NextResponse.json({ settings });
  } catch (error) {
    console.log("UPDATE SETTINGS ERROR:", error);
    return NextResponse.json({ error: "Could not save settings" }, { status: 500 });
  }
}
