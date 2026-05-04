/**
 * POST /api/webhook/stripe
 * Stripe Webhook: checkout.session.completed を受け取り、
 * 注文レコードの作成と在庫減算を行う。
 */
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    await handleCheckoutCompleted(session);
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const supabase = createAdminClient();
  const meta = session.metadata ?? {};

  const orderNumber = meta.order_number;
  if (!orderNumber) {
    console.error("No order_number in session metadata");
    return;
  }

  // 重複チェック
  const { data: existing } = await supabase
    .from("orders")
    .select("id")
    .eq("order_number", orderNumber)
    .single();

  if (existing) {
    console.log(`Order ${orderNumber} already exists, skipping`);
    return;
  }

  // items_json からカートアイテムを復元
  let cartItems: { variantId: string; quantity: number }[] = [];
  try {
    cartItems = JSON.parse(meta.items_json ?? "[]");
  } catch {
    console.error("Failed to parse items_json");
    return;
  }

  // バリアント情報を取得
  const variantIds = cartItems.map((i) => i.variantId);
  const { data: rawVariants } = await supabase
    .from("product_variants")
    .select(`id, color, size, product:products(name, price_jpy)`)
    .in("id", variantIds);

  if (!rawVariants?.length) {
    console.error("Failed to fetch variants for order", orderNumber);
    return;
  }

  interface WebhookVariantRow {
    id: string;
    color: string;
    size: string | null;
    product: { name: string; price_jpy: number } | null;
  }
  const variants = rawVariants as unknown as WebhookVariantRow[];

  // 注文明細を構築
  const orderItems = cartItems.map((ci) => {
    const variant = variants.find((v) => v.id === ci.variantId);
    const product = variant?.product;
    return {
      variant_id: ci.variantId,
      product_name: product?.name ?? "Unknown",
      variant_label: `${variant?.color ?? ""}${variant?.size ? ` / ${variant.size}` : ""}`,
      unit_price_jpy: product?.price_jpy ?? 0,
      quantity: ci.quantity,
      subtotal_jpy: (product?.price_jpy ?? 0) * ci.quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, oi) => sum + oi.subtotal_jpy, 0);
  const total = session.amount_total ? session.amount_total : subtotal;
  const shippingFee = total - subtotal;

  // 注文レコード作成
  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      stripe_payment_intent_id: session.payment_intent as string,
      status: "paid",
      customer_email: meta.customer_email ?? session.customer_email ?? "",
      customer_name: meta.customer_name ?? "",
      customer_phone: meta.customer_phone || null,
      shipping_postal_code: meta.shipping_postal_code ?? "",
      shipping_prefecture: meta.shipping_prefecture ?? "",
      shipping_city: meta.shipping_city ?? "",
      shipping_address: meta.shipping_address ?? "",
      shipping_building: meta.shipping_building || null,
      subtotal_jpy: subtotal,
      shipping_fee_jpy: shippingFee > 0 ? shippingFee : 0,
      total_jpy: total,
      paid_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    console.error("Failed to create order:", orderErr);
    return;
  }

  // 注文明細を挿入
  const { error: itemsErr } = await supabase
    .from("order_items")
    .insert(orderItems.map((oi) => ({ ...oi, order_id: order.id })));

  if (itemsErr) {
    console.error("Failed to insert order items:", itemsErr);
  }

  // 在庫減算
  for (const ci of cartItems) {
    const { error: stockErr } = await supabase.rpc("decrement_stock", {
      p_variant_id: ci.variantId,
      p_quantity: ci.quantity,
    });
    if (stockErr) {
      console.error(`Failed to decrement stock for ${ci.variantId}:`, stockErr);
    }
  }

  console.log(`Order ${orderNumber} created successfully (total: ¥${total})`);
}
