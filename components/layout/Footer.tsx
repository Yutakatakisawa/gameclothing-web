/**
 * サイトフッター
 * 黒背景・白文字。4カラム構成。
 */
import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12 py-16">
        {/* 4カラムリンク */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-16">
          {/* SHOP */}
          <div>
            <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">
              SHOP
            </h4>
            <nav className="space-y-2">
              {[
                { href: "/products", label: "ALL PRODUCTS" },
                { href: "/series/gameson", label: "GAMESON" },
                { href: "/series/mr_g", label: "Mr.G" },
                { href: "/series/track_club", label: "TRACK CLUB" },
                { href: "/series/hejirumajiru", label: "HEJIRUMAJIRU" },
                { href: "/products?category=cap", label: "CAPS" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="block text-xs uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* INFORMATION */}
          <div>
            <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">
              INFORMATION
            </h4>
            <nav className="space-y-2">
              {[
                { href: "/about", label: "ABOUT" },
                { href: "/legal/tokushoho", label: "特定商取引法に基づく表記" },
                { href: "/legal/privacy", label: "PRIVACY POLICY" },
                { href: "/legal/terms", label: "TERMS OF USE" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="block text-xs uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* CUSTOMER */}
          <div>
            <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">
              CUSTOMER
            </h4>
            <nav className="space-y-2">
              {[
                { href: "/shipping", label: "配送について" },
                { href: "/returns", label: "返品・交換" },
                { href: "/faq", label: "FAQ" },
                { href: "/contact", label: "CONTACT" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="block text-xs uppercase tracking-wider text-gray-400 hover:text-white transition-colors"
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* CONTACT */}
          <div>
            <h4 className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">
              CONTACT
            </h4>
            <div className="space-y-2 text-xs text-gray-400">
              <p className="uppercase tracking-wider text-gray-300">GAME CLOTHING</p>
              <p className="text-[10px] text-gray-500">株式会社REDEMPTION</p>
              <p>〒020-0026</p>
              <p>岩手県盛岡市開運橋通1-8</p>
              <p className="pt-1">
                TEL:&nbsp;
                <a
                  href="tel:01966568705"
                  className="hover:text-white transition-colors"
                >
                  019-656-8705
                </a>
              </p>
              <p>
                <a
                  href="mailto:gamek5@cosmos.ocn.ne.jp"
                  className="hover:text-white transition-colors break-all"
                >
                  gamek5@cosmos.ocn.ne.jp
                </a>
              </p>
              <p className="text-[10px] text-gray-500 pt-2">
                店舗営業 11:00〜19:00 / 火曜定休
              </p>
              {/* SNS */}
              <div className="flex gap-4 pt-2">
                <a
                  href="https://www.instagram.com/gameclothing019/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors text-xs uppercase tracking-wider"
                >
                  INSTAGRAM
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ボトムバー */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-gray-600 uppercase tracking-wider">
            © {currentYear} GAME CLOTHING. ALL RIGHTS RESERVED.
          </p>
          {/* 決済アイコン（テキスト版）*/}
          <div className="flex items-center gap-4 text-[10px] text-gray-600 uppercase tracking-wider">
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>AMEX</span>
            <span>JCB</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
