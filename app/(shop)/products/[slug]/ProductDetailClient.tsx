"use client";

/**
 * 商品詳細ページのクライアントコンポーネント
 * 画像ギャラリー + サイズ選択 + カート追加
 */
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product, ProductVariant } from "@/types";
import { SERIES_LABELS, CATEGORY_LABELS } from "@/types";
import { useCartStore, type CartItem } from "@/lib/cart/store";

interface Props {
  product: Product;
}

export default function ProductDetailClient({ product }: Props) {
  const { addItem, openCart } = useCartStore();
  const images = product.images?.sort((a, b) => a.display_order - b.display_order) ?? [];
  const variants = product.variants?.filter((v) => v.is_active) ?? [];

  // 利用可能なカラーとサイズ
  const colors = [...new Set(variants.map((v) => v.color))];
  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");
  const sizes = [...new Set(
    variants.filter((v) => v.color === selectedColor).map((v) => v.size).filter(Boolean)
  )] as string[];
  const [selectedSize, setSelectedSize] = useState(sizes[0] ?? "");
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const selectedVariant = variants.find(
    (v) => v.color === selectedColor && v.size === selectedSize
  );
  const isOutOfStock = selectedVariant ? selectedVariant.stock <= 0 : true;

  function handleAddToCart() {
    if (!selectedVariant) return;
    const item: CartItem = {
      variantId: selectedVariant.id,
      productId: product.id,
      productName: product.name,
      variantLabel: `${selectedColor} / ${selectedSize}`,
      imageUrl: images[0]?.url ?? "",
      price: product.price_jpy,
      quantity: 1,
      slug: product.slug,
    };
    addItem(item);
    openCart();
  }

  return (
    <div className="pt-[60px]">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12 py-8">
        {/* パンくず */}
        <nav className="mb-8 text-[10px] uppercase tracking-widest text-gray-400">
          <Link href="/products" className="hover:text-black transition-colors">ALL</Link>
          <span className="mx-2">/</span>
          <Link
            href={`/products?category=${product.category}`}
            className="hover:text-black transition-colors"
          >
            {CATEGORY_LABELS[product.category]}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-black">{product.name}</span>
        </nav>

        <div className="flex flex-col md:flex-row gap-8 md:gap-16">
          {/* 左: 画像ギャラリー */}
          <div className="w-full md:w-3/5">
            {/* メイン画像 */}
            <div className="aspect-square bg-gray-100 relative overflow-hidden mb-3">
              {images[selectedImageIdx] ? (
                <Image
                  src={images[selectedImageIdx].url}
                  alt={images[selectedImageIdx].alt ?? product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 60vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-xs text-gray-400 uppercase">No Image</span>
                </div>
              )}
            </div>

            {/* サムネイル */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`flex-shrink-0 w-16 h-16 bg-gray-100 relative overflow-hidden border-2 transition-colors ${
                      idx === selectedImageIdx ? "border-black" : "border-transparent"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt ?? ""}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 右: 商品情報 */}
          <div className="w-full md:w-2/5 md:sticky md:top-[80px] md:self-start">
            {/* シリーズ */}
            <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
              {SERIES_LABELS[product.series]}
            </p>

            {/* 商品名 */}
            <h1 className="text-2xl md:text-3xl tracking-tight font-medium uppercase mb-4">
              {product.name}
            </h1>

            {/* 価格 */}
            <p className="text-lg tabular-nums mb-8">
              ¥{product.price_jpy.toLocaleString()}
              <span className="text-xs text-gray-400 ml-1">(税込)</span>
            </p>

            {/* カラー選択 */}
            {colors.length > 1 && (
              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
                  COLOR — {selectedColor}
                </p>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => {
                        setSelectedColor(color);
                        const newSizes = variants
                          .filter((v) => v.color === color)
                          .map((v) => v.size)
                          .filter(Boolean) as string[];
                        setSelectedSize(newSizes[0] ?? "");
                      }}
                      className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
                        selectedColor === color
                          ? "border-black bg-black text-white"
                          : "border-black/20 hover:border-black"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* サイズ選択 */}
            {sizes.length > 0 && (
              <div className="mb-8">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-2">
                  SIZE
                </p>
                <div className="flex gap-2">
                  {sizes.map((size) => {
                    const variant = variants.find(
                      (v) => v.color === selectedColor && v.size === size
                    );
                    const outOfStock = !variant || variant.stock <= 0;
                    return (
                      <button
                        key={size}
                        onClick={() => !outOfStock && setSelectedSize(size)}
                        disabled={outOfStock}
                        className={`w-12 h-12 flex items-center justify-center text-xs uppercase border transition-colors ${
                          selectedSize === size
                            ? "border-black bg-black text-white"
                            : outOfStock
                            ? "border-black/10 text-gray-300 cursor-not-allowed line-through"
                            : "border-black/20 hover:border-black"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* カートに追加 */}
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`w-full py-4 text-xs uppercase tracking-widest font-medium transition-colors ${
                isOutOfStock
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-black text-white hover:bg-gray-900"
              }`}
            >
              {isOutOfStock ? "SOLD OUT" : "ADD TO CART"}
            </button>

            {/* 説明 */}
            {product.description && (
              <div className="mt-8 pt-8 border-t border-black/10">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-3">
                  DETAILS
                </p>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {/* 楽天リンク */}
            {product.rakuten_url && (
              <div className="mt-6">
                <a
                  href={product.rakuten_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-black transition-colors underline underline-offset-4"
                >
                  楽天市場で見る →
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
