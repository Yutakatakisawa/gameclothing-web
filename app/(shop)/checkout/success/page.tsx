"use client";

/**
 * チェックアウト成功ページ
 * Stripe Checkout からリダイレクトされた後に表示される。
 */
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="pt-[60px]">
      <div className="max-w-[600px] mx-auto px-4 py-24 text-center">
        <div className="mb-8">
          <div className="w-16 h-16 mx-auto mb-6 border-2 border-black flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-3xl tracking-tight font-medium uppercase mb-4">
            ORDER CONFIRMED
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            ご注文ありがとうございます。<br />
            確認メールをお送りしました。
          </p>
        </div>

        {sessionId && (
          <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-8">
            SESSION: {sessionId.slice(-12)}
          </p>
        )}

        <div className="space-y-4">
          <Link
            href="/products"
            className="block w-full bg-black text-white text-xs uppercase tracking-widest py-4 hover:bg-gray-900 transition-colors"
          >
            CONTINUE SHOPPING
          </Link>
          <Link
            href="/"
            className="block text-xs uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
          >
            BACK TO HOME
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-[60px]">
          <div className="max-w-[600px] mx-auto px-4 py-24 text-center">
            <p className="text-xs uppercase tracking-widest text-gray-400">Loading...</p>
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
