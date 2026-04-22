import Stripe from "stripe";
import { auth } from "@clerk/nextjs/server";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const plan = body?.plan;

    const priceMap: Record<string, number> = {
      pro: 1999,
      vip: 2999,
    };

    if (!plan || !priceMap[plan]) {
      return new Response("Invalid plan", { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `CLOUT ${plan.toUpperCase()} Plan`,
            },
            unit_amount: priceMap[plan],
          },
          quantity: 1,
        },
      ],
      success_url: `http://localhost:3000/dashboard?success=true&plan=${plan}`,
      cancel_url: "http://localhost:3000/dashboard?canceled=true",
      metadata: {
        userId,
        plan,
      },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return new Response("Server Error", { status: 500 });
  }
}