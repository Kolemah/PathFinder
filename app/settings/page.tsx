"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";

type SettingsTab = "personal" | "account" | "verification" | "security" | "checkouts" | "branding";

export default function SettingsPage() {
  const { profile, setProfile, saveProfile, showToast, currentUser } = useAppContext();
  const [activeTab, setActiveTab] = useState<SettingsTab>("personal");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await saveProfile(profile);
    setSaving(false);
    showToast("Personal details updated", "success");
  }

  const tabs: [SettingsTab, string][] = [["personal", "Personal details"], ["account", "Account details"], ["verification", "Verification"], ["security", "Team & security"], ["checkouts", "Checkouts"], ["branding", "Branding"]];

  return <div className="page">
    <PageHeader title="Settings" />
    <Card><div className="settings-tabs" role="tablist" aria-label="Settings sections">{tabs.map(([id, label]) => <button key={id} className={activeTab === id ? "settings-tab settings-tab-active" : "settings-tab"} type="button" onClick={() => setActiveTab(id)}>{label}</button>)}</div></Card>

    {activeTab === "personal" && <Card><h2>Personal details</h2><p className="empty-copy">Your name and contact information used for PathPayX account updates.</p><div className="settings-form">{profile.photo ? <Image src={profile.photo} alt="Profile" width={88} height={88} unoptimized className="settings-avatar" /> : <div className="settings-avatar-placeholder">{profile.name.charAt(0).toUpperCase()}</div>}<label className="settings-upload-button">Change profile picture<input type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onloadend = () => setProfile({ ...profile, photo: reader.result as string }); reader.readAsDataURL(file); }} /></label><label className="settings-label">Name</label><input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} style={inputStyle} /><label className="settings-label">Email</label><input value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} style={inputStyle} /><label className="settings-label">Role</label><input value={profile.role} onChange={(event) => setProfile({ ...profile, role: event.target.value })} style={inputStyle} /><Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button></div></Card>}

    {activeTab === "account" && <Card><h2>Account details</h2><p className="empty-copy">Your PathPayX account and Whop connection status.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Account status</strong><span>{currentUser?.accountStatus || "Active"}</span></div><strong>Active</strong></div><div className="wallet-activity-row"><div><strong>Whop subaccount</strong><span>{currentUser?.whopAccountId || "Created during signup"}</span></div><strong>{currentUser?.whopOnboardingStatus || "Setting up"}</strong></div></div></Card>}

    {activeTab === "verification" && <Card><h2>Verification</h2><p className="empty-copy">Identity verification is handled securely by Whop for your connected account.</p><div className="wallet-activity-row"><div><strong>Verification status</strong><span>{currentUser?.whopVerificationStatus || "Not started"}</span></div><Link className="customer-view-link" href="/kyc">Manage verification</Link></div></Card>}

    {activeTab === "security" && <Card><h2>Team & security</h2><p className="empty-copy">Protect your account and manage access.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Password</strong><span>Change your PathPayX sign-in password.</span></div><Link className="customer-view-link" href="/forgot-password">Reset password</Link></div><div className="wallet-activity-row"><div><strong>Email verification</strong><span>{currentUser?.emailVerified ? "Your email is verified." : "Verify your email to receive account updates."}</span></div><strong>{currentUser?.emailVerified ? "Verified" : "Pending"}</strong></div><div className="wallet-activity-row"><div><strong>Team access</strong><span>Team members and roles will be managed here.</span></div><strong>Coming soon</strong></div></div></Card>}

    {activeTab === "checkouts" && <Card><h2>Checkout settings</h2><p className="empty-copy">PathPayX invoices use Whop-hosted checkout for secure payment collection.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Payment provider</strong><span>Whop</span></div><strong>Connected</strong></div><div className="wallet-activity-row"><div><strong>Payment links</strong><span>Create and manage invoice checkout links.</span></div><Link className="customer-view-link" href="/payment-links">Manage links</Link></div></div></Card>}

    {activeTab === "branding" && <Card><h2>Branding</h2><p className="empty-copy">PathPayX branding is applied to your dashboard and invoice experience. Business branding controls will be added here.</p><div className="wallet-activity-row"><div><strong>Brand</strong><span>PathPayX</span></div><strong>Active</strong></div></Card>}
  </div>;
}

const inputStyle: React.CSSProperties = { display: "block", width: "100%", maxWidth: "100%", padding: 10, marginTop: 8, marginBottom: 15, borderRadius: 8, border: "1px solid #ccc", boxSizing: "border-box", overflow: "hidden", textOverflow: "ellipsis" };
