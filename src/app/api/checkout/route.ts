import { NextResponse, type NextRequest } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { getPool } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import type { CartItem } from "@/lib/types";

export const runtime = "nodejs";

function parseItems(value: unknown): CartItem[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    return null;
  }

  const items: CartItem[] = [];
  for (const candidate of value) {
    if (
      typeof candidate !== "object" ||
      candidate === null ||
      !("productId" in candidate) ||
      !("quantity" in candidate) ||
      typeof candidate.productId !== "string" ||
      candidate.productId.length > 128 ||
      typeof candidate.quantity !== "number" ||
      !Number.isInteger(candidate.quantity) ||
      candidate.quantity < 1 ||
      candidate.quantity > 10
    ) {
      return null;
    }

    items.push({
      productId: candidate.productId,
      quantity: candidate.quantity,
    });
  }

  const quantities = new Map<string, number>();
  for (const item of items) {
    quantities.set(
      item.productId,
      (quantities.get(item.productId) ?? 0) + item.quantity,
    );
    if ((quantities.get(item.productId) ?? 0) > 10) return null;
  }
  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        error:
          "Secure checkout is not configured yet. Add DATABASE_URL and STRIPE_SECRET_KEY to enable payments.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The cart request was not valid JSON." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || !("items" in body)) {
    return NextResponse.json({ error: "Add at least one product to your bag." }, { status: 400 });
  }

  const items = parseItems(body.items);
  if (!items) {
    return NextResponse.json(
      { error: "The cart contains an invalid item or quantity. Review your bag and try again." },
      { status: 400 },
    );
  }

  const { products } = await getCatalog();
  const productById = new Map(products.map((product) => [product.id, product]));
  const orderLines = items.map((item) => {
    const product = productById.get(item.productId);
    return product ? { ...item, product } : null;
  });

  if (orderLines.some((line) => line === null)) {
    return NextResponse.json(
      { error: "A product in your bag is no longer available. Refresh the catalog and try again." },
      { status: 409 },
    );
  }

  const lines = orderLines.filter((line) => line !== null);
  const totalCents = lines.reduce(
    (total, line) => total + line.product.priceCents * line.quantity,
    0,
  );
  const orderId = crypto.randomUUID();
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO orders (id, currency, status, total_cents)
       VALUES ($1, 'usd', 'pending', $2)`,
      [orderId, totalCents],
    );
    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id_snapshot, product_name_snapshot, unit_price_cents, quantity, image_url)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          orderId,
          line.product.id,
          line.product.name,
          line.product.priceCents,
          line.quantity,
          line.product.imageUrl,
        ],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Could not persist checkout order.", error);
    return NextResponse.json(
      { error: "We could not save your order. Please try again in a moment." },
      { status: 500 },
    );
  } finally {
    client.release();
  }

  try {
    const stripe = getStripe();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        client_reference_id: orderId,
        metadata: { orderId },
        line_items: lines.map(({ product, quantity }) => ({
          quantity,
          price_data: {
            currency: "usd",
            unit_amount: product.priceCents,
            product_data: {
              name: product.name,
              description: product.description,
              images: [product.imageUrl],
            },
          },
        })),
        success_url: `${siteUrl}/?checkout=success`,
        cancel_url: `${siteUrl}/?checkout=cancelled`,
      },
      { idempotencyKey: `mvs-order-${orderId}` },
    );

    await pool.query(
      `UPDATE orders SET stripe_checkout_session_id = $2, updated_at = NOW()
       WHERE id = $1 AND status = 'pending'`,
      [orderId, session.id],
    );

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    await pool.query(
      `UPDATE orders SET status = 'failed', updated_at = NOW()
       WHERE id = $1 AND status = 'pending'`,
      [orderId],
    );
    console.error("Could not start Stripe Checkout.", error);
    return NextResponse.json(
      { error: "Secure checkout could not be started. Please try again." },
      { status: 502 },
    );
  }
}
