import Stripe from "stripe";
import { PRICE_TO_PLAN } from "@/lib/plans";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const asId = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

function periodEnd(sub: Stripe.Subscription): string | null {
  const top = (sub as unknown as { current_period_end?: number }).current_period_end;
  const item = (sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined)?.current_period_end;
  const raw = top ?? item;
  return raw ? new Date(raw * 1000).toISOString() : null;
}

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = createAdminClient();
  if (!secretKey || !signingSecret || !admin) return new Response("Webhook non configuré", { status: 503 });

  const stripe = new Stripe(secretKey);
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Signature manquante", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, signingSecret);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;
    const subId = asId(session.subscription as string | { id: string } | null);
    if (session.mode === "subscription" && userId && subId) {
      const sub = await stripe.subscriptions.retrieve(subId);
      const price = sub.items.data[0]?.price;
      const match = price ? PRICE_TO_PLAN[`${price.unit_amount}:${price.recurring?.interval}`] : undefined;
      if (!match) {
        console.error("[stripe] prix inconnu", price?.id, price?.unit_amount, price?.recurring?.interval);
        return new Response("Prix inconnu", { status: 200 });
      }
      const { error } = await admin.from("subscriptions").upsert(
        {
          user_id: userId,
          plan: match.plan,
          billing_interval: match.interval,
          status: sub.status,
          stripe_customer_id: asId(session.customer as string | { id: string } | null),
          stripe_subscription_id: sub.id,
          current_period_end: periodEnd(sub),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (error) {
        console.error("[stripe] upsert", error.message);
        return new Response("Erreur base de données", { status: 500 });
      }
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const { error } = await admin
      .from("subscriptions")
      .update({ status: sub.status, current_period_end: periodEnd(sub), updated_at: new Date().toISOString() })
      .eq("stripe_subscription_id", sub.id);
    if (error) {
      console.error("[stripe] update", error.message);
      return new Response("Erreur base de données", { status: 500 });
    }
  }

  return Response.json({ received: true });
}
