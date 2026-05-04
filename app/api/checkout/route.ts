/**
 * POST /api/checkout
 * カート内容と配送先情報を受け取り、Stripe Checkout Session を作成する。
 */
import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { calcShippingFee } from "@/lib/shipping";

interface CheckoutItem {
  variantId: string;
  quantity: number;
}

interface CustomerInfo {
  name: string;
  email: string;
  phone: string | null;
  postalCode: string;
  prefecture: string;
  city: string;
  address: string;
  building: string | null;
}

interface CheckoutBody {
  items: CheckoutItem[];
  customer: CustomerInfo;
}

export async function POST(req: NextRequest) {
  try {
    const body: CheckoutBody = await req.json();
    const { items, customer } = body;

    if (!items?.length || !customer?.name || !customer?.email) {
      return NextResponse.json({ error: "必須項目が不足しています" }, { status: 400 });
    }

    const supabase = createAdminClient();

    // バリアントと商品情報を取得
    const variantIds = items.map((i) => i.variantId);
    const { data: rawVariants, error: varErr } = await supabase
      .from("product_variants")
      .select(`
        id, color, size, sku, stock,
        product:products(id, name, price_jpy, slug, is_published)
      `)
      .in("id", variantIds);

    if (varErr || !rawVariants?.length) {
      return NextResponse.json({ error: "商品情報の取得に失敗しました" }, { status: 400 });
    }

    interface VariantRow {
      id: string;
      color: string;
      size: string | null;
      sku: string;
      stock: number;
      product: { id: string; name: string; price_jpy: number; slug: string; is_published: boolean } | null;
    }
    const variants = rawVariants as unknown as VariantRow[];

    // 在庫チェック & Stripe line_items 構築
    const lineItems: {
      price_data: {
        currency: string;
        product_data: { name: string; metadata: Record<string, string> };
        unit_amount: number;
      };
      quantity: number;
    }[] = [];
    let subtotal = 0;

    for (const cartItem of items) {
      const variant = variants.find((v) => v.id === cartItem.variantId);
      if (!variant) {
        return NextResponse.json({ error: `商品が見つかりません: ${cartItem.variantId}` }, { status: 400 });
      }

      const product = variant.product;
      if (!product?.is_published) {
        return NextResponse.json({ error: `${product?.name ?? "商品"} は現在販売していません` }, { status: 400 });
      }

      if (variant.stock < cartItem.quantity) {
        return NextResponse.json({
          error: `${product.name} (${variant.color}/${variant.size}) の在庫が不足しています`,
        }, { status: 400 });
      }

      const label = `${product.name} — ${variant.color}${variant.size ? ` / ${variant.size}` : ""}`;
      lineItems.push({
        price_data: {
          currency: "jpy",
          product_data: {
            name: label,
            metadata: { variant_id: variant.id, product_id: product.id },
          },
          unit_amount: product.price_jpy,
        },
        quantity: cartItem.quantity,
      });
      subtotal += product.price_jpy * cartItem.quantity;
    }

    // 送料計算
    const shippingFee = calcShippingFee(customer.prefecture, subtotal);

    // 送料を line_item として追加
    if (shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: "jpy",
          product_data: {
            name: `送料（${customer.prefecture}）`,
            metadata: { type: "shipping" },
          },
          unit_amount: shippingFee,
        },
        quantity: 1,
      });
    }

    // 注文番号生成
    const orderNumber = `GC-${Date.now().toString(36).toUpperCase()}`;

    // Stripe Checkout Session 作成
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      customer_email: customer.email,
      metadata: {
        order_number: orderNumber,
        customer_name: customer.name,
        customer_phone: customer.phone ?? "",
        shipping_postal_code: customer.postalCode,
        shipping_prefecture: customer.prefecture,
        shipping_city: customer.city,
        shipping_address: customer.address,
        shipping_building: customer.building ?? "",
        items_json: JSON.stringify(
          items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))
        ),
      },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout`,
    });

    return NextResponse.json({ checkoutUrl: session.url });
  } catch (err) {
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "サーバーエラーが発生しました" }, { status: 500 });
  }
}
