"use client";

/**
 * カートページ（フルページ版）
 * CartDrawer のフルページ表示。チェックアウトへ遷移するボタン。
 */
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/cart/store";

export default function CartPage() {
  const { items, subtotal, removeItem, updateQuantity } = useCartStore();

  return (
    <div className="pt-[60px]">
      <div className="max-w-[1000px] mx-auto px-4 md:px-8 lg:px-12 py-12">
        <h1 className="text-3xl md:text-4xl tracking-tight font-medium uppercase mb-8">
          CART
        </h1>

        {items.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-6">
              YOUR CART IS EMPTY
            </p>
            <Link
              href="/products"
              className="text-xs uppercase tracking-widest underline underline-offset-4 hover:opacity-60 transition-opacity"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <>
            {/* ヘッダー（PC） */}
            <div className="hidden md:grid grid-cols-[1fr_120px_120px_60px] gap-4 pb-4 border-b border-black/10 text-[10px] uppercase tracking-widest text-gray-400">
              <span>PRODUCT</span>
              <span className="text-center">QUANTITY</span>
              <span className="text-right">TOTAL</span>
              <span />
            </div>

            {/* アイテム */}
            <ul className="divide-y divide-black/10">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="py-6 grid grid-cols-[80px_1fr] md:grid-cols-[1fr_120px_120px_60px] gap-4 items-center"
                >
                  {/* 商品情報 */}
                  <div className="flex gap-4 col-span-1 md:col-span-1">
                    <Link href={`/products/${item.slug}`} className="flex-shrink-0">
                      <div className="w-20 h-20 bg-gray-100 relative overflow-hidden">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        )}
                      </div>
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="text-xs uppercase tracking-wider hover:opacity-60 transition-opacity line-clamp-2"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-wider">
                        {item.variantLabel}
                      </p>
                      <p className="text-xs mt-1 tabular-nums">
                        ¥{item.price.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* 数量 */}
                  <div className="flex items-center justify-center">
                    <div className="flex items-center border border-black/20">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                      >
                        ＋
                      </button>
                    </div>
                  </div>

                  {/* 小計 */}
                  <p className="text-xs tabular-nums text-right">
                    ¥{(item.price * item.quantity).toLocaleString()}
                  </p>

                  {/* 削除 */}
                  <button
                    onClick={() => removeItem(item.variantId)}
                    className="text-[10px] uppercase tracking-wider text-gray-400 hover:text-black transition-colors text-right"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            {/* フッター */}
            <div className="border-t border-black/10 pt-8 flex flex-col items-end gap-4">
              <div className="flex items-center gap-8">
                <span className="text-xs uppercase tracking-widest">SUBTOTAL</span>
                <span className="text-lg tabular-nums font-medium">
                  ¥{subtotal.toLocaleString()}
                </span>
              </div>
              <p className="text-[10px] text-gray-400">
                送料は次のステップで計算されます
              </p>
              <Link
                href="/checkout"
                className="bg-black text-white text-xs uppercase tracking-widest px-12 py-4 hover:bg-gray-900 transition-colors"
              >
                CHECKOUT
              </Link>
              <Link
                href="/products"
                className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition-colors underline underline-offset-4"
              >
                CONTINUE SHOPPING
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
