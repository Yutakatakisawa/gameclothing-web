import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "配送について — game clothing ORIGINAL",
  description: "game clothing の配送方法・送料・お届け日数についてご案内します。9,800円以上のご購入で送料無料。",
};

const REGIONAL_FEES: { region: string; areas?: string; fee: string }[] = [
  { region: "北海道", fee: "540円" },
  { region: "東北", areas: "青森・秋田・岩手・宮城・山形・福島", fee: "540円" },
  { region: "関東", areas: "東京・神奈川・千葉・埼玉・茨城・栃木・群馬", fee: "540円" },
  { region: "信越", areas: "新潟・長野", fee: "550円" },
  { region: "北陸", areas: "富山・石川・福井", fee: "680円" },
  { region: "中部", areas: "静岡・愛知・岐阜・三重・山梨", fee: "680円" },
  { region: "関西", areas: "大阪・京都・兵庫・奈良・滋賀・和歌山", fee: "680円" },
  { region: "中国", areas: "鳥取・島根・岡山・広島・山口", fee: "690円" },
  { region: "四国", areas: "徳島・香川・愛媛・高知", fee: "690円" },
  { region: "九州", areas: "福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島", fee: "690円" },
  { region: "沖縄", fee: "1,620円" },
];

export default function ShippingPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            SHIPPING
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            配送について
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[900px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="space-y-16">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                01 / 配送方法
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                SHIPPING METHOD
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                <strong>宅配便</strong>または<strong>メール便</strong>からお選びいただけます。
                配送伝票の追跡番号は、商品発送時に登録メールアドレス宛にお知らせいたします。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                02 / 宅配便 送料一覧（税込）
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                SHIPPING FEES BY REGION
              </h2>
              <div className="border border-black/10">
                <div className="grid grid-cols-[120px_1fr_100px] border-b border-black/10 bg-gray-50">
                  <div className="px-4 py-3 text-xs uppercase tracking-wider border-r border-black/10">地域</div>
                  <div className="px-4 py-3 text-xs uppercase tracking-wider border-r border-black/10">対象都道府県</div>
                  <div className="px-4 py-3 text-xs uppercase tracking-wider text-right">送料</div>
                </div>
                {REGIONAL_FEES.map((row, idx) => (
                  <div
                    key={row.region}
                    className={`grid grid-cols-[120px_1fr_100px] ${
                      idx !== REGIONAL_FEES.length - 1 ? "border-b border-black/10" : ""
                    }`}
                  >
                    <div className="px-4 py-3 text-sm font-medium border-r border-black/10">
                      {row.region}
                    </div>
                    <div className="px-4 py-3 text-xs text-gray-600 border-r border-black/10 leading-relaxed">
                      {row.areas ?? "—"}
                    </div>
                    <div className="px-4 py-3 text-sm text-right">{row.fee}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mt-3">
                ※ 岩手県内（本店所在地）への配送料につきましては、別途運用となる場合がございます。詳細はお問い合わせください。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                03 / 送料無料
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                FREE SHIPPING
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                ご注文金額が <strong>9,800円（税込）以上</strong> で送料無料となります。
              </p>
              <p className="text-xs text-gray-500 leading-relaxed">
                ※ 沖縄・離島は送料無料の対象外となります。離島は別途追加送料が発生する場合がございます。
                また、メール便配送は送料無料の対象外です。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                04 / メール便
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                MAIL DELIVERY
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                全国一律 <strong>360円</strong>（1配送につき1点まで）
              </p>
              <ul className="text-xs text-gray-500 leading-relaxed space-y-1 list-disc list-inside">
                <li>9,800円以上のご購入でも送料無料の対象外となります</li>
                <li>代金引換はご利用いただけません</li>
                <li>配達日時のご指定はできません</li>
                <li>追跡可能、ポスト投函でのお届けです</li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                05 / 発送・お届け
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                DELIVERY TIME
              </h2>
              <ul className="text-sm text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
                <li>クレジットカード・代金引換：ご注文確認後 <strong>3営業日以内</strong> に発送</li>
                <li>銀行振込・後払い決済：ご入金確認後 <strong>3営業日以内</strong> に発送</li>
                <li>発送からお届けまで：<strong>7日以内</strong>（離島・天候不順時を除く）</li>
                <li>土日祝日は発送業務をお休みしております</li>
              </ul>
              <p className="text-sm text-gray-600 leading-relaxed mt-4">
                <strong>配達日時指定</strong>が可能です（時間帯：午前 / 12-14時 / 14-16時 / 16-18時 / 18-21時）。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                06 / お支払い方法
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                PAYMENT METHODS
              </h2>
              <ul className="text-sm text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
                <li>クレジットカード（VISA / MASTER / JCB / Diners / AMEX）</li>
                <li>銀行振込</li>
                <li>代金引換（手数料 250円）</li>
                <li>コンビニ・郵便局払い</li>
                <li>Apple Pay</li>
                <li>ネットバンキング決済</li>
                <li>電子マネー（楽天ペイ系）</li>
                <li>PayPal</li>
                <li>後払い決済（54,000円以下、法人不可）</li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                07 / 海外配送
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                INTERNATIONAL SHIPPING
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                EMS（Rakuten International Shipping Service 経由）にて対応しております。
                海外発送をご希望の方は、お手数ですが
                <a href="/contact" className="hover-underline mx-1">お問い合わせ</a>
                よりご相談ください。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
