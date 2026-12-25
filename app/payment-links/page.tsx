"use client";

import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";

export default function PaymentLinksPage() {
  const { invoices, addNotification } = useAppContext();
  const [copied, setCopied] = useState<string | number | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredInvoices = useMemo(() => invoices.filter((invoice) => {
    const text = `${invoice.name} ${invoice.gmail} ${invoice.description}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (status === "All" || (status === "Active" ? invoice.status !== "Cancelled" : invoice.status === status));
  }), [invoices, search, status]);

  async function copyLink(id: string | number) {
    const invoice = invoices.find((item) => item.id === id);
    const link = invoice?.checkoutProvider === "Whop" && invoice.paymentReference
      ? invoice.paymentReference
      : `${window.location.origin}/pay/${id}`;
    await navigator.clipboard.writeText(link);
    setCopied(id);
    addNotification("Payment link copied", "success", { href: `/pay/${id}`, notificationType: "invoice" });
    setTimeout(() => setCopied(null), 1800);
  }

  return <div className="page"><PageHeader title="Payment Links" /><Card><div className="invoice-history-header"><div><h2 className="panel-title">Payment links</h2><p className="empty-copy">Create a PathPayX invoice and share its secure Whop checkout link.</p></div><Button onClick={() => window.location.assign("/invoices")}>Create link</Button></div><div className="filter-bar customer-filter-bar"><input placeholder="Search payment links..." value={search} onChange={(event) => setSearch(event.target.value)} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Active</option><option>Paid</option><option>Pending</option></select></div>{invoices.length === 0 ? <p className="empty-copy">Create an invoice to generate your first link.</p> : filteredInvoices.length === 0 ? <p className="empty-copy">No payment links match your filters.</p> : <div className="wallet-activity-list">{filteredInvoices.map((invoice) => <div className="wallet-activity-row" key={String(invoice.id)}><div><strong>{invoice.description}</strong><span>{invoice.name} · {formatCurrency(Number(invoice.amount), invoice.currency)} · {invoice.status}</span></div><Button onClick={() => copyLink(invoice.id)}>{copied === invoice.id ? "Copied" : "Copy link"}</Button></div>)}</div>}</Card></div>;
}
