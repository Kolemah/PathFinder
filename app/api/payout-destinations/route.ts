import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSessionUserIdFromCookies, unauthorizedResponse, forbiddenResponse } from "@/lib/session";

export async function GET(req: Request) {
  const sessionUserId = await getSessionUserIdFromCookies();
  if (!sessionUserId) return unauthorizedResponse();
  return NextResponse.json({ destinations: await prisma.payoutDestination.findMany({ where: { userId: sessionUserId }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(req: Request) {
  const sessionUserId = await getSessionUserIdFromCookies();
  if (!sessionUserId) return unauthorizedResponse();
  const { userId, name, type, details, currency, isDefault } = await req.json();
  if (userId && userId !== sessionUserId) return forbiddenResponse();
  if (!name || !type || !details) return NextResponse.json({ error: "Name, type, and details are required" }, { status: 400 });
  if (isDefault) await prisma.payoutDestination.updateMany({ where: { userId: sessionUserId }, data: { isDefault: false } });
  const destination = await prisma.payoutDestination.create({ data: { userId: sessionUserId, name, type, details, currency: currency || "USD", isDefault: Boolean(isDefault) } });
  return NextResponse.json({ destination }, { status: 201 });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const sessionUserId = await getSessionUserIdFromCookies();
  if (!sessionUserId) return unauthorizedResponse();
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
  const requestedUserId = url.searchParams.get("userId");
  if (requestedUserId && requestedUserId !== sessionUserId) return forbiddenResponse();
  await prisma.payoutDestination.deleteMany({ where: { id, userId: sessionUserId } });
  return NextResponse.json({ ok: true });
}
