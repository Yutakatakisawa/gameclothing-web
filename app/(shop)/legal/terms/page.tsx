import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "利用規約 — game clothing ORIGINAL",
  description: "game clothing の利用規約。",
};

export default function TermsPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            TERMS OF USE
          </p>
          <h1 className="text-3xl md:text-5xl tracking-tight font-medium leading-tight">
            利用規約
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <p className="text-sm text-gray-600 leading-relaxed mb-12">
            この利用規約（以下、「本規約」）は、game clothing（以下、「当店」）が運営する本ウェブサイト
            （以下、「本サイト」）の利用条件を定めるものです。本サイトをご利用いただくお客様（以下、「ユーザー」）には、
            本規約に同意いただいたものとみなします。
          </p>

          <Article number="第1条" title="適用">
            <p>
              本規約は、ユーザーと当店との間の本サイトの利用に関わる一切の関係に適用されます。
              当店が別途定める個別規定がある場合は、本規約に優先して適用されます。
            </p>
          </Article>

          <Article number="第2条" title="利用登録">
            <ol className="list-decimal list-inside space-y-2">
              <li>
                本サイトのご利用にあたり、お客様は当店の定める方法により利用登録を行うことができます。
              </li>
              <li>
                当店は、利用登録の申請者に以下の事由があると判断した場合、利用登録を承認しないことがあります。
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1 text-gray-500">
                  <li>虚偽の事項を申告したとき</li>
                  <li>本規約に違反したことがある者からの申請であるとき</li>
                  <li>その他、当店が利用登録を相当でないと判断したとき</li>
                </ul>
              </li>
            </ol>
          </Article>

          <Article number="第3条" title="アカウント情報の管理">
            <p>
              ユーザーは、自らのアカウント情報を適切に管理する責任を負います。
              アカウント情報を第三者に譲渡・貸与・共用することはできません。
              アカウント情報の管理不十分により生じた損害について、当店は一切の責任を負いません。
            </p>
          </Article>

          <Article number="第4条" title="禁止事項">
            <p className="mb-3">ユーザーは、以下の行為を行ってはなりません。</p>
            <ol className="list-decimal list-inside space-y-2">
              <li>法令または公序良俗に違反する行為</li>
              <li>犯罪行為に関連する行為</li>
              <li>当店、他のユーザー、第三者の権利・利益を侵害する行為</li>
              <li>本サイトのサーバーやネットワークの機能を妨害する行為</li>
              <li>本サイトを不正に利用する行為（不正アクセス、リバースエンジニアリング等）</li>
              <li>営利目的で本サイトを利用する行為（当店が認めたものを除く）</li>
              <li>商品の転売を目的とした購入行為</li>
              <li>その他、当店が不適切と判断する行為</li>
            </ol>
          </Article>

          <Article number="第5条" title="本サイトの提供の停止等">
            <p>
              当店は、システム保守・天災・通信回線障害・その他やむを得ない事由により、
              事前の通知なく本サイトの全部または一部の提供を停止または中断することがあります。
              これによりユーザーまたは第三者に生じた損害について、当店は一切の責任を負いません。
            </p>
          </Article>

          <Article number="第6条" title="商品の販売">
            <ol className="list-decimal list-inside space-y-2">
              <li>
                商品の販売は、当店所定の手続きに従って行われるものとします。
              </li>
              <li>
                商品の所有権は、お客様への商品の引渡し時点で移転するものとします。
              </li>
              <li>
                在庫切れ・誤表示等の理由により、ご注文をお受けできない場合があります。
              </li>
            </ol>
          </Article>

          <Article number="第7条" title="返品・交換">
            <p>
              商品の返品・交換については、別途定める
              <a href="/returns" className="hover-underline mx-1">「返品・交換」</a>
              および
              <a href="/legal/tokushoho" className="hover-underline mx-1">「特定商取引法に基づく表記」</a>
              に従うものとします。
            </p>
          </Article>

          <Article number="第8条" title="知的財産権">
            <p>
              本サイトに掲載されている文章・画像・ロゴ・商品デザイン等のすべての著作権・商標権その他の知的財産権は、
              当店または正当な権利者に帰属します。ユーザーは、当店の事前の書面による同意なく、これらを複製、転載、改変、
              頒布、送信、譲渡、貸与、翻訳、翻案等することはできません。
            </p>
          </Article>

          <Article number="第9条" title="免責事項">
            <ol className="list-decimal list-inside space-y-2">
              <li>
                当店は、本サイトに掲載される情報の正確性・最新性を保証するものではありません。
              </li>
              <li>
                当店は、本サイトの利用に起因してユーザーに生じたあらゆる損害について、当店の故意または重過失による場合を除き、
                一切の責任を負いません。
              </li>
              <li>
                当店は、本サイトに関連してユーザーと他のユーザーまたは第三者との間で生じた取引・連絡・紛争等について、
                一切の責任を負いません。
              </li>
            </ol>
          </Article>

          <Article number="第10条" title="規約の変更">
            <p>
              当店は、必要と判断した場合、本規約を予告なく変更することができるものとします。
              変更後の本規約は、本サイト上に掲載した時点から効力を生じるものとします。
            </p>
          </Article>

          <Article number="第11条" title="準拠法・管轄裁判所">
            <p>
              本規約の解釈にあたっては、日本法を準拠法とします。
              本サイトに関して紛争が生じた場合には、当店所在地を管轄する裁判所を専属的合意管轄裁判所とします。
            </p>
          </Article>

          <p className="text-xs text-gray-400 mt-12 leading-relaxed">
            最終更新日：2026年5月
          </p>
        </div>
      </section>
    </div>
  );
}

function Article({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-10">
      <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
        {number}
      </p>
      <h2 className="text-lg md:text-xl tracking-tight font-medium mb-4">
        {title}
      </h2>
      <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
    </div>
  );
}
