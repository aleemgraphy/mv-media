import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { getPool } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signingSecret || !process.env.DATABASE_URL || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      { error: "Stripe webhooks require database and Stripe credentials." },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = getStripe().webhooks.constructEvent(rawBody, signature, signingSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed.", error);
    return NextResponse.json({ error: "Invalid Stripe webhook signature." }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const orderId = session.metadata?.orderId;
  if (!orderId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const inserted = await client.query(
      `INSERT INTO stripe_webhook_events (event_id, event_type)
       VALUES ($1, $2)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING event_id`,
      [event.id, event.type],
    );

    if (inserted.rowCount === 0) {
      await client.query("COMMIT");
      return NextResponse.json({ received: true, duplicate: true });
    }

    if (
      event.type === "checkout.session.completed" &&
      session.payment_status === "paid" &&
      session.amount_total !== null
    ) {
      await client.query(
        `UPDATE orders
         SET status = 'paid',
             stripe_checkout_session_id = COALESCE(stripe_checkout_session_id, $2),
             updated_at = NOW()
         WHERE id = $1
           AND status IN ('pending', 'failed', 'expired')
           AND currency = $3
           AND total_cents = $4`,
        [orderId, session.id, session.currency, session.amount_total],
      );
    } else if (event.type === "checkout.session.expired") {
      await client.query(
        `UPDATE orders
         SET status = 'expired',
             stripe_checkout_session_id = COALESCE(stripe_checkout_session_id, $2),
             updated_at = NOW()
         WHERE id = $1 AND status = 'pending'`,
        [orderId, session.id],
      );
    } else if (event.type === "checkout.session.async_payment_failed") {
      await client.query(
        `UPDATE orders
         SET status = 'failed',
             stripe_checkout_session_id = COALESCE(stripe_checkout_session_id, $2),
             updated_at = NOW()
         WHERE id = $1 AND status = 'pending'`,
        [orderId, session.id],
      );
    }

    await client.query("COMMIT");
    return NextResponse.json({ received: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Could not process Stripe webhook.", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  } finally {
    client.release();
  }
}
