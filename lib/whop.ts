const SANDBOX_API_BASE_URL = "https://sandbox-api.whop.com/api/v1";
const PRODUCTION_API_BASE_URL = "https://api.whop.com/api/v1";

function getWhopApiKey() {
  const apiKey = process.env.WHOP_API_KEY;

  if (!apiKey) {
    throw new Error("WHOP_API_KEY is not configured.");
  }

  return apiKey;
}

function getWhopBaseUrl() {
  return process.env.WHOP_ENVIRONMENT === "production"
    ? PRODUCTION_API_BASE_URL
    : SANDBOX_API_BASE_URL;
}

export async function createWhopSubaccount(input: {
  email: string;
  title: string;
  externalId: string;
}) {
  const response = await fetch(`${getWhopBaseUrl()}/accounts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getWhopApiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      title: input.title,
      external_id: input.externalId,
    }),
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "Whop could not create the subaccount.";

    throw new Error(`${message} (HTTP ${response.status})`);
  }

  return data as { id?: string; [key: string]: unknown };
}

export async function ensureWhopSubaccount(input: {
  userId: string;
  email: string;
  name: string;
}) {
  const { prisma } = await import("@/lib/prisma");
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { whopAccountId: true },
  });

  if (user?.whopAccountId) {
    return user.whopAccountId;
  }

  await prisma.user.update({
    where: { id: input.userId },
    data: { whopOnboardingStatus: "CREATING" },
  });

  try {
    const account = await createWhopSubaccount({
      email: input.email,
      title: input.name,
      externalId: input.userId,
    });

    if (!account.id) {
      throw new Error("Whop returned no account ID.");
    }

    await prisma.user.update({
      where: { id: input.userId },
      data: {
        whopAccountId: account.id,
        whopOnboardingStatus: "CREATED",
      },
    });

    return account.id;
  } catch (error) {
    await prisma.user.update({
      where: { id: input.userId },
      data: { whopOnboardingStatus: "FAILED" },
    });
    throw error;
  }
}
