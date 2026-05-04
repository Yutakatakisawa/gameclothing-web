"use client";

/**
 * カートドロワー
 * 右からスライドインするオーバーレイ式。
 */
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/cart/store";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, removeItem, updateQuantity } = useCartStore();

  return (
    <div
      className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-white z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* ヘッダー */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-black/10">
        <h2 className="text-xs uppercase tracking-widest font-medium">
          CART ({items.reduce((sum, i) => sum + i.quantity, 0)})
        </h2>
        <button
          onClick={onClose}
          className="text-xs uppercase tracking-widest hover:opacity-60 transition-opacity"
          aria-label="カートを閉じる"
        >
          ×
        </button>
      </div>

      {/* アイテムリスト */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {items.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-6">
            <p className="text-xs uppercase tracking-widest text-gray-400">
              YOUR CART IS EMPTY
            </p>
            <Link
              href="/products"
              onClick={onClose}
              className="text-xs uppercase tracking-widest underline underline-offset-4 hover:opacity-60 transition-opacity"
            >
              SHOP NOW
            </Link>
          </div>
        ) : (
          <ul className="space-y-6">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-4">
                {/* 商品画像 */}
                <Link
                  href={`/products/${item.slug}`}
                  onClick={onClose}
                  className="block flex-shrink-0"
                >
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

                {/* 商品情報 */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={onClose}
                    className="block text-xs uppercase tracking-wider truncate hover:opacity-60 transition-opacity"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5 uppercase tracking-wider">
                    {item.variantLabel}
                  </p>
                  <p className="text-xs mt-1 tabular-nums">
                    ¥{item.price.toLocaleString()}
                  </p>

                  {/* 数量・削除 */}
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center border border-black/20">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                        aria-label="数量を減らす"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-xs hover:bg-black hover:text-white transition-colors"
                        aria-label="数量を増やす"
                      >
                        ＋
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="text-[10px] uppercase tracking-wider text-gray-400 hover:text-black transition-colors"
                    >
                      REMOVE
                    </button>
                  </div>
                </div>

                {/* 小計 */}
                <p className="text-xs tabular-nums flex-shrink-0">
                  ¥{(item.price * item.quantity).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* フッター: 合計 + チェックアウトボタン */}
      {items.length > 0 && (
        <div className="px-6 py-6 border-t border-black/10 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs uppercase tracking-widest">SUBTOTAL</span>
            <span className="text-sm tabular-nums font-medium">
              ¥{subtotal.toLocaleString()}
            </span>
          </div>
          <p className="text-[10px] text-gray-400">
            送料は次のステップで計算されます
          </p>
          <Link
            href="/checkout"
            onClick={onClose}
            className="block w-full bg-black text-white text-xs uppercase tracking-widest text-center py-4 hover:bg-gray-900 transition-colors"
          >
            CHECKOUT
          </Link>
        </div>
      )}
    </div>
  );
}
