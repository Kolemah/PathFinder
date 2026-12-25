"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useMemo, useState } from "react";
import { useAppContext } from "../context/AppContext";

export default function ProductsPage() {
  const { invoices } = useAppContext();
  const [search, setSearch] = useState("");
  const products = Array.from(new Map(invoices.map((invoice) => [invoice.description, invoice])).values());
  const filteredProducts = useMemo(() => products.filter((product) => product.description.toLowerCase().includes(search.toLowerCase())), [products, search]);
  return <div className="page"><PageHeader title="Products" /><Card><div className="invoice-history-header"><div><h2 className="panel-title">Products</h2><p className="empty-copy">Each invoice service is available as a reusable product entry.</p></div><Link className="customer-view-link" href="/invoices">Create product</Link></div><div className="filter-bar customer-filter-bar"><input placeholder="Search products..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>{products.length === 0 ? <p className="empty-copy">Create an invoice to add your first product offering.</p> : filteredProducts.length === 0 ? <p className="empty-copy">No products match your search.</p> : <div className="wallet-activity-list">{filteredProducts.map((product) => <div className="wallet-activity-row" key={String(product.id)}><div><strong>{product.description}</strong><span>{product.currency} {Number(product.amount).toFixed(2)} · {invoices.filter((invoice) => invoice.description === product.description).length} invoice(s)</span></div><Link className="customer-view-link" href="/invoices">Use product</Link></div>)}</div>}</Card></div>;
}
