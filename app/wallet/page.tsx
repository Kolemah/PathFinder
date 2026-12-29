"use client";

import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { PAYMENT_STATUS_PENDING_CLEARANCE, USD_TO_NGN_RATE, formatNaira } from "@/lib/wallet";

export default function WalletPage() {
  const { balance, invoices, transactions, currentUser, refreshUserData, addNotification } = useAppContext();
  const [exchangeRate, setExchangeRate] = useState(USD_TO_NGN_RATE);
  const [exchangeRateSource, setExchangeRateSource] = useState("Fallback rate");
  const [exchangeRateUpdatedAt, setExchangeRateUpdatedAt] = useState("");
  const [requestingPayout, setRequestingPayout] = useState(false);
  const [activityTab, setActivityTab] = useState("all");

  useEffect(() => {
    fetch("/api/exchange-rate").then((res) => res.json()).then((data) => {
      if (data.rate) setExchangeRate(Number(data.rate));
      setExchangeRateSource(data.isLive ? data.source : "Fallback rate");
      setExchangeRateUpdatedAt(data.lastUpdated || "");
    }).catch(() => undefined);
  }, []);

  const pending = invoices.filter((invoice) => invoice.status === "Paid" && invoice.paymentStatus === PAYMENT_STATUS_PENDING_CLEARANCE);
  const pendingNgn = pending.reduce((sum, invoice) => sum + Number(invoice.netAmountNgn || 0), 0);
  const collections = invoices.filter((invoice) => invoice.status === "Paid").reduce((sum, invoice) => sum + Number(invoice.netAmountNgn || 0), 0);
  const payouts = transactions.filter((transaction) => transaction.type.toLowerCase().includes("payout"));
  const totalPayouts = payouts.reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const activity = activityTab === "payouts" ? payouts : transactions;
  const restricted = currentUser?.accountStatus === "Restricted";

  async function requestPayout() {
    if (!currentUser || requestingPayout) return;
    if (restricted) { addNotification("Your account is restricted. Payouts are unavailable.", "error", { href: "/wallet", notificationType: "wallet" }); return; }
    if (Number(balance) < 10000) { addNotification("Minimum payout is NGN 10,000", "error", { href: "/wallet", notificationType: "wallet" }); return; }
    setRequestingPayout(true);
    const res = await fetch("/api/payouts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: currentUser.id, amount: Number(balance) }) });
    const data = await res.json();
    setRequestingPayout(false);
    if (!res.ok) { addNotification(data.error || "Payout request failed", "error", { href: "/wallet", notificationType: "wallet" }); return; }
    await refreshUserData();
    addNotification(data.message || "Payout requested", "success", { href: "/wallet", notificationType: "wallet" });
  }

  const rateText = exchangeRateUpdatedAt ? `${exchangeRateSource} · updated ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(exchangeRateUpdatedAt))}` : exchangeRateSource;
  const formatDate = (value?: string) => value ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value)) : "Recent";

  return <div className="page balance-page">
    <PageHeader title="Balance" />
    <section className="balance-overview">
      <div className="balance-overview-heading"><div><span className="balance-eyebrow">PathPayX balance</span><h1>{formatNaira(Number(balance))}</h1><p>Available balance · NGN</p></div><Button onClick={requestPayout} disabled={requestingPayout || restricted}>{restricted ? "Account restricted" : requestingPayout ? "Requesting..." : "Withdraw funds"}</Button></div>
      {restricted && <div className="balance-alert"><strong>Payouts are paused</strong><span>Your account is restricted. Resolve the account review before requesting a withdrawal.</span></div>}
      {!restricted && Number(balance) < 10000 && <div className="balance-alert balance-alert-neutral"><strong>Withdrawal minimum: ₦10,000</strong><span>Your cleared balance becomes withdrawable once it reaches the minimum.</span></div>}
    </section>

    <div className="balance-currency-grid"><Card><div className="balance-currency-head"><span className="currency-badge">₦</span><div><strong>NGN</strong><small>Nigerian naira</small></div></div><h2>{formatNaira(Number(balance))}</h2><div className="balance-currency-meta"><span>Available now</span><strong>{formatNaira(Number(balance))}</strong></div><div className="balance-currency-meta"><span>Incoming</span><strong>{formatNaira(pendingNgn)}</strong></div></Card><Card><div className="balance-currency-head"><span className="currency-badge currency-badge-usd">$</span><div><strong>USD</strong><small>US dollar equivalent</small></div></div><h2>${(Number(balance) / exchangeRate).toFixed(2)}</h2><div className="balance-currency-meta"><span>Available equivalent</span><strong>${(Number(balance) / exchangeRate).toFixed(2)}</strong></div><div className="balance-currency-meta"><span>Exchange rate</span><strong>1 USD = ₦{exchangeRate.toLocaleString()}</strong></div><small className="balance-rate-note">{rateText}</small></Card></div>

    <div className="balance-month-grid"><Card><span>Collections this month</span><strong>{formatNaira(collections)}</strong><small>Net paid invoice value</small></Card><Card><span>Pending release</span><strong>{formatNaira(pendingNgn)}</strong><small>{pending.length} payment{pending.length === 1 ? "" : "s"} awaiting clearance</small></Card><Card><span>Total withdrawals</span><strong>{formatNaira(totalPayouts)}</strong><small>Since account creation</small></Card></div>

    <Card><div className="balance-activity-header"><div><h2 className="panel-title">Balance activity</h2><p className="empty-copy">Collections, releases, and withdrawals affecting your balance.</p></div><select aria-label="Activity period"><option>This month</option><option>Last month</option><option>All time</option></select></div><div className="balance-tabs"><button className={activityTab === "all" ? "balance-tab active" : "balance-tab"} type="button" onClick={() => setActivityTab("all")}>All activity</button><button className={activityTab === "payouts" ? "balance-tab active" : "balance-tab"} type="button" onClick={() => setActivityTab("payouts")}>Withdrawals</button></div>{activity.length === 0 ? <p className="empty-copy">Balance movements will appear here after a payment, release, or withdrawal.</p> : <div className="balance-table-wrap"><table className="balance-table"><thead><tr><th>Date</th><th>Description</th><th>Type</th><th>Amount</th><th>Balance after</th></tr></thead><tbody>{activity.map((transaction, index) => <tr key={transaction.id}><td>{formatDate(transaction.createdAt)}</td><td>{transaction.type}</td><td><span className={transaction.type.toLowerCase().includes("payout") ? "balance-type debit" : "balance-type credit"}>{transaction.type.toLowerCase().includes("payout") ? "Withdrawal" : "Collection"}</span></td><td className={transaction.type.toLowerCase().includes("payout") ? "amount-negative" : "amount-positive"}>{transaction.type.toLowerCase().includes("payout") ? "− " : "+ "}{formatNaira(Number(transaction.amount))}</td><td>{formatNaira(Math.max(0, Number(balance) - (index + 1) * (transaction.type.toLowerCase().includes("payout") ? Number(transaction.amount) : 0)))}</td></tr>)}</tbody></table></div>}</Card>
  </div>;
}
