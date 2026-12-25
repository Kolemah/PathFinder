"use client";

import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";
import Link from "next/link";

export default function BillingPage() {
  const { invoices } = useAppContext();
  const fees = invoices.reduce((sum, invoice) => sum + Number(invoice.platformFeeUsd || 0), 0);
  const paid = invoices.filter((invoice) => invoice.status === "Paid").length;
  const pending = invoices.filter((invoice) => invoice.status !== "Paid").length;
  return <div className="page"><PageHeader title="Billing" /><div className="wallet-summary-cards"><div className="wallet-stat-card wallet-stat-available"><span>Platform fees</span><strong>{formatCurrency(fees, "USD")}</strong><p>PathPayX fees recorded on paid invoices</p></div><div className="wallet-stat-card wallet-stat-pending"><span>Paid invoices</span><strong>{paid}</strong><p>{pending} invoices still awaiting payment</p></div><div className="wallet-stat-card wallet-stat-payouts"><span>Estimated revenue</span><strong>{formatCurrency(invoices.filter((i) => i.status === "Paid").reduce((sum, i) => sum + Number(i.amount), 0), "USD")}</strong><p>Gross Whop checkout volume</p></div></div><Card><div className="invoice-history-header"><div><h2 className="panel-title">Billing records</h2><p className="empty-copy">Track invoice billing, fees, payment status, and payout records.</p></div><Link className="customer-view-link" href="/invoices">View invoices</Link></div><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Subscriptions</strong><span>Recurring billing will appear here when enabled.</span></div><strong>0 active</strong></div><div className="wallet-activity-row"><div><strong>Invoices</strong><span>Customer invoices and Whop checkout records.</span></div><Link className="customer-view-link" href="/payments">View payments</Link></div><div className="wallet-activity-row"><div><strong>Payouts</strong><span>Cleared balance and payout requests.</span></div><Link className="customer-view-link" href="/wallet">View balance</Link></div></div></Card></div>;
}
