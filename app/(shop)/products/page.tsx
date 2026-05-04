import { Suspense } from "react";
import { createServerClient } from "@/lib/supabase/server";
import ProductGrid from "@/components/product/ProductGrid";
import ProductFilters from "@/components/product/ProductFilters";
import SortSelector from "@/components/product/SortSelector";
import type { Product, ProductCategory, ProductSeries } from "@/types";
import { CATEGORY_LABELS, SERIES_LABELS } from "@/types";

export const metadata = {
  title: "ALL PRODUCTS",
};

interface SearchParams {
  category?: ProductCategory;
  series?: string;
  color?: string;
  sort?: "new" | "price_asc" | "price_desc";
  page?: string;
}

const PAGE_SIZE = 48;

async function getProducts(params: SearchParams): Promise<{ products: Product[]; total: number }> {
  try {
    const supabase = await createServerClient();

    let query = supabase
      .from("products")
      .select(`*, images:product_images(*)`, { count: "exact" })
      .eq("is_published", true);

    if (params.category) {
      query = query.eq("category", params.category);
    }
    if (params.series) {
      query = query.eq("series", params.series.toUpperCase());
    }

    switch (params.sort) {
      case "price_asc":
        query = query.order("price_jpy", { ascending: true });
        break;
      case "price_desc":
        query = query.order("price_jpy", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    const page = parseInt(params.page ?? "1", 10);
    query = query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

    const { data, count } = await query;
    return { products: (data as unknown as Product[]) ?? [], total: count ?? 0 };
  } catch {
    return { products: [], total: 0 };
  }
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { products, total } = await getProducts(params);

  const pageTitle = params.category
    ? CATEGORY_LABELS[params.category]
    : params.series
    ? SERIES_LABELS[params.series.toUpperCase() as ProductSeries] ?? "COLLECTION"
    : "ALL PRODUCTS";

  return (
    <div className="pt-[60px]">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
        {/* ページヘッダー */}
        <div className="py-12 border-b border-black/10">
          <div className="flex items-end justify-between">
            <h1 className="text-3xl md:text-5xl tracking-tight font-medium uppercase">
              {pageTitle}
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-wider">
              {total} ITEMS
            </p>
          </div>
        </div>

        <div className="flex gap-8 md:gap-16 py-8">
          {/* サイドバー: フィルター（PC のみ） */}
          <aside className="hidden md:block w-48 flex-shrink-0">
            <Suspense>
              <ProductFilters currentParams={params} />
            </Suspense>
          </aside>

          {/* 商品グリッド */}
          <div className="flex-1 min-w-0">
            {/* 並び替え */}
            <div className="flex justify-end mb-6">
              <Suspense>
                <SortSelector currentSort={params.sort} />
              </Suspense>
            </div>

            <ProductGrid products={products} />

            {/* ページネーション */}
            {total > PAGE_SIZE && (
              <div className="mt-16 flex justify-center">
                <p className="text-xs text-gray-400 uppercase tracking-wider">
                  Showing {Math.min(PAGE_SIZE, products.length)} of {total}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
