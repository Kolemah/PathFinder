import { getInvoiceStatus } from "@/lib/invoice-status";

type PayableInvoice = {
  status: string;
  dueDate: Date;
};

export function isInvoicePayable(invoice: PayableInvoice) {
  if (invoice.status === "Paid") {
    return {
      payable: false,
      error: "Invoice is already paid",
      status: 400,
    };
  }

  if (getInvoiceStatus(invoice.status, invoice.dueDate) === "Overdue") {
    return {
      payable: false,
      error: "Invoice expired",
      status: 410,
    };
  }

  return { payable: true };
}
