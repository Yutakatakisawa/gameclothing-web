"use client";

/**
 * 商品カード
 * - ホバー時に2枚目の画像にクロスフェード
 * - 商品名（左）+ 価格（右）を1行で表示
 */
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images?.find((i) => i.is_primary) ?? product.images?.[0];
  const secondaryImage = product.images?.filter((i) => !i.is_primary)[0];

  return (
    <Link href={`/products/${product.slug}`} className="block group">
      {/* 画像エリア */}
      <div className="product-card-image-hover aspect-square bg-gray-100 overflow-hidden relative">
        {primaryImage ? (
          <>
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt ?? product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
            {secondaryImage && (
              <div className="image-secondary">
                <Image
                  src={secondaryImage.url}
                  alt={secondaryImage.alt ?? product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[10px] text-gray-400 uppercase tracking-wider">No Image</span>
          </div>
        )}
      </div>

      {/* テキスト */}
      <div className="mt-2 flex items-start justify-between gap-2">
        <p className="text-xs uppercase tracking-wider leading-tight flex-1 min-w-0 group-hover:opacity-60 transition-opacity line-clamp-2">
          {product.name}
        </p>
        <p className="text-xs tabular-nums flex-shrink-0 mt-0.5">
          ¥{product.price_jpy.toLocaleString()}
        </p>
      </div>
    </Link>
  );
}
