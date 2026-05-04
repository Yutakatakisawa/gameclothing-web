"use client";

/**
 * メガメニュー
 * ヘッダーの MENU クリックで上からスライドインする full-width ドロワー
 */
import Link from "next/link";
import { CATEGORY_LABELS, SERIES_LABELS, type ProductCategory, type ProductSeries } from "@/types";

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const SERIES_LIST: { value: ProductSeries; label: string }[] = [
  { value: "GAMESON", label: "GAMESON" },
  { value: "MR_G", label: "Mr.G" },
  { value: "TRACK_CLUB", label: "TRACK CLUB" },
  { value: "HEJIRUMAJIRU", label: "HEJIRUMAJIRU" },
  { value: "M_PATCH", label: '"M" PATCH' },
  { value: "ANNIVERSARY_20", label: "20TH ANNIVERSARY" },
];

const CATEGORY_LIST: { value: ProductCategory; label: string }[] = [
  { value: "tee", label: "TEES" },
  { value: "long_tee", label: "LONG SLEEVE" },
  { value: "sweat", label: "SWEATS" },
  { value: "hoodie", label: "HOODIES" },
  { value: "jacket", label: "OUTERWEAR" },
  { value: "pants", label: "PANTS" },
  { value: "cap", label: "CAPS" },
  { value: "accessory", label: "ACCESSORIES" },
];

export default function MegaMenu({ isOpen, onClose }: MegaMenuProps) {
  return (
    <div
      className={`fixed top-[60px] left-0 right-0 bg-white z-50 overflow-y-auto transition-all duration-300 ease-in-out ${
        isOpen ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
      }`}
      style={{ borderTop: isOpen ? "1px solid rgba(0,0,0,0.1)" : "none" }}
    >
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-16">
          {/* 左カラム: ナビゲーション */}
          <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-8">
            {/* コレクション */}
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                SHOP
              </p>
              <nav className="space-y-1">
                <MenuLink href="/products" onClick={onClose}>
                  ALL
                </MenuLink>
                <MenuLink href="/products?sort=new" onClick={onClose}>
                  NEW ARRIVALS
                </MenuLink>
              </nav>

              <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-6 mb-4">
                SERIES
              </p>
              <nav className="space-y-1">
                {SERIES_LIST.map(({ value, label }) => (
                  <MenuLink
                    key={value}
                    href={`/series/${value.toLowerCase()}`}
                    onClick={onClose}
                  >
                    {label}
                  </MenuLink>
                ))}
              </nav>
            </div>

            {/* カテゴリ */}
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
                CATEGORY
              </p>
              <nav className="space-y-1">
                {CATEGORY_LIST.map(({ value, label }) => (
                  <MenuLink
                    key={value}
                    href={`/products?category=${value}`}
                    onClick={onClose}
                  >
                    {label}
                  </MenuLink>
                ))}
              </nav>

              <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-6 mb-4">
                INFO
              </p>
              <nav className="space-y-1">
                <MenuLink href="/about" onClick={onClose}>ABOUT</MenuLink>
                <MenuLink href="/legal" onClick={onClose}>LEGAL</MenuLink>
                <MenuLink href="/contact" onClick={onClose}>CONTACT</MenuLink>
              </nav>
            </div>
          </div>

          {/* 右カラム: FEATURED（クライアント提供の画像差し替え予定） */}
          <div className="hidden md:block">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
              FEATURED
            </p>
            <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
              <span className="text-xs text-gray-400 uppercase tracking-wider">
                Image Coming Soon
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="block text-sm uppercase tracking-wider hover:text-gray-500 transition-colors py-1 hover-underline"
    >
      {children}
    </Link>
  );
}
