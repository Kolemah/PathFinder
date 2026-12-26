import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const ownerId = new URL(req.url).searchParams.get("userId");
  if (!ownerId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  return NextResponse.json({ invitations: await prisma.teamInvitation.findMany({ where: { ownerId }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(req: Request) {
  const { ownerId, email, role } = await req.json();
  if (!ownerId || !email) return NextResponse.json({ error: "Email is required" }, { status: 400 });
  const invitation = await prisma.teamInvitation.create({ data: { ownerId, email: String(email).toLowerCase(), role: role || "Viewer" } });
  return NextResponse.json({ invitation }, { status: 201 });
}
