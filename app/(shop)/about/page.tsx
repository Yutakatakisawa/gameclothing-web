import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ABOUT — game clothing ORIGINAL",
  description: "2003年岩手県盛岡市創業。ヒップホップと音楽カルチャーに根ざしたストリートウェアブランド。",
};

export default function AboutPage() {
  return (
    <div className="pt-[60px]">
      {/* ヒーロー */}
      <section className="bg-black text-white py-24 md:py-32">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-8">
            ABOUT
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight mb-8">
            GAME<br />CLOTHING
          </h1>
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400">
            FROM MORIOKA, SINCE 2003.
          </p>
        </div>
      </section>

      {/* ストーリー */}
      <section className="py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="space-y-12">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                OUR STORY
              </p>
              <p className="text-lg md:text-xl leading-relaxed tracking-tight">
                2003年、岩手県盛岡市。ヒップホップと音楽カルチャーに
                どっぷり浸かった仲間が集まって、GAME CLOTHING は生まれました。
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 leading-relaxed">
                東北の寒さに耐えるヘビーウェイトの生地。地元のスポーツカルチャーに
                ルーツを持つコーチジャケットやバーシティ。遊び心のあるグラフィック。
                全てのプロダクトに、盛岡で育った僕たちのカルチャーが詰まっています。
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 leading-relaxed">
                GAMESON、Mr.G、TRACK CLUB、HEJIRUMAJIRU —
                それぞれのシリーズには、それぞれのストーリーがあります。
                23年目を迎えた今も、盛岡から世界に向けて発信し続けます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* バリュー */}
      <section className="bg-gray-50 py-24">
        <div className="max-w-[1200px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-16">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                01
              </p>
              <h3 className="text-sm uppercase tracking-wider font-medium mb-3">
                LOCAL ROOTS
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                盛岡で生まれ、盛岡で作り続ける。地元のカルチャーが
                デザインの源泉です。
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                02
              </p>
              <h3 className="text-sm uppercase tracking-wider font-medium mb-3">
                QUALITY FIRST
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                東北の気候に耐える素材選び。長く着られるものだけを作ります。
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                03
              </p>
              <h3 className="text-sm uppercase tracking-wider font-medium mb-3">
                MUSIC & CULTURE
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                ヒップホップ、スケート、スポーツ。カルチャーの交差点に
                立ち続けます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-xs uppercase tracking-widest text-gray-400 mb-8">
            EXPLORE THE COLLECTION
          </p>
          <a
            href="/products"
            className="inline-block text-xs uppercase tracking-widest border-b border-black pb-1 hover:opacity-60 transition-opacity"
          >
            SHOP NOW →
          </a>
        </div>
      </section>
    </div>
  );
}
