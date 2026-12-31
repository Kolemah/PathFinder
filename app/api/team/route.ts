import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getSessionUserIdFromCookies, unauthorizedResponse, forbiddenResponse } from "@/lib/session";

export async function GET(req: Request) {
  const ownerId = await getSessionUserIdFromCookies();
  if (!ownerId) return unauthorizedResponse();
  return NextResponse.json({ invitations: await prisma.teamInvitation.findMany({ where: { ownerId }, orderBy: { createdAt: "desc" } }) });
}

export async function POST(req: Request) {
  const sessionUserId = await getSessionUserIdFromCookies();
  if (!sessionUserId) return unauthorizedResponse();
  const { ownerId, email, role } = await req.json();
  if (ownerId && ownerId !== sessionUserId) return forbiddenResponse();
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });
  const invitation = await prisma.teamInvitation.create({ data: { ownerId: sessionUserId, email: String(email).toLowerCase(), role: role || "Viewer" } });
  return NextResponse.json({ invitation }, { status: 201 });
}
