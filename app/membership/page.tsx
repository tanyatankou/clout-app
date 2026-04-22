"use client";

import { useState } from "react";

export default function MembershipPage() {
  const [selectedPlan, setSelectedPlan] = useState<"pro" | "vip" | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<"pro" | "vip" | null>(null);

  const handleCheckout = async (plan: "pro" | "vip") => {
    try {
      setSelectedPlan(plan);
      setLoadingPlan(plan);

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Checkout failed:", text);
        alert("Checkout failed");
        setLoadingPlan(null);
        return;
      }

      const data = await res.json();

      if (!data?.url) {
        alert("No checkout URL returned");
        setLoadingPlan(null);
        return;
      }

      window.location.href = data.url;
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
      setLoadingPlan(null);
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>Join Clout Creators</h1>

      <br />

      <button
        onClick={() => handleCheckout("pro")}
        style={{
          backgroundColor: selectedPlan === "pro" ? "#7c3aed" : "#e5e7eb",
          color: selectedPlan === "pro" ? "#fff" : "#000",
          padding: "12px 20px",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          marginRight: "12px",
        }}
      >
        {loadingPlan === "pro" ? "Loading..." : "Subscribe PRO ($19.99/month)"}
      </button>

      <button
        onClick={() => handleCheckout("vip")}
        style={{
          backgroundColor: selectedPlan === "vip" ? "#7c3aed" : "#e5e7eb",
          color: selectedPlan === "vip" ? "#fff" : "#000",
          padding: "12px 20px",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
        }}
      >
        {loadingPlan === "vip" ? "Loading..." : "Subscribe VIP ($29.99/month)"}
      </button>
    </div>
  );
}