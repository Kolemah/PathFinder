"use client";

import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import Card from "../components/card";
import Button from "../components/button";
import { useAppContext } from "../context/AppContext";

type WhopVerification = {
  id?: string;
  status?: string;
  session_url?: string;
};

export default function KycPage() {
  const { addNotification } = useAppContext();
  const [whopVerification, setWhopVerification] =
    useState<WhopVerification | null>(null);
  const [startingWhopVerification, setStartingWhopVerification] = useState(false);
  useEffect(() => {
    async function loadKyc() {
      const whopRes = await fetch("/api/whop/verification");
      const whopData = await whopRes.json();
      if (whopRes.ok && whopData.verification) {
        setWhopVerification(whopData.verification);
      }
    }

    loadKyc();
  }, []);

  async function startWhopVerification() {
    if (startingWhopVerification) return;

    setStartingWhopVerification(true);
    const res = await fetch("/api/whop/verification", { method: "POST" });
    const data = await res.json();
    setStartingWhopVerification(false);

    if (!res.ok) {
      addNotification(data.error || "Could not start Whop verification", "error", {
        href: "/kyc",
        notificationType: "system",
      });
      return;
    }

    setWhopVerification(data.verification);
    if (data.verification?.session_url) {
      window.location.assign(data.verification.session_url);
    }
  }

  return (
    <div className="page">
      <PageHeader title="Verification" />

      <div className="kyc-layout">
        <Card>
          <div className="kyc-heading">
            <div>
              <span className="metric-label">Payment verification</span>
              <h2>Identity verification</h2>
            </div>
            <span className="kyc-status kyc-status-pending">
              {whopVerification?.status || "Not started"}
            </span>
          </div>
          <p className="metric-note">
            Complete a secure identity and liveness check to protect your payment
            and payout activity.
          </p>
          {whopVerification?.status !== "APPROVED" && (
            <div className="kyc-actions">
              <Button onClick={startWhopVerification} disabled={startingWhopVerification}>
                {startingWhopVerification ? "Opening verification..." : "Begin verification"}
              </Button>
            </div>
          )}
        </Card>

      </div>
    </div>
  );
}
