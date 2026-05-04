import Link from "next/link";
import Image from "next/image";
import { createServerClient } from "@/lib/supabase/server";
import ProductGrid from "@/components/product/ProductGrid";
import SamplerSection from "@/components/hero/SamplerSection";
import PulseHeading from "@/components/hero/PulseHeading";
import type { Product } from "@/types";

export const revalidate = 3600;

async function getNewArrivals(): Promise<Product[]> {
  try {
    const supabase = await createServerClient();
    const { data } = await supabase
      .from("products")
      .select(`
        *,
        images:product_images(*)
      `)
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(8);
    return (data as unknown as Product[]) ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const newArrivals = await getNewArrivals();

  return (
    <>
      {/* ─── HERO ──────────────────────────────────────────────────── */}
      <section className="relative bg-black overflow-hidden min-h-[72vh] w-full">
        {/* 背景画像（アウター: TRACK CLUB STADIUM JACKET 着用ショット @ 盛岡） */}
        <Image
          src="https://tshop.r10s.jp/gameclothing/cabinet/model/1069.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-60 z-0"
          priority
        />
        {/* 単一の暗いオーバーレイ（バンドが見えないようフラットに） */}
        <div className="absolute inset-0 z-0 bg-black/40" />
        {/* 前景コンテンツ - 中央寄せのテキストのみ（サンプラーは下のセクションへ） */}
        <div className="relative z-10 min-h-[72vh] flex items-center justify-center px-4 md:px-8 pt-24 pb-16 md:pt-32 md:pb-24">
          <div className="w-full max-w-[1100px] mx-auto text-center">
            <p className="text-white text-xs uppercase tracking-[0.25em] mb-4">
              FROM MORIOKA, SINCE 2003.
            </p>
            <PulseHeading className="flex justify-center mb-6 md:mb-8">
              <Image
                src="/game-clothing-logo.png"
                alt="game clothing"
                width={2492}
                height={1193}
                className="w-[8cm] h-auto"
                priority
              />
            </PulseHeading>
            <Link
              href="/products"
              className="inline-block text-white text-xs uppercase tracking-widest border-b border-white pb-1 hover:opacity-60 transition-opacity"
            >
              SHOP NOW →
            </Link>
          </div>
        </div>
      </section>

      {/* ─── BEAT TAPE LOUNGE（サンプラー）──────────────────────── */}
      <SamplerSection />

      {/* ─── NEW ARRIVALS ──────────────────────────────────────────── */}
      <section className="py-24 md:py-32">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xs uppercase tracking-widest">NEW ARRIVALS</h2>
            <Link
              href="/products?sort=new"
              className="text-xs uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
            >
              VIEW ALL →
            </Link>
          </div>
          <ProductGrid products={newArrivals} />
        </div>
      </section>

      {/* ─── SERIES: GAMESON ───────────────────────────────────────── */}
      <SeriesEditorialSection
        series="gameson"
        title="GAMESON"
        copy="THE CORE OF GAME CLOTHING. LOGO AND PATCH WORK, SEASON AFTER SEASON."
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/gameson9.jpg"
        reverse={false}
      />

      {/* ─── SERIES: MR.G ─────────────────────────────────────────── */}
      <SeriesEditorialSection
        series="mr_g"
        title="MR.G"
        copy="HEAVYWEIGHT CONSTRUCTION. BUILT FOR THE SEASONS OF NORTHERN JAPAN."
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/10332175/imgrc0088115299.jpg"
        reverse={true}
      />

      {/* ─── CATEGORY GRID: CAPS / HOODIES / OUTERWEAR ─────────── */}
      <section className="py-24 md:py-32 bg-gray-50">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-8">
            SHOP BY CATEGORY
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CategoryCard
              href="/products?category=cap"
              label="CAPS"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/jghat3.jpg"
            />
            <CategoryCard
              href="/products?category=hoodie"
              label="HOODIES"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/jgh6.jpg"
            />
            <CategoryCard
              href="/products?category=jacket"
              label="OUTERWEAR"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/imgrc0063212357.jpg"
            />
          </div>
        </div>
      </section>

      {/* ─── SERIES: TRACK CLUB ────────────────────────────────────── */}
      <SeriesEditorialSection
        series="track_club"
        title="TRACK CLUB"
        copy="STADIUM ENERGY. COACH JACKETS AND VARSITY PIECES ROOTED IN LOCAL SPORTS CULTURE."
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/gt5.jpg"
        reverse={false}
      />

      {/* ─── SERIES: HEJIRUMAJIRU ──────────────────────────────────── */}
      <SeriesEditorialSection
        series="hejirumajiru"
        title="HEJIRUMAJIRU"
        copy="PLAYFUL GRAPHICS AND BOLD COLORS. WHERE HUMOR MEETS STREET."
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/sk2.jpg"
        reverse={true}
      />

      {/* ─── CATEGORY GRID: TEES / SWEATS / ACCESSORIES ────────── */}
      <section className="py-24 md:py-32">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CategoryCard
              href="/products?category=tee"
              label="TEES"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/g24.jpg"
            />
            <CategoryCard
              href="/products?category=sweat"
              label="SWEATS"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/jazzy4.jpg"
            />
            <CategoryCard
              href="/products?category=accessory"
              label="ACCESSORIES"
              imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/model/3048.jpg"
            />
          </div>
        </div>
      </section>

      {/* ─── SERIES: "M" PATCH ─────────────────────────────────────── */}
      <SeriesEditorialSection
        series="m_patch"
        title={'"M" PATCH'}
        copy='THE ICONIC "M" PATCH SERIES. UNDERSTATED AND UNMISTAKABLE.'
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/g24.jpg"
        reverse={false}
      />

      {/* ─── SERIES: 20TH ANNIVERSARY ──────────────────────────────── */}
      <SeriesEditorialSection
        series="anniversary_20"
        title="20TH ANNIVERSARY"
        copy="CELEBRATING 20 YEARS OF GAME CLOTHING. LIMITED EDITION PIECES."
        imageUrl="https://tshop.r10s.jp/gameclothing/cabinet/01311229/imgrc0083906264.jpg"
        reverse={true}
      />

      {/* ─── BRAND STORY ───────────────────────────────────────────── */}
      <section className="relative bg-black text-white py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <Image
            src="https://tshop.r10s.jp/gameclothing/cabinet/01311229/jgh6.jpg"
            alt=""
            fill
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-[800px] mx-auto px-4 md:px-8 lg:px-12 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400 mb-8">
            ABOUT
          </p>
          <p className="text-2xl md:text-3xl tracking-tight leading-snug mb-4">
            FOUNDED IN MORIOKA, JAPAN, IN 2003, GAME CLOTHING IS A STREETWEAR BRAND ROOTED IN MUSIC AND LOCAL CULTURE.
          </p>
          <p className="text-xs text-gray-400 mb-12">
            2003年岩手県盛岡市創業。ヒップホップと音楽カルチャーに根ざしたストリートウェアブランド。
          </p>
          <Link
            href="/about"
            className="text-white text-xs uppercase tracking-widest border-b border-white pb-1 hover:opacity-60 transition-opacity"
          >
            READ MORE →
          </Link>
        </div>
      </section>
    </>
  );
}

// ─── シリーズ別エディトリアルセクション ──────────────────────────────────

function SeriesEditorialSection({
  series,
  title,
  copy,
  imageUrl,
  reverse,
}: {
  series: string;
  title: string;
  copy: string;
  imageUrl: string;
  reverse: boolean;
}) {
  return (
    <section className="py-24 md:py-32 overflow-hidden">
      <div
        className={`max-w-[1600px] mx-auto px-4 md:px-8 lg:px-12 flex flex-col ${
          reverse ? "md:flex-row-reverse" : "md:flex-row"
        } items-stretch gap-8 md:gap-16`}
      >
        <div className="w-full md:w-2/3 aspect-[4/3] md:aspect-auto bg-gray-100 relative min-h-[400px]">
          <Image src={imageUrl} alt={title} fill className="object-cover" />
        </div>
        <div
          className={`w-full md:w-1/3 flex flex-col justify-center ${
            reverse ? "md:items-end md:text-right" : "md:items-start"
          }`}
        >
          <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-4">
            COLLECTION
          </p>
          <h2 className="text-3xl md:text-5xl tracking-tight font-medium mb-6">
            {title}
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-xs">
            {copy}
          </p>
          <Link
            href={`/series/${series}`}
            className="text-xs uppercase tracking-widest border-b border-black pb-1 hover:opacity-60 transition-opacity inline-block"
          >
            SHOP THE COLLECTION
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── カテゴリカード ──────────────────────────────────────────────────

function CategoryCard({
  href,
  label,
  imageUrl,
}: {
  href: string;
  label: string;
  imageUrl: string;
}) {
  return (
    <Link href={href} className="group block relative aspect-[3/4] overflow-hidden bg-gray-100">
      <Image
        src={imageUrl}
        alt={label}
        fill
        className="object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
      <div className="absolute inset-0 flex items-end p-6">
        <h3 className="text-white text-lg uppercase tracking-widest font-medium">
          {label}
        </h3>
      </div>
    </Link>
  );
}
