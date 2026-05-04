import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "お問い合わせ — game clothing ORIGINAL",
  description: "game clothing へのお問い合わせはこちらから。岩手県盛岡市開運橋通の店舗営業時間・電話・メールでのご連絡先のご案内。",
};

export default function ContactPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            CONTACT
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            お問い合わせ
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 mb-16">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                STORE / 実店舗
              </p>
              <p className="text-sm font-medium uppercase tracking-wider mb-1">
                GAME CLOTHING
              </p>
              <p className="text-xs text-gray-500 mb-3">株式会社REDEMPTION</p>
              <p className="text-sm text-gray-600 leading-relaxed">
                〒020-0026<br />
                岩手県盛岡市開運橋通1-8
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mt-4">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">店舗営業時間</span>
                11:00 〜 19:00
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mt-3">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">定休日</span>
                火曜日
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                ONLINE / オンライン
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">EMAIL</span>
                <a
                  href="mailto:gamek5@cosmos.ocn.ne.jp"
                  className="hover-underline break-all"
                >
                  gamek5@cosmos.ocn.ne.jp
                </a>
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">TEL / FAX</span>
                <a href="tel:01966568705" className="hover-underline">
                  019-656-8705
                </a>
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">問い合わせ受付時間</span>
                毎日 11:00 〜 15:00<br />
                <span className="text-xs text-gray-400">※2営業日以内に返信いたします</span><br />
                <span className="text-xs text-gray-400">※時間外のお問い合わせは翌営業日の受付となります</span>
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mt-6">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">INSTAGRAM</span>
                <a
                  href="https://www.instagram.com/gameclothing019/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover-underline"
                >
                  @gameclothing019
                </a>
              </p>
              <p className="text-sm text-gray-600 leading-relaxed mt-3">
                <span className="text-gray-400 uppercase tracking-wider text-xs block mb-1">楽天市場店</span>
                <a
                  href="https://www.rakuten.co.jp/gameclothing/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover-underline"
                >
                  rakuten.co.jp/gameclothing
                </a>
              </p>
            </div>
          </div>

          <div className="border-t border-black/10 pt-12">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
              MESSAGE FORM
            </p>
            <form className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-wider mb-2">
                  お名前 <span className="text-gray-400">/ NAME</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider mb-2">
                  メールアドレス <span className="text-gray-400">/ EMAIL</span>
                </label>
                <input
                  type="email"
                  required
                  className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider mb-2">
                  件名 <span className="text-gray-400">/ SUBJECT</span>
                </label>
                <input
                  type="text"
                  className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider mb-2">
                  メッセージ <span className="text-gray-400">/ MESSAGE</span>
                </label>
                <textarea
                  rows={6}
                  required
                  className="w-full border border-black/20 px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
                />
              </div>
              <button
                type="submit"
                disabled
                className="bg-black text-white text-xs uppercase tracking-widest px-8 py-4 hover:opacity-80 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                送信する → SEND
              </button>
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">
                ※ フォーム送信機能は現在準備中です。お急ぎの方は
                <a href="mailto:gamek5@cosmos.ocn.ne.jp" className="hover-underline mx-1">
                  gamek5@cosmos.ocn.ne.jp
                </a>
                までメールでお問い合わせください。
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
