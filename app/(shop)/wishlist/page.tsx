import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "WISHLIST — game clothing ORIGINAL",
  description: "お気に入り商品リスト。",
};

export default function WishlistPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            WISHLIST
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            お気に入り
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-sm text-gray-600 leading-relaxed mb-3">
            お気に入りに追加した商品はこちらに表示されます。
          </p>
          <p className="text-xs text-gray-400 mb-12">
            ※ お気に入り機能は現在準備中です。
          </p>
          <Link
            href="/products"
            className="inline-block text-xs uppercase tracking-widest border-b border-black pb-1 hover:opacity-60 transition-opacity"
          >
            SHOP NOW →
          </Link>
        </div>
      </section>
    </div>
  );
}
