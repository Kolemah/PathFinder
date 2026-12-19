import { unwrapWebhook } from "@whop/sdk/helpers";
import { prisma } from "@/lib/prisma";
import { getCurrencyToNgnRate } from "@/lib/exchange-rate";
import {
  PAYMENT_STATUS_PENDING_CLEARANCE,
  calculateWalletAmounts,
  paymentAvailableAt,
} from "@/lib/wallet";

type WhopPaymentEvent = {
  type?: string;
  data?: {
    id?: string;
    payment_id?: string;
    checkout_configuration_id?: string;
    metadata?: Record<string, string | undefined>;
    [key: string]: unknown;
  };
};

export async function POST(request: Request) {
  const secret = process.env.WHOP_WEBHOOK_SECRET;

  if (!secret) {
    console.error("WHOP_WEBHOOK_SECRET is not configured.");
    return Response.json({ error: "Webhook is not configured" }, { status: 500 });
  }

  try {
    const event = unwrapWebhook(await request.text(), {
      headers: Object.fromEntries(request.headers),
      key: secret,
    }) as WhopPaymentEvent;

    if (event.type !== "payment.succeeded") {
      return Response.json({ received: true });
    }

    const data = event.data || {};
    const invoiceId = data.metadata?.invoice_id;
    const paymentId = data.id || data.payment_id;

    const invoice = invoiceId
      ? await prisma.invoice.findUnique({ where: { id: invoiceId } })
      : await prisma.invoice.findFirst({
          where: { whopCheckoutId: data.checkout_configuration_id },
        });

    if (!invoice) {
      console.error("WHOP WEBHOOK INVOICE NOT FOUND", {
        invoiceId,
        checkoutConfigurationId: data.checkout_configuration_id,
      });
      return Response.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (invoice.status === "Paid" || invoice.whopPaymentId === paymentId) {
      return Response.json({ received: true, duplicate: true });
    }

    const paidAt = new Date();
    const { rate } = await getCurrencyToNgnRate(invoice.currency);

    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: "Paid",
        paidAt,
        paymentAvailableAt: paymentAvailableAt(paidAt),
        paymentMethod: "Whop",
        paymentReference: paymentId || `WHOP-${invoice.id}`,
        paymentStatus: PAYMENT_STATUS_PENDING_CLEARANCE,
        checkoutProvider: "Whop",
        whopPaymentId: paymentId,
        ...calculateWalletAmounts(invoice.amount, rate),
      },
    });

    return Response.json({ received: true });
  } catch (error) {
    console.error("WHOP WEBHOOK ERROR:", error);
    return Response.json({ error: "Invalid webhook" }, { status: 400 });
  }
}
