"use client";

/**
 * チェックアウトページ
 * 配送先情報入力 → 送料計算 → Stripe 決済
 */
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/cart/store";
import { calcShippingFee, FREE_SHIPPING_THRESHOLD_JPY, PREFECTURES } from "@/lib/shipping";
import Link from "next/link";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // フォーム
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [prefecture, setPrefecture] = useState("岩手県");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [building, setBuilding] = useState("");

  const shippingFee = useMemo(
    () => calcShippingFee(prefecture, subtotal),
    [prefecture, subtotal]
  );
  const total = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div className="pt-[60px]">
        <div className="max-w-[600px] mx-auto px-4 py-24 text-center">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-6">
            YOUR CART IS EMPTY
          </p>
          <Link
            href="/products"
            className="text-xs uppercase tracking-widest underline underline-offset-4"
          >
            SHOP NOW
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          customer: {
            name,
            email,
            phone: phone || null,
            postalCode,
            prefecture,
            city,
            address,
            building: building || null,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "注文に失敗しました");
        return;
      }

      // Stripe Checkout にリダイレクト
      if (data.checkoutUrl) {
        clearCart();
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setError("通信エラーが発生しました。もう一度お試しください。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="pt-[60px]">
      <div className="max-w-[1000px] mx-auto px-4 md:px-8 lg:px-12 py-12">
        <h1 className="text-3xl tracking-tight font-medium uppercase mb-8">
          CHECKOUT
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col md:flex-row gap-12 md:gap-16">
            {/* 左: フォーム */}
            <div className="flex-1 space-y-6">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                SHIPPING INFORMATION
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="お名前 *" value={name} onChange={setName} required />
                <InputField label="メールアドレス *" type="email" value={email} onChange={setEmail} required />
                <InputField label="電話番号" type="tel" value={phone} onChange={setPhone} />
                <InputField label="郵便番号 *" value={postalCode} onChange={setPostalCode} required placeholder="000-0000" />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gray-400 mb-1">
                  都道府県 *
                </label>
                <select
                  value={prefecture}
                  onChange={(e) => setPrefecture(e.target.value)}
                  className="w-full border border-black/20 px-3 py-3 text-sm bg-white focus:outline-none focus:border-black"
                  required
                >
                  {PREFECTURES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <InputField label="市区町村 *" value={city} onChange={setCity} required placeholder="盛岡市" />
              <InputField label="番地 *" value={address} onChange={setAddress} required placeholder="中央通1-2-3" />
              <InputField label="建物名・部屋番号" value={building} onChange={setBuilding} placeholder="○○ビル 301" />

              {error && (
                <div className="bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>

            {/* 右: 注文サマリー */}
            <div className="w-full md:w-[360px] md:sticky md:top-[80px] md:self-start">
              <div className="bg-gray-50 p-6">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                  ORDER SUMMARY
                </p>

                <ul className="space-y-3 mb-6">
                  {items.map((item) => (
                    <li key={item.variantId} className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs uppercase tracking-wider truncate">
                          {item.productName}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {item.variantLabel} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-xs tabular-nums flex-shrink-0">
                        ¥{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-black/10 pt-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="uppercase tracking-wider text-gray-500">SUBTOTAL</span>
                    <span className="tabular-nums">¥{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="uppercase tracking-wider text-gray-500">SHIPPING</span>
                    <span className="tabular-nums">
                      {shippingFee === 0 ? "FREE" : `¥${shippingFee.toLocaleString()}`}
                    </span>
                  </div>
                  {shippingFee > 0 && (
                    <p className="text-[10px] text-gray-400">
                      ¥{FREE_SHIPPING_THRESHOLD_JPY.toLocaleString()} 以上で送料無料
                    </p>
                  )}
                  <div className="flex justify-between text-sm font-medium pt-2 border-t border-black/10">
                    <span className="uppercase tracking-wider">TOTAL</span>
                    <span className="tabular-nums">¥{total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full mt-6 py-4 text-xs uppercase tracking-widest font-medium transition-colors ${
                    loading
                      ? "bg-gray-300 text-gray-500 cursor-wait"
                      : "bg-black text-white hover:bg-gray-900"
                  }`}
                >
                  {loading ? "PROCESSING..." : "PROCEED TO PAYMENT"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-widest text-gray-400 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full border border-black/20 px-3 py-3 text-sm focus:outline-none focus:border-black"
      />
    </div>
  );
}
