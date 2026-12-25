"use client";

import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import { useAppContext } from "../context/AppContext";

export default function ConnectPage() {
  const { currentUser } = useAppContext();
  const onboarding = currentUser?.whopOnboardingStatus || "NOT_STARTED";
  const connected = Boolean(currentUser?.whopAccountId);
  return <div className="page"><PageHeader title="Connect" /><Card><h2 className="panel-title">Connected account</h2><p className="empty-copy">PathPayX automatically connects each user to a private Whop subaccount. Whop handles checkout, verification, disputes, and payouts behind the scenes.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>{currentUser?.name || "Your account"}</strong><span>{currentUser?.email}</span></div><strong>{connected ? "Connected" : "Setting up"}</strong></div><div className="wallet-activity-row"><div><strong>Whop account</strong><span>{currentUser?.whopAccountId || "Created during signup"}</span></div><strong>{onboarding.replaceAll("_", " ")}</strong></div></div><Link className="customer-view-link" href="/kyc">Manage verification</Link></Card></div>;
}
