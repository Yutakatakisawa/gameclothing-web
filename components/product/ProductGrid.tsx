/**
 * 商品グリッド
 * レスポンシブ対応: モバイル2列 / タブレット3列 / PC4列
 */
import type { Product } from "@/types";
import ProductCard from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  columns?: 2 | 3 | 4;
}

const GRID_COLS = {
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

export default function ProductGrid({ products, columns = 4 }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="text-xs uppercase tracking-widest text-gray-400">
          NO PRODUCTS FOUND
        </p>
      </div>
    );
  }

  return (
    <div className={`grid ${GRID_COLS[columns]} gap-x-12 gap-y-12 md:gap-x-[4.5rem] md:gap-y-[4.5rem]`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
