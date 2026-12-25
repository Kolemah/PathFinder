"use client";

import { useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";

export default function PaymentLinksPage() {
  const { invoices, addNotification } = useAppContext();
  const [copied, setCopied] = useState<string | number | null>(null);

  async function copyLink(id: string | number) {
    const link = `${window.location.origin}/pay/${id}`;
    await navigator.clipboard.writeText(link);
    setCopied(id);
    addNotification("Payment link copied", "success", { href: `/pay/${id}`, notificationType: "invoice" });
    setTimeout(() => setCopied(null), 1800);
  }

  return <div className="page"><PageHeader title="Payment Links" /><Card><h2 className="panel-title">Invoice payment links</h2><p className="empty-copy">Every PathPayX invoice has a secure Whop-powered payment link.</p>{invoices.length === 0 ? <p className="empty-copy">Create an invoice to generate your first link.</p> : <div className="wallet-activity-list">{invoices.map((invoice) => <div className="wallet-activity-row" key={String(invoice.id)}><div><strong>{invoice.name}</strong><span>{invoice.description} · {formatCurrency(Number(invoice.amount), invoice.currency)}</span></div><Button onClick={() => copyLink(invoice.id)}>{copied === invoice.id ? "Copied" : "Copy link"}</Button></div>)}</div>}</Card></div>;
}
