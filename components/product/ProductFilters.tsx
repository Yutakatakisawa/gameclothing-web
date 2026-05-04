"use client";

/**
 * 商品一覧サイドバーフィルター
 * カテゴリ・シリーズでフィルタリングする。
 */
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORY_LABELS, SERIES_LABELS, type ProductCategory, type ProductSeries } from "@/types";

interface Props {
  currentParams: {
    category?: ProductCategory;
    series?: string;
    sort?: string;
  };
}

const SERIES_ENTRIES = Object.entries(SERIES_LABELS) as [ProductSeries, string][];
const CATEGORY_ENTRIES = Object.entries(CATEGORY_LABELS) as [ProductCategory, string][];

export default function ProductFilters({ currentParams }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function applyFilter(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <nav className="space-y-8">
      {/* カテゴリ */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-3">
          CATEGORY
        </p>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => applyFilter("category", null)}
              className={`text-xs uppercase tracking-wider py-1 transition-colors ${
                !currentParams.category ? "font-semibold text-black" : "text-gray-500 hover:text-black"
              }`}
            >
              ALL
            </button>
          </li>
          {CATEGORY_ENTRIES.map(([value, label]) => (
            <li key={value}>
              <button
                onClick={() => applyFilter("category", value)}
                className={`text-xs uppercase tracking-wider py-1 transition-colors ${
                  currentParams.category === value ? "font-semibold text-black" : "text-gray-500 hover:text-black"
                }`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* シリーズ */}
      <div>
        <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-3">
          SERIES
        </p>
        <ul className="space-y-1">
          <li>
            <button
              onClick={() => applyFilter("series", null)}
              className={`text-xs uppercase tracking-wider py-1 transition-colors ${
                !currentParams.series ? "font-semibold text-black" : "text-gray-500 hover:text-black"
              }`}
            >
              ALL
            </button>
          </li>
          {SERIES_ENTRIES.map(([value, label]) => (
            <li key={value}>
              <button
                onClick={() => applyFilter("series", value.toLowerCase())}
                className={`text-xs uppercase tracking-wider py-1 transition-colors ${
                  currentParams.series?.toUpperCase() === value ? "font-semibold text-black" : "text-gray-500 hover:text-black"
                }`}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
