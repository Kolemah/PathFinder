import { prisma } from "@/lib/prisma";
import {
  createWhopVerification,
  listWhopVerifications,
} from "@/lib/whop";
import {
  getSessionUserIdFromCookies,
  unauthorizedResponse,
} from "@/lib/session";

async function currentUser() {
  const userId = await getSessionUserIdFromCookies();
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      whopAccountId: true,
      whopVerificationId: true,
      whopVerificationStatus: true,
    },
  });
}

export async function GET() {
  const user = await currentUser();
  if (!user) return unauthorizedResponse();
  if (!user.whopAccountId) {
    return Response.json({ error: "Whop account is not connected" }, { status: 409 });
  }

  try {
    const result = await listWhopVerifications(user.whopAccountId);
    const verification = result.data?.[0];
    const status = typeof verification?.status === "string"
      ? verification.status.toUpperCase()
      : user.whopVerificationStatus;

    if (verification) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          whopVerificationId:
            typeof verification.id === "string" ? verification.id : user.whopVerificationId,
          whopVerificationStatus: status,
        },
      });
    }

    return Response.json({
      verification: verification || {
        id: user.whopVerificationId,
        status: user.whopVerificationStatus,
      },
    });
  } catch (error) {
    console.error("GET WHOP VERIFICATION ERROR:", error);
    return Response.json({ error: "Failed to load Whop verification" }, { status: 502 });
  }
}

export async function POST() {
  const user = await currentUser();
  if (!user) return unauthorizedResponse();
  if (!user.whopAccountId) {
    return Response.json({ error: "Whop account is not connected" }, { status: 409 });
  }

  try {
    const verification = await createWhopVerification({
      accountId: user.whopAccountId,
      kind: "individual",
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        whopVerificationId: verification.id,
        whopVerificationStatus: verification.status?.toUpperCase() || "PENDING",
      },
    });

    return Response.json({ verification });
  } catch (error) {
    console.error("CREATE WHOP VERIFICATION ERROR:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to start Whop verification" },
      { status: 502 }
    );
  }
}
