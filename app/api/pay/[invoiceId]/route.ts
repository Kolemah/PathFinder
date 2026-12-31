import { prisma } from "@/lib/prisma";
import { createWhopCheckout } from "@/lib/whop";
import { getAppUrl } from "@/lib/email";
import { isInvoicePayable } from "@/lib/invoice-payment";

function invoiceResponse(invoice: {
  id: string;
  description: string;
  amount: number;
  currency: string;
  status: string;
  dueDate: Date;
  paidAt: Date | null;
  paymentAvailableAt: Date | null;
  paymentMethod: string | null;
  paymentReference: string | null;
  paymentStatus: string;
  checkoutProvider: string | null;
  whopCheckoutId: string | null;
  whopCheckoutUrl: string | null;
  platformFeeRate: number;
  platformFeeUsd: number;
  netAmountUsd: number;
  netAmountNgn: number;
  exchangeRate: number;
  fundsReleasedAt: Date | null;
  customer: {
    name: string;
    email: string;
    country: string;
    state: string;
    address: string;
    zipcode: string;
  };
  user: {
    name: string;
    email: string;
    accountSettings?: {
      brandColor?: string;
      accentColor?: string;
      checkoutSuccessMessage?: string;
      supportEmail?: string;
      supportUrl?: string;
      returnUrl?: string;
      logoUrl?: string;
      checkoutFeePreference?: string;
      adaptivePricing?: boolean;
      enabledPaymentMethods?: string;
    } | null;
  };
}) {
  return {
    id: invoice.id,
    description: invoice.description,
    amount: invoice.amount,
    currency: invoice.currency,
    status: invoice.status,
    dueDate: invoice.dueDate,
    paidAt: invoice.paidAt,
    paymentAvailableAt: invoice.paymentAvailableAt,
    paymentMethod: invoice.paymentMethod,
    paymentReference: invoice.paymentReference,
    paymentStatus: invoice.paymentStatus,
    checkoutProvider: invoice.checkoutProvider,
    whopCheckoutId: invoice.whopCheckoutId,
    whopCheckoutUrl: invoice.whopCheckoutUrl,
    platformFeeRate: invoice.platformFeeRate,
    platformFeeUsd: invoice.platformFeeUsd,
    netAmountUsd: invoice.netAmountUsd,
    netAmountNgn: invoice.netAmountNgn,
    exchangeRate: invoice.exchangeRate,
    fundsReleasedAt: invoice.fundsReleasedAt,
    customer: invoice.customer,
    business: invoice.user,
    branding: invoice.user.accountSettings || null,
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  const { invoiceId } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    include: {
      customer: true,
      user: {
        select: {
          name: true,
          email: true,
          accountSettings: {
            select: {
              brandColor: true,
              accentColor: true,
              checkoutSuccessMessage: true,
              supportEmail: true,
              supportUrl: true,
              returnUrl: true,
              logoUrl: true,
            },
          },
        },
      },
    },
  });

  if (!invoice) {
    return Response.json(
      { error: "Invoice not found" },
      { status: 404 }
    );
  }

  return Response.json({
    invoice: invoiceResponse(invoice),
  });
}

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ invoiceId: string }> }
) {
  const { invoiceId } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: {
      id: invoiceId,
    },
    include: {
      customer: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          whopAccountId: true,
        },
      },
    },
  });

  if (!invoice) {
    return Response.json(
      { error: "Invoice not found" },
      { status: 404 }
    );
  }

  const paymentAccess = isInvoicePayable(invoice);

  if (!paymentAccess.payable) {
    return Response.json(
      {
        error: paymentAccess.error,
        invoice: invoiceResponse(invoice),
      },
      { status: paymentAccess.status }
    );
  }

  try {
    if (!invoice.user.whopAccountId) {
      return Response.json(
        { error: "This account is not connected to Whop yet." },
        { status: 409 }
      );
    }

    if (invoice.whopCheckoutUrl) {
      return Response.json({
        message: "Whop checkout already exists",
        checkoutUrl: invoice.whopCheckoutUrl,
      });
    }

    const platformFeeAmount = Number(
      (invoice.amount * invoice.platformFeeRate).toFixed(2)
    );
    const checkout = await createWhopCheckout({
      accountId: invoice.user.whopAccountId,
      amount: invoice.amount,
      currency: invoice.currency,
      description: invoice.description,
      invoiceId: invoice.id,
      redirectUrl: `${getAppUrl()}/pay/${invoice.id}?payment=success`,
      applicationFeeAmount:
        platformFeeAmount > 0 && platformFeeAmount < invoice.amount
          ? platformFeeAmount
          : undefined,
    });

    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        checkoutProvider: "Whop",
        whopCheckoutId: checkout.id,
        whopCheckoutUrl: checkout.purchase_url,
        paymentStatus: "Pending",
      },
    });

    return Response.json({
      message: "Whop checkout created",
      checkoutUrl: checkout.purchase_url,
    });
  } catch (error) {
    console.log("CREATE WHOP CHECKOUT ERROR:", error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to start payment. Please try again.",
      },
      { status: 500 }
    );
  }
}
