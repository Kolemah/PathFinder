"use client";

import Link from "next/link";
import { useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";
import { getInvoiceStatus } from "@/lib/invoice-status";

export default function PaymentsPage() {
  const { invoices } = useAppContext();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [period, setPeriod] = useState("All time");
  const [now] = useState(() => Date.now());

  const payments = invoices.filter((invoice) => {
    const text = `${invoice.name} ${invoice.gmail} ${invoice.description} ${invoice.paymentReference || ""}`.toLowerCase();
    const status = getInvoiceStatus(invoice.status, invoice.dueDate);
    const method = invoice.paymentMethod || "Whop checkout";
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All" || (statusFilter === "Succeeded" ? status === "Paid" : statusFilter === status);
    const matchesMethod = methodFilter === "All" || method === methodFilter;
    const dateLimit = period === "All time" ? 0 : now - (period === "Last 7 days" ? 7 : 30) * 86400000;
    const matchesPeriod = !dateLimit || !invoice.createdAt || new Date(invoice.createdAt).getTime() >= dateLimit;
    return matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
  });
  const paid = invoices.filter((invoice) => invoice.status === "Paid");
  const pending = invoices.filter((invoice) => invoice.status !== "Paid");
  const totalVolume = paid.reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const totalFees = paid.reduce((sum, invoice) => sum + Number(invoice.platformFeeUsd || 0), 0);
  const methods = Array.from(new Set(invoices.map((invoice) => invoice.paymentMethod || "Whop checkout")));

  function exportCsv() {
    const rows = [["Amount", "Status", "Payment method", "Customer", "Date", "Settlement amount", "Fee"], ...payments.map((invoice) => [String(invoice.amount), getInvoiceStatus(invoice.status, invoice.dueDate), invoice.paymentMethod || "Whop checkout", invoice.gmail, invoice.createdAt || "", String(invoice.netAmountUsd || invoice.amount), String(invoice.platformFeeUsd || 0)])];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = "pathpayx-payments.csv"; link.click(); URL.revokeObjectURL(url);
  }

  const formatDate = (value?: string) => value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";

  return <div className="page payments-page"><PageHeader title="Payments" />
    <div className="payment-metric-grid"><div className="payment-metric"><span>Gross volume</span><strong>{formatCurrency(totalVolume, "USD")}</strong><small>{paid.length} succeeded payment{paid.length === 1 ? "" : "s"}</small></div><div className="payment-metric"><span>Succeeded</span><strong>{paid.length}</strong><small>Confirmed Whop payments</small></div><div className="payment-metric"><span>Pending</span><strong>{pending.length}</strong><small>Open or awaiting payment</small></div><div className="payment-metric"><span>Fees</span><strong>{formatCurrency(totalFees, "USD")}</strong><small>PathPayX platform fees</small></div></div>
    <Card><div className="payments-header"><div><h2 className="panel-title">All payments</h2><p className="empty-copy">Every PathPayX checkout payment and its settlement details.</p></div><button className="customer-view-link" type="button" onClick={exportCsv}>Export CSV</button></div><div className="payments-filters"><input aria-label="Search payments" placeholder="Search payments" value={search} onChange={(event) => setSearch(event.target.value)} /><select aria-label="Payment period" value={period} onChange={(event) => setPeriod(event.target.value)}><option>All time</option><option>Last 7 days</option><option>Last 30 days</option></select><select aria-label="Payment status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option><option>Succeeded</option><option>Pending</option><option>Overdue</option></select><select aria-label="Payment method" value={methodFilter} onChange={(event) => setMethodFilter(event.target.value)}><option>All</option>{methods.map((method) => <option key={method}>{method}</option>)}</select></div>{payments.length === 0 ? <p className="empty-copy">No payments match your filters.</p> : <div className="payments-table-wrap"><table className="payments-table"><thead><tr><th>Amount</th><th>Status</th><th>Payment method</th><th>Customer</th><th>Date</th><th>Settlement</th><th>Fee</th></tr></thead><tbody>{payments.map((invoice) => { const status = getInvoiceStatus(invoice.status, invoice.dueDate); return <tr key={String(invoice.id)}><td><Link href={`/invoices`} className="payment-amount-link">{formatCurrency(Number(invoice.amount), invoice.currency)}</Link><small>{invoice.description}</small></td><td><span className={`payment-status payment-status-${status.toLowerCase()}`}>{status === "Paid" ? "Succeeded" : status}</span></td><td>{invoice.paymentMethod || "Whop checkout"}<small>{invoice.currency}</small></td><td>{invoice.gmail}<small>{invoice.name}</small></td><td>{formatDate(invoice.paidAt || invoice.createdAt)}</td><td>{formatCurrency(Number(invoice.netAmountUsd || invoice.amount), "USD")}</td><td>{formatCurrency(Number(invoice.platformFeeUsd || 0), "USD")}</td></tr>; })}</tbody></table></div>}<div className="payments-footer">Showing {payments.length} of {invoices.length} payments</div></Card>
  </div>;
}
