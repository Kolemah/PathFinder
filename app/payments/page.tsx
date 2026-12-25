"use client";

import { useMemo, useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { formatCurrency } from "@/lib/wallet";

export default function PaymentsPage() {
  const { invoices } = useAppContext();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const payments = useMemo(
    () =>
      invoices.filter((invoice) => {
        const haystack = `${invoice.name} ${invoice.gmail} ${invoice.description} ${invoice.paymentReference || ""}`.toLowerCase();
        const matchesSearch = haystack.includes(search.toLowerCase());
        const matchesFilter = filter === "All"
          ? true
          : filter === "Succeeded"
            ? invoice.status === "Paid"
            : filter === "Pending"
              ? invoice.status !== "Paid"
              : invoice.paymentStatus === filter;
        return matchesSearch && matchesFilter;
      }),
    [invoices, filter, search]
  );
  const succeeded = invoices.filter((invoice) => invoice.status === "Paid").length;
  const pending = invoices.filter((invoice) => invoice.status !== "Paid").length;

  function exportCsv() {
    const rows = [
      ["Customer", "Email", "Description", "Amount", "Currency", "Status", "Created"],
      ...payments.map((invoice) => [invoice.name, invoice.gmail, invoice.description, String(invoice.amount), invoice.currency, invoice.status, invoice.createdAt || ""]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pathpayx-payments.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <PageHeader title="Payments" />
      <div className="wallet-summary-cards">
        <div className="wallet-stat-card wallet-stat-available"><span>Succeeded</span><strong>{succeeded}</strong><p>Confirmed Whop payments</p></div>
        <div className="wallet-stat-card wallet-stat-pending"><span>Pending</span><strong>{pending}</strong><p>Invoices awaiting payment</p></div>
        <div className="wallet-stat-card wallet-stat-payouts"><span>Total received</span><strong>{formatCurrency(invoices.filter((i) => i.status === "Paid").reduce((sum, i) => sum + Number(i.amount), 0), "USD")}</strong><p>Paid invoice volume</p></div>
      </div>
      <Card>
        <div className="invoice-history-header">
          <h2 className="panel-title">Payment activity</h2>
          <button className="customer-view-link" type="button" onClick={exportCsv}>Export CSV</button>
        </div>
        <div className="filter-bar customer-filter-bar">
          <input placeholder="Search payments..." value={search} onChange={(event) => setSearch(event.target.value)} />
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option>All</option><option>Succeeded</option><option>Pending</option><option>Completed</option><option>Pending Clearance</option>
          </select>
        </div>
        {payments.length === 0 ? <p className="empty-copy">Payments will appear here after a client completes a Whop checkout.</p> : (
          <div className="wallet-activity-list">
            {payments.map((invoice) => <div className="wallet-activity-row" key={String(invoice.id)}><div><strong>{invoice.name}</strong><span>{invoice.description} · {invoice.paymentMethod || "Whop"}</span></div><strong>{formatCurrency(Number(invoice.amount), invoice.currency)}</strong></div>)}
          </div>
        )}
      </Card>
    </div>
  );
}
