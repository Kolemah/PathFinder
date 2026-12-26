import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  return NextResponse.json({ destinations: await prisma.payoutDestination.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(req: Request) {
  const { userId, name, type, details, currency, isDefault } = await req.json();
  if (!userId || !name || !type || !details) return NextResponse.json({ error: "Name, type, and details are required" }, { status: 400 });
  if (isDefault) await prisma.payoutDestination.updateMany({ where: { userId }, data: { isDefault: false } });
  const destination = await prisma.payoutDestination.create({ data: { userId, name, type, details, currency: currency || "USD", isDefault: Boolean(isDefault) } });
  return NextResponse.json({ destination }, { status: 201 });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  const userId = url.searchParams.get("userId");
  if (!id || !userId) return NextResponse.json({ error: "id and userId are required" }, { status: 400 });
  await prisma.payoutDestination.deleteMany({ where: { id, userId } });
  return NextResponse.json({ ok: true });
}
