import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import ProductGrid from "@/components/product/ProductGrid";
import type { Product, ProductSeries } from "@/types";
import { SERIES_LABELS } from "@/types";

export const revalidate = 3600;

const SERIES_DESCRIPTIONS: Partial<Record<ProductSeries, string>> = {
  GAMESON: "THE CORE OF GAME CLOTHING. LOGO AND PATCH WORK, SEASON AFTER SEASON.",
  MR_G: "HEAVYWEIGHT CONSTRUCTION. BUILT FOR THE SEASONS OF NORTHERN JAPAN.",
  TRACK_CLUB: "STADIUM ENERGY. COACH JACKETS AND VARSITY PIECES ROOTED IN LOCAL SPORTS CULTURE.",
  HEJIRUMAJIRU: "PLAYFUL GRAPHICS AND BOLD COLORS. WHERE HUMOR MEETS STREET.",
  M_PATCH: 'THE ICONIC "M" PATCH SERIES. UNDERSTATED AND UNMISTAKABLE.',
  ANNIVERSARY_20: "CELEBRATING 20 YEARS OF GAME CLOTHING.",
};

async function getSeriesProducts(series: string): Promise<Product[]> {
  try {
    const supabase = await createServerClient();
    const { data } = await supabase
      .from("products")
      .select(`*, images:product_images(*)`)
      .eq("series", series.toUpperCase())
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    return (data as unknown as Product[]) ?? [];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const { series } = await params;
  const key = series.toUpperCase() as ProductSeries;
  const label = SERIES_LABELS[key];
  if (!label) return { title: "NOT FOUND" };
  return { title: `${label} — game clothing ORIGINAL` };
}

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const { series } = await params;
  const key = series.toUpperCase() as ProductSeries;
  const label = SERIES_LABELS[key];
  if (!label) notFound();

  const products = await getSeriesProducts(series);
  const description = SERIES_DESCRIPTIONS[key];

  return (
    <div className="pt-[60px]">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
        {/* ヘッダー */}
        <div className="py-16 md:py-24 border-b border-black/10">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
            COLLECTION
          </p>
          <h1 className="text-4xl md:text-6xl tracking-tight font-medium uppercase mb-6">
            {label}
          </h1>
          {description && (
            <p className="text-sm text-gray-600 leading-relaxed max-w-lg">
              {description}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-4 uppercase tracking-wider">
            {products.length} ITEMS
          </p>
        </div>

        {/* 商品グリッド */}
        <div className="py-8">
          <ProductGrid products={products} />
        </div>

        {/* 戻るリンク */}
        <div className="py-8 border-t border-black/10">
          <Link
            href="/products"
            className="text-xs uppercase tracking-widest hover:opacity-60 transition-opacity"
          >
            ← ALL PRODUCTS
          </Link>
        </div>
      </div>
    </div>
  );
}
