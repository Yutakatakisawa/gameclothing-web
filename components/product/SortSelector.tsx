"use client";

/**
 * 商品一覧の並び替えセレクター
 * 選択変更でクエリパラメータを更新してナビゲート。
 * Note: server component (products/page.tsx) からは props 経由で利用するため、
 * 別ファイル＋ 'use client' で分離している（onChange を server component に
 * 直接書くと Next.js のシリアライズエラーになるため）。
 */
import { useRouter, useSearchParams } from "next/navigation";

interface Props {
  currentSort?: string;
}

export default function SortSelector({ currentSort }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <select
      name="sort"
      defaultValue={currentSort ?? "new"}
      className="text-xs uppercase tracking-wider border border-black/20 px-3 py-2 bg-white focus:outline-none focus:border-black"
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", e.target.value);
        params.delete("page");
        router.push(`/products?${params.toString()}`);
      }}
    >
      <option value="new">NEW ARRIVALS</option>
      <option value="price_asc">PRICE: LOW TO HIGH</option>
      <option value="price_desc">PRICE: HIGH TO LOW</option>
    </select>
  );
}
