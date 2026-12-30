"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";
import { getInvoiceStatus } from "@/lib/invoice-status";
import { formatCurrency } from "@/lib/wallet";

type Customer = { id: string; name: string; email: string; country: string; state: string; address: string; zipcode: string; createdAt: string; invoices: { id: string; description: string; amount: number; currency: string; status: string; dueDate: string }[] };

export default function CustomersPage() {
  const { currentUser, showToast } = useAppContext();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showGuests, setShowGuests] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    fetch(`/api/customers?userId=${currentUser.id}`).then(async (res) => {
      const data = await res.json();
      if (!res.ok) showToast(data.error || "Failed to load customers", "error");
      else setCustomers(data.customers);
      setLoading(false);
    }).catch(() => { showToast("Failed to load customers", "error"); setLoading(false); });
  }, [currentUser, showToast]);

  const filtered = customers.filter((customer) => {
    const matchesSearch = `${customer.name} ${customer.email} ${customer.country} ${customer.state} ${customer.address}`.toLowerCase().includes(search.toLowerCase());
    const isGuest = customer.invoices.length === 0;
    return matchesSearch && (showGuests || !isGuest);
  });
  const allInvoices = customers.flatMap((customer) => customer.invoices);
  const paidInvoices = allInvoices.filter((invoice) => invoice.status === "Paid");
  const pendingInvoices = allInvoices.filter((invoice) => getInvoiceStatus(invoice.status, invoice.dueDate) !== "Paid");
  const revenue = paidInvoices.reduce((sum, invoice) => sum + Number(invoice.amount), 0);

  function exportCsv() {
    const rows = [["Name", "Customer ID", "Email", "Invoices", "Paid invoices", "Revenue"], ...filtered.map((customer) => {
      const paid = customer.invoices.filter((invoice) => invoice.status === "Paid");
      return [customer.name, customer.id, customer.email, String(customer.invoices.length), String(paid.length), String(paid.reduce((sum, invoice) => sum + Number(invoice.amount), 0))];
    })];
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a"); link.href = url; link.download = "pathpayx-customers.csv"; link.click(); URL.revokeObjectURL(url);
  }
  const date = (value: string) => value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "—";

  return <div className="page customers-page">
    <PageHeader title="Customers" />
    <div className="customer-metric-grid">
      <div className="customer-metric"><span>Total customers</span><strong>{customers.length}</strong><small>Customers with PathPayX records</small></div>
      <div className="customer-metric"><span>Paid invoices</span><strong>{paidInvoices.length}</strong><small>Successful customer payments</small></div>
      <div className="customer-metric"><span>Needs attention</span><strong>{pendingInvoices.length}</strong><small>Pending or overdue invoices</small></div>
      <div className="customer-metric"><span>Customer revenue</span><strong>{formatCurrency(revenue, "USD")}</strong><small>Paid invoice volume</small></div>
    </div>
    <Card>
      <div className="customers-header"><div><h2 className="panel-title">Customers</h2><p className="empty-copy">Manage customer records, payment history, and invoice activity.</p></div><button className="customer-view-link" type="button" onClick={exportCsv}>Export CSV</button></div>
      <div className="customers-controls"><label className="customer-guest-toggle"><input type="checkbox" checked={showGuests} onChange={(event) => setShowGuests(event.target.checked)} /> Show guest customers</label><div className="customers-filters"><input aria-label="Search customers" placeholder="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>
      {loading ? <p className="empty-copy">Loading customers...</p> : customers.length === 0 ? <p className="empty-copy">No customers yet. Create an invoice to add your first customer.</p> : filtered.length === 0 ? <p className="empty-copy">No customers match your search.</p> : <div className="customers-table-wrap"><table className="customers-table"><thead><tr><th>Name</th><th>Customer ID</th><th>Email</th><th>Created at</th><th>Invoices</th><th>Status</th><th></th></tr></thead><tbody>{filtered.map((customer) => {
        const paid = customer.invoices.filter((invoice) => invoice.status === "Paid");
        const isGuest = customer.invoices.length === 0;
        const expanded = expandedId === customer.id;
        return <Fragment key={customer.id}><tr><td><button className="customer-expand-button" type="button" onClick={() => setExpandedId(expanded ? null : customer.id)}>{expanded ? "⌄" : "›"}</button><Link href={`/customers/${customer.id}`} className="customer-name-link">{customer.name}</Link></td><td>#{customer.id.slice(-8).toUpperCase()}</td><td>{customer.email}</td><td>{date(customer.createdAt)}</td><td>{customer.invoices.length}</td><td><span className={`customer-status ${isGuest ? "customer-status-guest" : "customer-status-active"}`}>{isGuest ? "Guest" : "Active"}</span></td><td><Link href={`/customers/${customer.id}`} className="customer-view-link">View</Link></td></tr>{expanded && <tr className="customer-expanded-row"><td colSpan={7}><div><strong>{customer.country}, {customer.state}</strong><span>{customer.address} {customer.zipcode}</span><span>{paid.length} paid invoice{paid.length === 1 ? "" : "s"} · {formatCurrency(paid.reduce((sum, invoice) => sum + Number(invoice.amount), 0), paid[0]?.currency || "USD")}</span></div></td></tr>}</Fragment>;
      })}</tbody></table></div>}
      <div className="customers-footer">Showing {filtered.length} of {customers.length} customers</div>
    </Card>
  </div>;
}
