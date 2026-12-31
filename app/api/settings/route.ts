import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSessionUserIdFromCookies, unauthorizedResponse, forbiddenResponse } from "@/lib/session";

export async function GET(req: Request) {
  const sessionUserId = await getSessionUserIdFromCookies();
  if (!sessionUserId) return unauthorizedResponse();
  const settings = await prisma.accountSettings.upsert({ where: { userId: sessionUserId }, update: {}, create: { userId: sessionUserId } });
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  try {
    const sessionUserId = await getSessionUserIdFromCookies();
    if (!sessionUserId) return unauthorizedResponse();
    const { userId, ...input } = await req.json();
    if (userId && userId !== sessionUserId) return forbiddenResponse();
    const allowed = ["phone", "country", "businessName", "supportEmail", "supportUrl", "returnUrl", "checkoutFeePreference", "adaptivePricing", "emailPaymentReceipt", "emailRefundReceipt", "showInvoiceHistory", "allowPaymentMethodUpdates", "allowCancellation", "cancellationTiming", "requireCancellationReason", "allowPlanChanges", "brandColor", "accentColor", "checkoutSuccessMessage", "connectOnboardingHeadline", "logoUrl", "enabledPaymentMethods"];
    const data = Object.fromEntries(Object.entries(input).filter(([key]) => allowed.includes(key)));
    const settings = await prisma.accountSettings.upsert({ where: { userId: sessionUserId }, update: data, create: { userId: sessionUserId, ...data } });
    return NextResponse.json({ settings });
  } catch (error) {
    console.log("UPDATE SETTINGS ERROR:", error);
    return NextResponse.json({ error: "Could not save settings" }, { status: 500 });
  }
}
