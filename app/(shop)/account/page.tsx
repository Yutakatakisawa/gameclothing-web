import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ACCOUNT — game clothing ORIGINAL",
  description: "アカウント情報・購入履歴の確認はこちら。",
};

export default function AccountPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            ACCOUNT
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            アカウント
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[600px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="border border-black/10 p-8 md:p-12 text-center">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-6">
              SIGN IN
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-8">
              ログイン機能は現在準備中です。
              <br />
              ご注文・お問い合わせは、ゲスト購入またはお問い合わせフォームからご利用いただけます。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="inline-block text-xs uppercase tracking-widest border border-black px-8 py-3 hover:bg-black hover:text-white transition-colors"
              >
                SHOP NOW
              </Link>
              <Link
                href="/contact"
                className="inline-block text-xs uppercase tracking-widest border border-black/20 px-8 py-3 hover:border-black transition-colors"
              >
                CONTACT
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
