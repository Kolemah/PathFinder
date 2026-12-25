"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/exhaustive-deps */

import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";

type Referral = { id: string; code: string; label: string; clicks: number; conversions: number; earnings: number; active: boolean; createdAt: string };

export default function PartnersPage() {
  const { currentUser, showToast } = useAppContext();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [label, setLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  async function load() {
    if (!currentUser) return;
    const res = await fetch(`/api/partners?userId=${currentUser.id}`);
    if (res.ok) setReferrals((await res.json()).referrals);
  }
  useEffect(() => { load(); }, [currentUser]);

  async function createReferral() {
    if (!currentUser || loading) return;
    setLoading(true);
    const res = await fetch("/api/partners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: currentUser.id, label: label || "Partner link" }) });
    setLoading(false);
    if (!res.ok) { showToast("Could not create referral link", "error"); return; }
    setLabel(""); await load(); showToast("Referral link created", "success");
  }

  async function copyReferral(code: string) {
    const url = `${window.location.origin}/register?ref=${encodeURIComponent(code)}`;
    await navigator.clipboard.writeText(url); setCopied(code); showToast("Referral link copied", "success");
    setTimeout(() => setCopied(""), 1500);
  }

  const clicks = referrals.reduce((sum, item) => sum + item.clicks, 0);
  const conversions = referrals.reduce((sum, item) => sum + item.conversions, 0);
  return <div className="page"><PageHeader title="Partners" /><div className="wallet-summary-cards"><div className="wallet-stat-card wallet-stat-available"><span>Clicks</span><strong>{clicks}</strong><p>Total referral visits</p></div><div className="wallet-stat-card wallet-stat-pending"><span>Signups</span><strong>{conversions}</strong><p>Accounts attributed to you</p></div><div className="wallet-stat-card wallet-stat-payouts"><span>Conversion rate</span><strong>{clicks ? `${Math.round((conversions / clicks) * 100)}%` : "0%"}</strong><p>Clicks that became signups</p></div></div><Card><h2 className="panel-title">Create referral link</h2><p className="empty-copy">Share a unique link. New PathPayX users who sign up through it are attributed to your partner account.</p><div className="filter-bar customer-filter-bar"><input placeholder="Link name (optional)" value={label} onChange={(event) => setLabel(event.target.value)} /><Button onClick={createReferral} disabled={loading}>{loading ? "Creating..." : "Create link"}</Button></div></Card><Card><h2 className="panel-title">Your referral links</h2>{referrals.length === 0 ? <p className="empty-copy">No referral links yet. Create your first link above.</p> : <div className="wallet-activity-list">{referrals.map((referral) => <div className="wallet-activity-row" key={referral.id}><div><strong>{referral.label}</strong><span>{referral.code} · {referral.clicks} clicks · {referral.conversions} signups</span></div><Button onClick={() => copyReferral(referral.code)}>{copied === referral.code ? "Copied" : "Copy link"}</Button></div>)}</div>}</Card></div>;
}
