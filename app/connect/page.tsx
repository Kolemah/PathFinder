"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";

export default function ConnectPage() {
  const { currentUser } = useAppContext();
  return <div className="page"><PageHeader title="Connect" /><Card><h2 className="panel-title">Connected Whop account</h2><p className="empty-copy">Each PathPayX user is connected to a private Whop child account for payments, verification, disputes, and payouts.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>{currentUser?.name || "Your account"}</strong><span>{currentUser?.email}</span></div><strong>{currentUser ? "Connected" : "Loading"}</strong></div></div><Link className="customer-view-link" href="/kyc">Manage verification</Link></Card></div>;
}
