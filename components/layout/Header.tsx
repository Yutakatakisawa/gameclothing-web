"use client";

/**
 * サイトヘッダー
 * - sticky top-0、初期は透明（ヒーロー画像と重なる）
 * - スクロール後は白背景に切り替わる
 * - 中央にブランドロゴワードマーク
 * - 左: メニューボタン、右: 検索・カートアイコン
 */
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cart/store";
import MegaMenu from "./MegaMenu";
import CartDrawer from "@/components/cart/CartDrawer";

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems, isOpen: isCartOpen, openCart, closeCart } = useCartStore();

  const handleScroll = useCallback(() => {
    setIsScrolled(window.scrollY > 10);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // メニューを開いている間はスクロール無効
  useEffect(() => {
    document.body.style.overflow = isMenuOpen || isCartOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMenuOpen, isCartOpen]);

  const headerClass = isScrolled || isMenuOpen
    ? "bg-white text-black border-b border-black/10"
    : "bg-transparent text-white";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[60px] transition-colors duration-200 ${headerClass}`}
      >
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12 h-full flex items-center justify-between">
          {/* 左: メニューボタン */}
          <button
            onClick={() => setIsMenuOpen((o) => !o)}
            className="flex items-center gap-2 text-xs uppercase tracking-widest font-medium hover:opacity-60 transition-opacity"
            aria-label="メニューを開く"
          >
            {isMenuOpen ? (
              <>
                <span className="text-lg leading-none">×</span>
                <span>CLOSE</span>
              </>
            ) : (
              <>
                <MenuIcon />
                <span className="hidden md:inline">MENU</span>
              </>
            )}
          </button>

          {/* 中央: ロゴ */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.25em] font-medium hover:opacity-60 transition-opacity whitespace-nowrap"
          >
            game clothing
          </Link>

          {/* 右: アイコン群 */}
          <div className="flex items-center gap-3 md:gap-5">
            <button
              className="hover:opacity-60 transition-opacity hidden sm:block"
              aria-label="検索"
            >
              <SearchIcon />
            </button>
            <Link
              href="/wishlist"
              className="hover:opacity-60 transition-opacity hidden sm:block"
              aria-label="お気に入り"
            >
              <HeartIcon />
            </Link>
            <Link
              href="/account"
              className="hover:opacity-60 transition-opacity hidden md:block"
              aria-label="アカウント"
            >
              <UserIcon />
            </Link>
            <a
              href="https://www.instagram.com/gameclothing019/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-60 transition-opacity hidden md:block"
              aria-label="Instagram"
            >
              <InstagramIcon />
            </a>
            <button
              onClick={openCart}
              className="relative hover:opacity-60 transition-opacity flex items-center"
              aria-label={`カート (${totalItems}件)`}
            >
              <CartIcon />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-4 h-4 bg-black text-white text-[10px] flex items-center justify-center rounded-full">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* メガメニュー */}
      <MegaMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

      {/* カートドロワー */}
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />

      {/* オーバーレイ */}
      {(isMenuOpen || isCartOpen) && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={() => {
            setIsMenuOpen(false);
            closeCart();
          }}
        />
      )}
    </>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.5">
      <line x1="0" y1="1" x2="18" y2="1" />
      <line x1="0" y1="6" x2="18" y2="6" />
      <line x1="0" y1="11" x2="18" y2="11" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="16" y1="16" x2="21" y2="21" strokeLinecap="round" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" strokeLinejoin="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}
