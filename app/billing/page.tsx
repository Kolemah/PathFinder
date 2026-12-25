"use client";

import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";

export default function BillingPage() {
  const { invoices } = useAppContext();
  const fees = invoices.reduce((sum, invoice) => sum + Number(invoice.platformFeeUsd || 0), 0);
  return <div className="page"><PageHeader title="Billing" /><div className="wallet-summary-cards"><div className="wallet-stat-card wallet-stat-available"><span>Platform fees</span><strong>{formatCurrency(fees, "USD")}</strong><p>PathPayX fees recorded on paid invoices</p></div><div className="wallet-stat-card wallet-stat-pending"><span>Invoices</span><strong>{invoices.length}</strong><p>Total billing records</p></div></div><Card><h2 className="panel-title">Billing records</h2><p className="empty-copy">Your invoice, fee, and payout records are available in Invoices, Payments, and Wallet.</p></Card></div>;
}
