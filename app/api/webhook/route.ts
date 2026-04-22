import Stripe from "stripe";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      console.log("Missing stripe-signature header");
      return new NextResponse("Webhook Error", { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      );
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return new NextResponse("Invalid signature", { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;

      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan;

      console.log("Webhook received:", { userId, plan });

      if (!userId || !plan) {
        return new NextResponse("Missing metadata", { status: 400 });
      }

      const { error } = await supabase
        .from("profiles")
        .update({ plan })
        .eq("user_id", userId);

      if (error) {
        console.error("Supabase update error:", error);
        return new NextResponse("Database update failed", { status: 500 });
      }

      console.log(`Updated user ${userId} to plan ${plan}`);
    }

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("Webhook error:", error);
    return new NextResponse("Server Error", { status: 500 });
  }
}