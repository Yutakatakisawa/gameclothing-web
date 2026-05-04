import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "返品・交換 — game clothing ORIGINAL",
  description: "game clothing の返品・交換ポリシーについてご案内します。",
};

export default function ReturnsPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            RETURNS &amp; EXCHANGES
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            返品・交換
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="space-y-16">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                01 / 返品ポリシー
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                RETURN POLICY
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                商品到着後 <strong>3日以内</strong> に
                <a href="/contact" className="hover-underline mx-1">お問い合わせ</a>
                からご連絡ください。連絡後 <strong>3日以内</strong> にご返送いただきます。
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                <strong>未開封・未使用</strong>の商品のみ、返品をお受けいたします。
                返送送料はお客様のご負担となります。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                02 / 返品をお受けできないケース
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                NON-RETURNABLE
              </h2>
              <ul className="text-sm text-gray-600 leading-relaxed space-y-2 list-disc list-inside">
                <li>商品到着から4日以上経過したもの</li>
                <li>ご使用済み・洗濯済みの商品（試着を含む）</li>
                <li>タグを取り外した商品</li>
                <li>香水・タバコ等の臭いが付着した商品</li>
                <li>お客様都合による汚損・破損のある商品</li>
                <li>セール・アウトレット商品</li>
                <li>受注生産・別注品</li>
                <li>下着・水着・アクセサリーなど衛生上問題のある商品</li>
              </ul>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                03 / 不良品・誤発送の場合
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                DEFECTIVE / WRONG ITEMS
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                商品に不良があった場合、または当店が誤った商品をお届けした場合は、
                送料当店負担にて交換または返金させていただきます。
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                <strong>商品到着後 3日以内</strong> に、必ず事前に
                <a href="/contact" className="hover-underline mx-1">お問い合わせ</a>
                からご連絡ください。事前連絡なく返送された場合、対応をお断りすることがございます。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                04 / 交換について
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                EXCHANGES
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">
                サイズ違い・色違いの交換をご希望の場合、まず返品手続きをお取りいただき、
                改めて新たにご注文ください。
              </p>
              <p className="text-sm text-gray-600 leading-relaxed">
                在庫切れの場合は、再入荷後の交換は承れない場合がございます。あらかじめご了承ください。
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                05 / 返品時の送料
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                RETURN SHIPPING FEES
              </h2>
              <div className="border border-black/10">
                <div className="grid grid-cols-2 border-b border-black/10">
                  <div className="px-4 py-3 text-xs uppercase tracking-wider bg-gray-50 border-r border-black/10">理由</div>
                  <div className="px-4 py-3 text-xs uppercase tracking-wider bg-gray-50">送料負担</div>
                </div>
                <div className="grid grid-cols-2 border-b border-black/10">
                  <div className="px-4 py-3 text-sm border-r border-black/10">不良品 / 誤発送</div>
                  <div className="px-4 py-3 text-sm">当店負担</div>
                </div>
                <div className="grid grid-cols-2">
                  <div className="px-4 py-3 text-sm border-r border-black/10">お客様都合</div>
                  <div className="px-4 py-3 text-sm">お客様負担</div>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                06 / 返金方法
              </p>
              <h2 className="text-xl md:text-2xl tracking-tight font-medium mb-4">
                REFUNDS
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                ご返金はクレジットカードのご利用キャンセル処理にて行います。
                カード会社の処理状況により、ご請求のタイミングによってはいったん引き落とし後、翌月以降のご返金となる場合がございます。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
