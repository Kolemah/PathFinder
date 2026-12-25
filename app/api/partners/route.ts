import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function makeCode() {
  return `PPX-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function GET(req: Request) {
  const userId = new URL(req.url).searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
  const referrals = await prisma.partnerReferral.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { referredUsers: true } } },
  });
  return NextResponse.json({ referrals });
}

export async function POST(req: Request) {
  try {
    const { userId, label } = await req.json();
    if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });
    let code = makeCode();
    while (await prisma.partnerReferral.findUnique({ where: { code } })) code = makeCode();
    const referral = await prisma.partnerReferral.create({
      data: { ownerId: userId, code, label: String(label || "Partner link").slice(0, 80) },
    });
    return NextResponse.json({ referral }, { status: 201 });
  } catch (error) {
    console.log("CREATE REFERRAL ERROR:", error);
    return NextResponse.json({ error: "Could not create referral link" }, { status: 500 });
  }
}
