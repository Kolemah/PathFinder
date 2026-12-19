import { prisma } from "@/lib/prisma";
import { createWhopSubaccount } from "@/lib/whop";
import {
  getSessionUserIdFromCookies,
  unauthorizedResponse,
} from "@/lib/session";
import { NextResponse } from "next/server";

export async function POST() {
  const userId = await getSessionUserIdFromCookies();
  if (!userId) return unauthorizedResponse();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, whopAccountId: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (user.whopAccountId) {
    return NextResponse.json({
      message: "This PayPathX user already has a Whop subaccount.",
      whopAccountId: user.whopAccountId,
      alreadyExists: true,
    });
  }

  try {
    const account = await createWhopSubaccount({
      email: user.email,
      title: user.name,
      externalId: user.id,
    });

    if (!account.id) {
      return NextResponse.json(
        { error: "Whop returned no account ID." },
        { status: 502 }
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { whopAccountId: account.id, whopOnboardingStatus: "CREATED" },
    });

    return NextResponse.json({
      message: "Whop Sandbox subaccount created.",
      whopAccountId: account.id,
      onboardingStatus: "CREATED",
    }, { status: 201 });
  } catch (error) {
    console.error("WHOP SUBACCOUNT CREATE ERROR:", error);

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Whop request failed." },
      { status: 502 }
    );
  }
}
