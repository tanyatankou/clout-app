"use client";

import { useState } from "react";

type Props = {
  initialUsername: string;
  initialPlan: "free" | "pro" | "vip";
};

export default function UsernameForm({
  initialUsername,
  initialPlan,
}: Props) {
  const [username, setUsername] = useState(initialUsername || "");
  const [plan, setPlan] = useState<"free" | "pro" | "vip">(
    initialPlan || "free"
  );
  const [savingUsername, setSavingUsername] = useState(false);
  const [savingFree, setSavingFree] = useState(false);
  const [loadingCheckout, setLoadingCheckout] = useState<"pro" | "vip" | null>(
    null
  );

  const saveUsername = async () => {
    try {
      setSavingUsername(true);

      const res = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Username save failed:", text);
        alert("Username did not save");
        return;
      }

      window.location.reload();
    } catch (error) {
      console.error("Username save error:", error);
      alert("Username did not save");
    } finally {
      setSavingUsername(false);
    }
  };

  const saveFreePlan = async () => {
    try {
      setSavingFree(true);

      const res = await fetch("/api/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: "free" }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Free plan save failed:", text);
        alert("Free plan did not save");
        return;
      }

      setPlan("free");
      window.location.reload();
    } catch (error) {
      console.error("Free plan save error:", error);
      alert("Free plan did not save");
    } finally {
      setSavingFree(false);
    }
  };

  const startCheckout = async (selectedPlan: "pro" | "vip") => {
    try {
      setLoadingCheckout(selectedPlan);

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Checkout failed:", text);
        alert("Checkout did not start");
        return;
      }

      const data = await res.json();

      if (!data?.url) {
        alert("No checkout URL returned");
        return;
      }

      window.location.href = data.url;
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Checkout did not start");
    } finally {
      setLoadingCheckout(null);
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: "12px" }}>Set Your Username</h3>

      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "28px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            padding: "10px 12px",
            borderRadius: "8px",
            border: "1px solid #444",
            background: "#111",
            color: "#fff",
            minWidth: "220px",
          }}
        />
        <button
          type="button"
          onClick={saveUsername}
          disabled={savingUsername}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
          }}
        >
          {savingUsername ? "Saving..." : "Save"}
        </button>
      </div>

      <h3 style={{ marginBottom: "12px" }}>Upgrade Plan</h3>

      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "10px",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={saveFreePlan}
          disabled={savingFree || loadingCheckout !== null}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            background: plan === "free" ? "#ffffff" : "#374151",
            color: plan === "free" ? "#000000" : "#ffffff",
          }}
        >
          {savingFree ? "Saving..." : "Free"}
        </button>

        <button
          type="button"
          onClick={() => startCheckout("pro")}
          disabled={savingFree || loadingCheckout !== null}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            background: plan === "pro" ? "#7c3aed" : "#374151",
            color: "#ffffff",
          }}
        >
          {loadingCheckout === "pro" ? "Loading..." : "Pro"}
        </button>

        <button
          type="button"
          onClick={() => startCheckout("vip")}
          disabled={savingFree || loadingCheckout !== null}
          style={{
            padding: "10px 18px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            background: plan === "vip" ? "#f59e0b" : "#374151",
            color: "#ffffff",
          }}
        >
          {loadingCheckout === "vip" ? "Loading..." : "VIP"}
        </button>
      </div>

      <p style={{ marginTop: "8px" }}>Current plan: {plan}</p>
    </div>
  );
}