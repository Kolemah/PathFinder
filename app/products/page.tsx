"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";

export default function ProductsPage() {
  const { invoices } = useAppContext();
  const products = Array.from(new Map(invoices.map((invoice) => [invoice.description, invoice])).values());
  return <div className="page"><PageHeader title="Products" /><Card><h2 className="panel-title">Invoice products</h2><p className="empty-copy">Product definitions are represented by the services and descriptions on your invoices.</p>{products.length === 0 ? <p className="empty-copy">Create an invoice to add your first product offering.</p> : <div className="wallet-activity-list">{products.map((product) => <div className="wallet-activity-row" key={String(product.id)}><div><strong>{product.description}</strong><span>Used on your PathPayX invoices</span></div><Link className="customer-view-link" href="/invoices">Create invoice</Link></div>)}</div>}</Card></div>;
}
