"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";

type Tab = "personal" | "account" | "verification" | "security" | "checkouts" | "portal" | "branding" | "payouts";
type Settings = Record<string, string | boolean>;
type Destination = { id: string; name: string; type: string; details: string; currency: string; approved: boolean; isDefault: boolean };
type Invitation = { id: string; email: string; role: string; status: string };

const defaults: Settings = { phone: "", country: "Nigeria", businessName: "", supportEmail: "", supportUrl: "", returnUrl: "", checkoutFeePreference: "platform", adaptivePricing: true, emailPaymentReceipt: true, emailRefundReceipt: true, showInvoiceHistory: true, allowPaymentMethodUpdates: false, allowCancellation: true, cancellationTiming: "period_end", requireCancellationReason: false, allowPlanChanges: false, brandColor: "#eef0fb", accentColor: "#5266eb", checkoutSuccessMessage: "", connectOnboardingHeadline: "", logoUrl: "", enabledPaymentMethods: "card,bank_transfer,opay,crypto" };

export default function SettingsPage() {
  const { profile, setProfile, saveProfile, showToast, currentUser } = useAppContext();
  const [tab, setTab] = useState<Tab>("personal");
  const [settings, setSettings] = useState<Settings>(defaults);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [saving, setSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Viewer");
  const [destination, setDestination] = useState({ name: "", type: "Bank account", details: "", currency: "NGN", isDefault: true });

  useEffect(() => {
    if (!currentUser) return;
    Promise.all([fetch(`/api/settings?userId=${currentUser.id}`), fetch(`/api/payout-destinations?userId=${currentUser.id}`), fetch(`/api/team?userId=${currentUser.id}`)]).then(async ([settingsRes, destinationsRes, teamRes]) => {
      if (settingsRes.ok) setSettings({ ...defaults, ...(await settingsRes.json()).settings });
      if (destinationsRes.ok) setDestinations((await destinationsRes.json()).destinations);
      if (teamRes.ok) setInvitations((await teamRes.json()).invitations);
    });
  }, [currentUser]);

  function setValue(key: string, value: string | boolean) { setSettings((current) => ({ ...current, [key]: value })); }
  async function saveSettings(extra: Record<string, string | boolean> = {}) {
    if (!currentUser) return;
    setSaving(true);
    const res = await fetch("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: currentUser.id, ...settings, ...extra }) });
    setSaving(false);
    showToast(res.ok ? "Settings saved" : "Could not save settings", res.ok ? "success" : "error");
  }
  async function inviteMember() {
    if (!currentUser || !inviteEmail) return;
    const res = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ownerId: currentUser.id, email: inviteEmail, role: inviteRole }) });
    if (res.ok) { const data = await res.json(); setInvitations((items) => [...items, data.invitation]); setInviteEmail(""); showToast("Team invitation created", "success"); } else showToast("Could not invite team member", "error");
  }
  async function addDestination() {
    if (!currentUser) return;
    const res = await fetch("/api/payout-destinations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: currentUser.id, ...destination }) });
    if (res.ok) { const data = await res.json(); setDestinations((items) => [data.destination, ...items]); setDestination({ name: "", type: "Bank account", details: "", currency: "NGN", isDefault: false }); showToast("Payout destination added", "success"); } else showToast("Could not add destination", "error");
  }
  async function removeDestination(id: string) {
    if (!currentUser) return;
    const res = await fetch(`/api/payout-destinations?id=${id}&userId=${currentUser.id}`, { method: "DELETE" });
    if (res.ok) setDestinations((items) => items.filter((item) => item.id !== id));
  }

  const tabs: [Tab, string][] = [["personal", "Personal details"], ["account", "Account details"], ["verification", "Verifications"], ["security", "Team & security"], ["checkouts", "Checkouts"], ["portal", "Customer portal"], ["branding", "Branding"], ["payouts", "Payouts & currencies"]];
  const methods = ["card", "bank_transfer", "opay", "crypto"];
  const methodLabels: Record<string, string> = { card: "Card payments", bank_transfer: "Bank transfer", opay: "OPay", crypto: "Crypto" };
  const enabledMethods = String(settings.enabledPaymentMethods || "").split(",").filter(Boolean);
  function toggleMethod(method: string) { setValue("enabledPaymentMethods", (enabledMethods.includes(method) ? enabledMethods.filter((item) => item !== method) : [...enabledMethods, method]).join(",")); }

  return <div className="page"><PageHeader title="Settings" /><Card><div className="settings-tabs" role="tablist">{tabs.map(([id, label]) => <button key={id} className={tab === id ? "settings-tab settings-tab-active" : "settings-tab"} type="button" onClick={() => setTab(id)}>{label}</button>)}</div></Card>
    {tab === "personal" && <Card><h2>Personal details</h2><p className="empty-copy">Your account contact details.</p><div className="settings-form">{profile.photo ? <Image src={profile.photo} alt="Profile" width={88} height={88} unoptimized className="settings-avatar" /> : <div className="settings-avatar-placeholder">{profile.name.charAt(0).toUpperCase()}</div>}<label className="settings-label">Name</label><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} style={inputStyle} /><label className="settings-label">Email</label><input value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} style={inputStyle} /><label className="settings-label">Phone number</label><input value={String(settings.phone)} onChange={(e) => setValue("phone", e.target.value)} style={inputStyle} /><label className="settings-label">Country</label><input value={String(settings.country)} onChange={(e) => setValue("country", e.target.value)} style={inputStyle} /><Button onClick={async () => { await saveProfile(profile); await saveSettings(); }} disabled={saving}>{saving ? "Saving..." : "Save details"}</Button></div></Card>}
    {tab === "account" && <Card><h2>Account details</h2><p className="empty-copy">Business identity and account information.</p><label className="settings-label">Account/business name</label><input value={String(settings.businessName)} onChange={(e) => setValue("businessName", e.target.value)} style={inputStyle} /><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Account status</strong><span>{currentUser?.accountStatus || "Active"}</span></div><strong>Active</strong></div><div className="wallet-activity-row"><div><strong>Whop subaccount</strong><span>{currentUser?.whopAccountId || "Created during signup"}</span></div><strong>{currentUser?.whopOnboardingStatus || "Setting up"}</strong></div></div><Button onClick={() => saveSettings()} disabled={saving}>Save account details</Button></Card>}
    {tab === "verification" && <Card><h2>Verifications</h2><p className="empty-copy">Whop securely handles identity and business verification for your connected account.</p><div className="wallet-activity-list"><div className="wallet-activity-row"><div><strong>Identity verification</strong><span>{currentUser?.whopVerificationStatus || "Not started"}</span></div><Link className="customer-view-link" href="/kyc">Open verification</Link></div><div className="wallet-activity-row"><div><strong>Verification details</strong><span>Legal name, date of birth, address, identity check, and business profile.</span></div><strong>Whop</strong></div></div></Card>}
    {tab === "security" && <Card><h2>Team and security</h2><p className="empty-copy">Invite trusted team members and manage their access level.</p><div className="filter-bar customer-filter-bar"><input placeholder="Team member email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} /><select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}><option>Viewer</option><option>Finance</option><option>Support</option><option>Admin</option></select><Button onClick={inviteMember}>Invite member</Button></div><div className="wallet-activity-list">{invitations.length === 0 ? <p className="empty-copy">No team members invited yet.</p> : invitations.map((item) => <div className="wallet-activity-row" key={item.id}><div><strong>{item.email}</strong><span>{item.role}</span></div><strong>{item.status}</strong></div>)}</div><Link className="customer-view-link" href="/forgot-password">Reset account password</Link></Card>}
    {tab === "checkouts" && <Card><h2>Checkout settings</h2><p className="empty-copy">Choose which payment methods and receipt settings apply to Whop checkout.</p><div className="wallet-activity-list">{methods.map((method) => <div className="wallet-activity-row" key={method}><div><strong>{methodLabels[method]}</strong><span>Available on supported Whop checkouts</span></div><input type="checkbox" checked={enabledMethods.includes(method)} onChange={() => toggleMethod(method)} /></div>)}<div className="wallet-activity-row"><div><strong>Adaptive pricing</strong><span>Localize supported checkout prices.</span></div><input type="checkbox" checked={Boolean(settings.adaptivePricing)} onChange={(e) => setValue("adaptivePricing", e.target.checked)} /></div><div className="wallet-activity-row"><div><strong>Payment receipt emails</strong><span>Email a receipt after successful payment.</span></div><input type="checkbox" checked={Boolean(settings.emailPaymentReceipt)} onChange={(e) => setValue("emailPaymentReceipt", e.target.checked)} /></div><div className="wallet-activity-row"><div><strong>Refund receipt emails</strong><span>Email customers after refunds.</span></div><input type="checkbox" checked={Boolean(settings.emailRefundReceipt)} onChange={(e) => setValue("emailRefundReceipt", e.target.checked)} /></div></div><label className="settings-label">Customer support email</label><input value={String(settings.supportEmail)} onChange={(e) => setValue("supportEmail", e.target.value)} style={inputStyle} /><Button onClick={() => saveSettings()} disabled={saving}>Save checkout settings</Button></Card>}
    {tab === "portal" && <Card><h2>Customer portal</h2><p className="empty-copy">Control what customers can see and change in their billing experience.</p><div className="wallet-activity-list">{[["showInvoiceHistory", "Invoice history", "Display the customer's past invoices."], ["allowPaymentMethodUpdates", "Payment method updates", "Let customers add or remove saved payment methods."], ["allowCancellation", "Subscription cancellation", "Allow customers to cancel subscriptions."], ["requireCancellationReason", "Cancellation reason", "Ask customers why they are cancelling."], ["allowPlanChanges", "Plan changes", "Let customers upgrade or downgrade eligible plans."]].map(([key, title, description]) => <div className="wallet-activity-row" key={key}><div><strong>{title}</strong><span>{description}</span></div><input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => setValue(key, e.target.checked)} /></div>)}</div><label className="settings-label">Support URL</label><input value={String(settings.supportUrl)} onChange={(e) => setValue("supportUrl", e.target.value)} style={inputStyle} /><label className="settings-label">Return URL</label><input value={String(settings.returnUrl)} onChange={(e) => setValue("returnUrl", e.target.value)} style={inputStyle} /><Button onClick={() => saveSettings()} disabled={saving}>Save portal settings</Button></Card>}
    {tab === "branding" && <Card><h2>Branding</h2><p className="empty-copy">Customize the success message and colors shown around your PathPayX payment experience.</p><label className="settings-label">Brand colour</label><input type="color" value={String(settings.brandColor)} onChange={(e) => setValue("brandColor", e.target.value)} style={colorInput} /><label className="settings-label">Accent colour</label><input type="color" value={String(settings.accentColor)} onChange={(e) => setValue("accentColor", e.target.value)} style={colorInput} /><label className="settings-label">Checkout success message</label><textarea value={String(settings.checkoutSuccessMessage)} onChange={(e) => setValue("checkoutSuccessMessage", e.target.value)} maxLength={500} style={textareaStyle} /><label className="settings-label">Connect onboarding headline</label><input value={String(settings.connectOnboardingHeadline)} onChange={(e) => setValue("connectOnboardingHeadline", e.target.value)} style={inputStyle} /><Button onClick={() => saveSettings()} disabled={saving}>Save branding</Button></Card>}
    {tab === "payouts" && <Card><h2>Payout destinations and currencies</h2><p className="empty-copy">Add and manage where cleared funds should be sent.</p><div className="filter-bar customer-filter-bar"><input placeholder="Destination name" value={destination.name} onChange={(e) => setDestination({ ...destination, name: e.target.value })} /><select value={destination.type} onChange={(e) => setDestination({ ...destination, type: e.target.value })}><option>Bank account</option><option>Crypto wallet</option><option>Mobile money</option></select><input placeholder="Account, wallet, or phone details" value={destination.details} onChange={(e) => setDestination({ ...destination, details: e.target.value })} /><select value={destination.currency} onChange={(e) => setDestination({ ...destination, currency: e.target.value })}><option>NGN</option><option>USD</option><option>USDT</option></select><Button onClick={addDestination}>Add destination</Button></div><div className="wallet-activity-list">{destinations.length === 0 ? <p className="empty-copy">No payout destinations added.</p> : destinations.map((item) => <div className="wallet-activity-row" key={item.id}><div><strong>{item.name} {item.isDefault ? "(Default)" : ""}</strong><span>{item.type} · {item.currency} · {item.details}</span></div><button className="customer-view-link" type="button" onClick={() => removeDestination(item.id)}>Delete</button></div>)}</div><p className="empty-copy">USD balances are always enabled. NGN balances are enabled for Nigerian payouts.</p></Card>}
  </div>;
}

const inputStyle: React.CSSProperties = { display: "block", width: "100%", padding: 10, marginTop: 8, marginBottom: 15, borderRadius: 8, border: "1px solid #ccc", boxSizing: "border-box" };
const colorInput: React.CSSProperties = { width: 72, height: 42, margin: "8px 0 15px", border: 0, background: "transparent" };
const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: 100, resize: "vertical" };
