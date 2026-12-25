import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    if (!code) return NextResponse.json({ ok: false }, { status: 400 });
    const referral = await prisma.partnerReferral.findUnique({ where: { code, active: true } });
    if (!referral) return NextResponse.json({ ok: false }, { status: 404 });
    await prisma.partnerReferral.update({ where: { id: referral.id }, data: { clicks: { increment: 1 } } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
