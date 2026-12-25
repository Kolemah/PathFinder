"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";

export default function ResolutionCenterPage() {
  const { invoices } = useAppContext();
  const paid = invoices.filter((invoice) => invoice.status === "Paid");
  return <div className="page"><PageHeader title="Resolution Center" /><Card><h2 className="panel-title">Payment protection</h2><p className="empty-copy">Whop handles disputes, refunds, and chargebacks for payments made through your connected account. PathPayX will show related invoice records here.</p>{paid.length === 0 ? <p className="empty-copy">No payment cases are attached to your invoices.</p> : <div className="wallet-activity-list">{paid.slice(0, 8).map((invoice) => <div className="wallet-activity-row" key={String(invoice.id)}><div><strong>{invoice.name}</strong><span>{invoice.description}</span></div><Link className="customer-view-link" href={`/pay/${invoice.id}`}>View invoice</Link></div>)}</div>}</Card></div>;
}
