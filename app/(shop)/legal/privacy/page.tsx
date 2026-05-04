import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー — game clothing ORIGINAL",
  description: "game clothing のプライバシーポリシー。",
};

export default function PrivacyPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            PRIVACY POLICY
          </p>
          <h1 className="text-3xl md:text-5xl tracking-tight font-medium leading-tight">
            プライバシーポリシー
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 prose-style">
          <p className="text-sm text-gray-600 leading-relaxed mb-12">
            game clothing（以下、「当店」）は、お客様の個人情報を適切に取り扱い、保護することを社会的責務と認識し、
            個人情報保護法および関連法令を遵守し、本プライバシーポリシーに基づいて個人情報を取り扱います。
          </p>

          <Section number="01" title="個人情報の定義">
            <p>
              本ポリシーにおいて「個人情報」とは、個人情報保護法第2条第1項に定める個人情報、
              すなわち氏名、住所、電話番号、メールアドレスなど、特定の個人を識別できる情報を指します。
            </p>
          </Section>

          <Section number="02" title="収集する情報">
            <ul className="list-disc list-inside space-y-2">
              <li>氏名・住所・電話番号・メールアドレス</li>
              <li>クレジットカード情報（決済代行会社 Stripe にて処理。当店サーバーには保存されません）</li>
              <li>ご注文・購入履歴</li>
              <li>お問い合わせ内容</li>
              <li>アクセスログ（IPアドレス、ブラウザ情報、Cookie 等）</li>
            </ul>
          </Section>

          <Section number="03" title="個人情報の利用目的">
            <ul className="list-disc list-inside space-y-2">
              <li>商品の発送および代金決済のため</li>
              <li>ご注文・お問い合わせへのご対応</li>
              <li>新商品・キャンペーン等のご案内（事前に同意いただいた場合のみ）</li>
              <li>サービス品質向上のための統計分析</li>
              <li>不正利用の防止</li>
            </ul>
          </Section>

          <Section number="04" title="第三者への提供">
            <p className="mb-3">
              当店は、以下の場合を除き、お客様の同意なく個人情報を第三者に提供することはありません。
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>商品配送のため、配送業者に住所・氏名・電話番号を提供する場合</li>
              <li>クレジットカード決済処理のため、決済代行会社に必要な情報を提供する場合</li>
              <li>法令に基づき開示が求められた場合</li>
              <li>人の生命、身体または財産の保護のために必要な場合</li>
            </ul>
          </Section>

          <Section number="05" title="Cookie および解析ツールについて">
            <p className="mb-3">
              本サイトは、サービス改善のため Cookie および類似技術を使用しています。
              また、Google Analytics などの解析ツールを使用してアクセス情報を収集する場合がございます。
              これらの情報は匿名化されており、個人を特定するものではありません。
            </p>
            <p>
              Cookie の使用を希望されない場合、お使いのブラウザ設定にて無効化することができますが、
              一部機能がご利用いただけなくなる可能性があります。
            </p>
          </Section>

          <Section number="06" title="安全管理措置">
            <p>
              当店は、お客様の個人情報を正確かつ最新の状態に保ち、不正アクセス・改ざん・漏えい・滅失等から
              保護するため、合理的な安全管理措置を講じます。
            </p>
          </Section>

          <Section number="07" title="個人情報の開示・訂正・削除">
            <p>
              お客様ご本人からの個人情報の開示・訂正・削除のご依頼は、本人確認のうえ、
              <a href="/contact" className="hover-underline mx-1">お問い合わせ</a>
              よりお手続きいたします。
            </p>
          </Section>

          <Section number="08" title="本ポリシーの改定">
            <p>
              当店は、法令の変更やサービス内容の変更等に応じて、本プライバシーポリシーを改定することがあります。
              改定した場合、本ページにて最新の内容を公開します。
            </p>
          </Section>

          <Section number="09" title="お問い合わせ窓口">
            <p>
              個人情報の取り扱いに関するご質問・ご要望は、以下までご連絡ください。
            </p>
            <div className="mt-4 text-sm space-y-1">
              <p className="font-medium">株式会社REDEMPTION（game clothing）</p>
              <p>〒020-0026 岩手県盛岡市開運橋通1-8</p>
              <p>
                TEL：
                <a href="tel:01966568705" className="hover-underline">
                  019-656-8705
                </a>
              </p>
              <p>
                EMAIL：
                <a
                  href="mailto:gamek5@cosmos.ocn.ne.jp"
                  className="hover-underline break-all"
                >
                  gamek5@cosmos.ocn.ne.jp
                </a>
              </p>
              <p className="text-xs text-gray-500 pt-2">
                受付：毎日 11:00 〜 15:00（2営業日以内に返信）
              </p>
            </div>
          </Section>

          <p className="text-xs text-gray-400 mt-12 leading-relaxed">
            最終更新日：2026年5月
          </p>
        </div>
      </section>
    </div>
  );
}

function Section({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-12">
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
