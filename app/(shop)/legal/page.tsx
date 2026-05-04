import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "LEGAL — game clothing ORIGINAL",
  description: "game clothing の各種法的事項についてご案内します。",
};

const LEGAL_ITEMS = [
  {
    href: "/legal/tokushoho",
    title: "特定商取引法に基づく表記",
    titleEn: "COMMERCIAL TRANSACTIONS ACT NOTICE",
    desc: "通信販売事業者として表示が義務付けられている事項です。",
  },
  {
    href: "/legal/privacy",
    title: "プライバシーポリシー",
    titleEn: "PRIVACY POLICY",
    desc: "お客様の個人情報の取り扱いについて。",
  },
  {
    href: "/legal/terms",
    title: "利用規約",
    titleEn: "TERMS OF USE",
    desc: "本サイトのご利用にあたっての条件。",
  },
];

export default function LegalIndexPage() {
  return (
    <div className="pt-[60px]">
      <section className="bg-black text-white py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-6">
            LEGAL
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium leading-tight">
            法的事項
          </h1>
        </div>
      </section>

      <section className="py-20 md:py-24">
        <div className="max-w-[800px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="border-t border-black/10">
            {LEGAL_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group block border-b border-black/10 py-8 hover:bg-gray-50 transition-colors -mx-4 md:-mx-8 px-4 md:px-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
                      {item.titleEn}
                    </p>
                    <h2 className="text-lg md:text-xl tracking-tight font-medium mb-2">
                      {item.title}
                    </h2>
                    <p className="text-sm text-gray-600">{item.desc}</p>
                  </div>
                  <span className="text-2xl text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
