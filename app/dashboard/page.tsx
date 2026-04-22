import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import UsernameForm from "./UsernameForm";

type SearchParams = {
  success?: string;
  canceled?: string;
  plan?: string;
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { userId } = await auth();

  if (!userId) {
    return <div>Not signed in</div>;
  }

  const params = await searchParams;
  const returnedPlan = params.plan;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
      },
    }
  );

  if (
    params.success === "true" &&
    returnedPlan &&
    ["pro", "vip"].includes(returnedPlan)
  ) {
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ plan: returnedPlan })
      .eq("user_id", userId);

    if (updateError) {
      console.error("Dashboard return plan update error:", updateError);
    }
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    console.error("Profile fetch error:", error);
  }

  const username = profile?.username || "";
  const displayName = profile?.display_name || "Creator";
  const role = profile?.role || "Member";
  const plan = (profile?.plan || "free") as "free" | "pro" | "vip";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000",
        color: "#fff",
        padding: "40px",
      }}
    >
      <section
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          border: "1px solid #2a2a2a",
          borderRadius: "20px",
          padding: "28px",
          background: "#0b0b0b",
        }}
      >
        <h1 style={{ fontSize: "42px", marginBottom: "8px" }}>
          Welcome to CLOUT 🚀
        </h1>
        <p style={{ marginBottom: "28px", opacity: 0.9 }}>
          This is your private creator dashboard.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "18px",
            marginBottom: "18px",
          }}
        >
          <div
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.8, marginBottom: "8px" }}>
              DISPLAY NAME
            </div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{displayName}</div>
          </div>

          <div
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.8, marginBottom: "8px" }}>
              PLAN
            </div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>
              {plan.charAt(0).toUpperCase() + plan.slice(1)}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.8, marginBottom: "8px" }}>
              USERNAME
            </div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>
              {username || "Not set"}
            </div>
          </div>

          <div
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.8, marginBottom: "8px" }}>
              ROLE
            </div>
            <div style={{ fontSize: "20px", fontWeight: 700 }}>{role}</div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "18px",
            marginBottom: "24px",
          }}
        >
          <Link
            href="/membership"
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
              color: "#fff",
              textDecoration: "none",
              display: "block",
            }}
          >
            <div style={{ fontSize: "28px", fontWeight: 700, marginBottom: "10px" }}>
              Membership
            </div>
            <div style={{ opacity: 0.9 }}>
              View benefits and what each membership level includes.
            </div>
          </Link>

          <Link
            href="/creator-tools"
            style={{
              border: "1px solid #333",
              borderRadius: "16px",
              padding: "20px",
              color: "#fff",
              textDecoration: "none",
              display: "block",
            }}
          >
            <div style={{ fontSize: "28px", fontWeight: 700, marginBottom: "10px" }}>
              Creator Tools
            </div>
            <div style={{ opacity: 0.9 }}>
              Access resources and tools based on your membership.
            </div>
          </Link>
        </div>

        <div
          style={{
            border: "1px solid #333",
            borderRadius: "16px",
            padding: "24px",
          }}
        >
          <UsernameForm
            initialUsername={username}
            initialPlan={plan}
          />

          <div style={{ marginTop: "28px" }}>
            <Link
              href="/"
              style={{
                display: "inline-block",
                padding: "12px 18px",
                borderRadius: "10px",
                background: "#fff",
                color: "#000",
                textDecoration: "none",
              }}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
