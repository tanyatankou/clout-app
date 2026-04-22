import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default async function CreatorToolsPage() {
  const { userId } = await auth();

  if (!userId) {
    return (
      <main className="min-h-screen bg-black px-8 py-10 text-white">
        <h1 className="text-3xl font-bold">Creator Tools</h1>
        <p className="mt-4 text-gray-300">You must be signed in to view this page.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-black"
        >
          Back Home
        </Link>
      </main>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  const plan = profile?.plan || "free";

  return (
    <main className="min-h-screen bg-black px-8 py-10 text-white">
      <h1 className="text-3xl font-bold">Creator Tools</h1>
      <p className="mt-2 text-gray-300">Resources based on your membership level</p>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
        <p className="text-xs uppercase tracking-wide text-gray-400">Current Plan</p>
        <p className="mt-2 text-3xl font-bold capitalize">{plan}</p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-2xl font-semibold">Starter Creator Checklist</h2>
          <p className="mt-3 text-gray-300">
            Available to all members. Basic setup guide for creators building their brand.
          </p>
          <p className="mt-4 font-semibold text-green-400">Included in Free</p>
        </div>

        <div className="rounded-2xl border border-purple-400 bg-purple-500/10 p-6">
          <h2 className="text-2xl font-semibold">Pro Resource Vault</h2>
          <p className="mt-3 text-gray-300">
            Premium guides, workflow templates, and creator growth tools.
          </p>
          {plan === "pro" || plan === "vip" ? (
            <p className="mt-4 font-semibold text-green-400">Unlocked</p>
          ) : (
            <p className="mt-4 font-semibold text-yellow-400">Upgrade to Pro</p>
          )}
        </div>

        <div className="rounded-2xl border border-yellow-400 bg-yellow-500/10 p-6">
          <h2 className="text-2xl font-semibold text-white">VIP Exclusive Access</h2>
          <p className="mt-3 text-gray-300">
            Top tier tools, premium visibility, and future private opportunities.
          </p>
          {plan === "vip" ? (
            <p className="mt-4 font-semibold text-green-400">VIP Unlocked</p>
          ) : (
            <p className="mt-4 font-semibold text-yellow-300">VIP Only</p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/dashboard"
          className="inline-block rounded-xl bg-white px-5 py-3 text-black"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}