import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ — game clothing ORIGINAL",
  description: "game clothing へのよくあるご質問。",
};

const FAQ_SECTIONS = [
  {
    title: "ご注文について",
    titleEn: "ORDERING",
    items: [
      {
        q: "注文後にキャンセルはできますか？",
        a: "発送準備に入る前であれば、キャンセル可能です。お早めに「お問い合わせ」よりご連絡ください。発送後のキャンセルはお受けできません。",
      },
      {
        q: "注文した商品の変更はできますか？",
        a: "発送準備前であれば、サイズ・色・数量の変更を承ります。お問い合わせよりご相談ください。",
      },
      {
        q: "領収書は発行されますか？",
        a: "ご注文確定後、自動で送信されるメールが領収書としてご利用いただけます。会社宛の正式な領収書が必要な場合は、お問い合わせよりご連絡ください。",
      },
    ],
  },
  {
    title: "配送について",
    titleEn: "SHIPPING",
    items: [
      {
        q: "送料はいくらですか？",
        a: "宅配便は地域別で 540〜690円（沖縄 1,620円）、メール便は全国一律 360円となります。9,800円（税込）以上のご購入で送料無料です（沖縄・離島・メール便は対象外）。詳細は「配送について」をご確認ください。",
      },
      {
        q: "配送日時の指定はできますか？",
        a: "宅配便の場合、午前 / 12-14時 / 14-16時 / 16-18時 / 18-21時の時間帯指定が可能です。メール便ではご指定いただけません。",
      },
      {
        q: "発送までどのくらいかかりますか？",
        a: "クレジットカード・代金引換はご注文確認後3営業日以内、銀行振込・後払い決済はご入金確認後3営業日以内に発送いたします。土日祝日は発送業務をお休みしております。",
      },
      {
        q: "海外への発送は可能ですか？",
        a: "EMS（Rakuten International Shipping Service 経由）にて対応しております。詳細は個別にお問い合わせください。",
      },
    ],
  },
  {
    title: "商品について",
    titleEn: "PRODUCTS",
    items: [
      {
        q: "サイズ感が分かりません。",
        a: "各商品ページに採寸表を掲載しております。普段お召しの服と比較してお選びください。ご不明な点はお問い合わせください。",
      },
      {
        q: "再入荷の予定はありますか？",
        a: "完売商品については、各商品ページに「再入荷リクエスト」ボタンを順次設置予定です。お急ぎの場合は店舗（盛岡）に直接お問い合わせください。",
      },
      {
        q: "オリジナル商品の制作・別注は可能ですか？",
        a: "数量や仕様によりお受けできる場合がございます。お問い合わせよりご相談ください。",
      },
    ],
  },
  {
    title: "返品・交換について",
    titleEn: "RETURNS",
    items: [
      {
        q: "返品はできますか？",
        a: "商品到着後3日以内にご連絡いただいた、未開封・未使用の商品に限り返品可能です。連絡後3日以内にご返送ください。返送送料はお客様負担となります。タグ取り・洗濯済・香水やタバコの臭いが付着したものは交換不可となりますのでご注意ください。詳細は「返品・交換」ページをご覧ください。",
      },
      {
        q: "サイズ違いの交換はできますか？",
        a: "在庫がある場合に限り対応可能です。一度返品手続きを取っていただき、改めてご注文ください。",
      },
      {
        q: "不良品が届いた場合は？",
        a: "誠に申し訳ございません。当店送料負担にて交換または返金させていただきます。商品到着後3日以内にお問い合わせよりご連絡ください。",
      },
    ],
  },
  {
    title: "店舗について",
    titleEn: "STORE",
    items: [
      {
        q: "実店舗はありますか？",
        a: "岩手県盛岡市開運橋通1-8（〒020-0026）に直営店がございます。営業時間 11:00〜19:00、火曜定休です。",
      },
      {
        q: "オンラインで在庫がない商品は店舗に在庫がありますか？",
        a: "店舗在庫を直接ご確認いただくのが確実です。TEL: 019-656-8705 までお電話にてお問い合わせください。",
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            FAQ
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            よくあるご質問
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="space-y-16">
            {FAQ_SECTIONS.map((section) => (
              <div key={section.titleEn}>
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
                  {section.titleEn}
                </p>
                <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-8">
                  {section.title}
                </h2>
                <div className="space-y-6">
                  {section.items.map((item, idx) => (
                    <details
                      key={idx}
                      className="group border-b border-black/10 pb-6 cursor-pointer"
                    >
                      <summary className="flex items-start justify-between gap-4 text-sm font-medium leading-relaxed list-none">
                        <span className="flex-1">Q. {item.q}</span>
                        <span className="text-gray-400 transition-transform group-open:rotate-45 text-lg leading-none">+</span>
                      </summary>
                      <p className="text-sm text-gray-600 leading-relaxed mt-4 pl-4 border-l-2 border-black/20">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            ))}

            <div className="border-t border-black/10 pt-12 text-center">
              <p className="text-sm text-gray-600 mb-6">
                解決しないご質問がございましたら、お気軽にお問い合わせください。
              </p>
              <a
                href="/contact"
                className="inline-block text-xs uppercase tracking-widest border-b border-black pb-1 hover:opacity-60 transition-opacity"
              >
                CONTACT US →
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
