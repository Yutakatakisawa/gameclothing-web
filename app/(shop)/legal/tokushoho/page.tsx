import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "特定商取引法に基づく表記 — game clothing ORIGINAL",
  description: "特定商取引法に基づく表記。販売事業者：株式会社REDEMPTION（屋号 game clothing）。",
};

const ROWS: { label: string; value: React.ReactNode }[] = [
  { label: "販売業者", value: "株式会社REDEMPTION" },
  { label: "屋号", value: "game clothing" },
  { label: "運営統括責任者", value: "熊谷 健吾（くまがい けんご）" },
  {
    label: "所在地",
    value: (
      <>
        〒020-0026<br />
        岩手県盛岡市開運橋通1-8
      </>
    ),
  },
  {
    label: "電話番号",
    value: (
      <>
        <a href="tel:01966568705" className="hover-underline">019-656-8705</a>
        <br />
        <span className="text-xs text-gray-400">FAX：019-656-8705</span>
      </>
    ),
  },
  {
    label: "電話受付時間",
    value: "毎日 11:00 〜 15:00（2営業日以内に返信／時間外のお問い合わせは翌営業日の受付）",
  },
  {
    label: "店舗営業時間",
    value: "11:00 〜 19:00（定休日：火曜日）",
  },
  {
    label: "メールアドレス",
    value: (
      <a href="mailto:gamek5@cosmos.ocn.ne.jp" className="hover-underline break-all">
        gamek5@cosmos.ocn.ne.jp
      </a>
    ),
  },
  {
    label: "販売URL",
    value: (
      <>
        <a href="https://gameclothing-web.vercel.app" className="hover-underline break-all">
          https://gameclothing-web.vercel.app
        </a>
        <br />
        <a
          href="https://www.rakuten.co.jp/gameclothing/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover-underline break-all"
        >
          https://www.rakuten.co.jp/gameclothing/
        </a>
      </>
    ),
  },
  {
    label: "販売価格",
    value:
      "各商品ページに表示の価格（消費税込み）。商品代金以外に下記の送料・手数料が必要となる場合がございます。",
  },
  {
    label: "商品代金以外の必要料金",
    value: (
      <>
        <p className="mb-2">【送料（税込）】地域別の宅配便配送料：</p>
        <ul className="ml-4 mb-3 space-y-1 list-disc list-inside text-xs">
          <li>北海道 / 東北 / 関東：540円</li>
          <li>信越：550円</li>
          <li>北陸 / 中部 / 関西：680円</li>
          <li>中国 / 四国 / 九州：690円</li>
          <li>沖縄：1,620円</li>
        </ul>
        <p className="mb-2">
          ※ 9,800円（税込）以上のご購入で送料無料（沖縄・離島を除く。離島は別途追加送料の場合あり）
        </p>
        <p className="mb-2">
          【メール便】全国一律 360円（1配送1点まで／代金引換不可／日時指定不可／送料無料対象外）
        </p>
        <p>【代金引換手数料】250円（楽天指定額面）</p>
      </>
    ),
  },
  {
    label: "注文方法",
    value:
      "本サイト上の注文フォームよりお申し込みください。受信後、自動返信メールを送信します。在庫・出荷可否を確認のうえ、改めてご注文確定のメールをお送りいたします。",
  },
  {
    label: "支払方法",
    value: (
      <ul className="space-y-1 list-disc list-inside">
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
    ),
  },
  {
    label: "支払時期",
    value: (
      <ul className="space-y-1 list-disc list-inside">
        <li>クレジットカード：ご注文確定時に決済</li>
        <li>代金引換：商品到着時にお支払い</li>
        <li>銀行振込：ご注文後7日以内にお振込み</li>
        <li>コンビニ・郵便局払い：所定の期限内にお支払い</li>
        <li>後払い決済：商品到着後、別途請求書に記載の期限内にお支払い</li>
      </ul>
    ),
  },
  {
    label: "商品の引渡時期",
    value: (
      <>
        <p className="mb-2">
          【クレジットカード・代金引換】ご注文確認後3営業日以内に発送
        </p>
        <p className="mb-2">
          【銀行振込・後払い決済】ご入金確認後3営業日以内に発送
        </p>
        <p className="mb-2">※ 土日祝日は発送業務をお休みしております。</p>
        <p className="mb-2">
          【お届け目安】発送から7日以内（離島・天候不順時を除く）
        </p>
        <p>
          【配達日時指定】ご利用可能（時間帯：午前 / 12-14時 / 14-16時 / 16-18時 / 18-21時）
        </p>
      </>
    ),
  },
  {
    label: "返品・交換について",
    value: (
      <>
        <p className="mb-3">
          【お客様都合による返品・交換】
          <br />
          商品到着後3日以内に
          <a href="/contact" className="hover-underline mx-1">お問い合わせ</a>
          よりご連絡ください。連絡後3日以内にご返送いただきます。
          未開封・未使用の商品に限ります。返送送料はお客様のご負担となります。
        </p>
        <p className="mb-3">
          【交換不可となるケース】
          <br />
          タグを取り外したもの／ご使用済み・洗濯済みのもの／香水・タバコ等の臭いが付着したもの
        </p>
        <p>
          【不良品・誤発送】
          <br />
          当店送料負担にて、交換または返金させていただきます。商品到着後3日以内に必ず事前にご連絡ください。
        </p>
      </>
    ),
  },
  {
    label: "海外発送",
    value:
      "EMSにて対応（Rakuten International Shipping Service 経由）。詳細はお問い合わせください。",
  },
  {
    label: "動作環境",
    value:
      "本サイトをご利用いただくにあたり、最新版の主要ブラウザ（Chrome / Safari / Edge / Firefox）の使用を推奨いたします。JavaScript および Cookie を有効にしてご利用ください。",
  },
];

export default function TokushohoPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            COMMERCIAL TRANSACTIONS ACT
          </p>
          <h1 className="text-3xl md:text-5xl tracking-tight font-medium leading-tight">
            特定商取引法に基づく表記
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[900px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="border border-black/10">
            {ROWS.map((row, idx) => (
              <div
                key={idx}
                className={`grid grid-cols-1 md:grid-cols-[220px_1fr] ${
                  idx !== ROWS.length - 1 ? "border-b border-black/10" : ""
                }`}
              >
                <div className="px-4 md:px-6 py-4 text-xs uppercase tracking-wider bg-gray-50 md:border-r border-b md:border-b-0 border-black/10 font-medium">
                  {row.label}
                </div>
                <div className="px-4 md:px-6 py-4 text-sm text-gray-700 leading-relaxed">
                  {row.value}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-8 leading-relaxed">
            ※ 上記の内容は予告なく変更することがあります。最新の情報は本ページにてご確認ください。
            最終更新日：2026年5月
          </p>
        </div>
      </section>
    </div>
  );
}
