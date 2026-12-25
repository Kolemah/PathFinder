"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { getInvoiceStatus } from "@/lib/invoice-status";

export default function ResolutionCenterPage() {
  const { invoices } = useAppContext();
  const paid = invoices.filter((invoice) => invoice.status === "Paid");
  const attention = invoices.filter((invoice) => getInvoiceStatus(invoice.status, invoice.dueDate) === "Overdue");
  return <div className="page"><PageHeader title="Resolution Center" />{attention.length > 0 && <Card><div className="dashboard-cta-card"><div><span className="metric-label">Action needed</span><h2>{attention.length} overdue invoice{attention.length === 1 ? "" : "s"}</h2><p className="empty-copy">Review these invoices and send a fresh Whop payment link or renew them.</p></div><Link className="customer-view-link" href="/invoices">Review invoices</Link></div></Card>}<Card><h2 className="panel-title">Disputes, refunds, and payment cases</h2><p className="empty-copy">Whop manages disputes, refunds, and chargebacks for payments made through your connected account. PathPayX keeps the related invoice history here.</p>{paid.length === 0 ? <p className="empty-copy">No paid payment cases are attached to your invoices yet.</p> : <div className="wallet-activity-list">{paid.slice(0, 8).map((invoice) => <div className="wallet-activity-row" key={String(invoice.id)}><div><strong>{invoice.name}</strong><span>{invoice.description} · {invoice.paymentStatus || "Paid"}</span></div><Link className="customer-view-link" href={`/pay/${invoice.id}`}>View invoice</Link></div>)}</div>}</Card></div>;
}
