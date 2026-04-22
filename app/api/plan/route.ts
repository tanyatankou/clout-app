import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

// ✅ Create Supabase SERVER client (correct way)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
    },
  }
);

export async function POST(req: Request) {
  try {
    // ✅ Get logged-in user from Clerk
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // ✅ Get plan from button click
    const body = await req.json();
    const plan = body?.plan;

    console.log("PLAN CLICKED:", plan);
    console.log("USER:", userId);

    // ✅ Validate plan
    if (!plan || !["free", "pro", "vip"].includes(plan)) {
      return new NextResponse("Invalid plan", { status: 400 });
    }

    // ✅ Update Supabase
    const { error } = await supabase
      .from("profiles")
      .update({ plan })
      .eq("user_id", userId);

    if (error) {
      console.error("Supabase update error:", error);
      return new NextResponse("Database update failed", { status: 500 });
    }

    return NextResponse.json({
      success: true,
      plan,
    });

  } catch (error) {
    console.error("PLAN ROUTE ERROR:", error);
    return new NextResponse("Server Error", { status: 500 });
  }
}
