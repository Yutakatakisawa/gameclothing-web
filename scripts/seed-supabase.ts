/**
 * 楽天スクレイピングデータを Supabase に投入するシードスクリプト
 * 実行: npx tsx scripts/seed-supabase.ts
 *
 * 前提:
 *  - .env.local に Supabase の接続情報がセットされていること
 *  - supabase/schema.sql が適用済みであること
 *  - data/scraped/products.json が存在すること
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs/promises";
import * as path from "path";

// .env.local を手動で読む（dotenv なしで動くように）
async function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  const text = await fs.readFile(envPath, "utf-8");
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

interface ScrapedProduct {
  rakutenId: string;
  rakutenUrl: string;
  fullName: string;
  shortName: string;
  price: number;
  imageUrls: string[];
  description: string;
  sizes: string[];
  color: string;
  category: string;
  series: string;
  inStock: boolean;
}

function slugify(name: string, rakutenId: string): string {
  const base = name
    .toLowerCase()
    .replace(/game clothing original\s*/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return base ? `${base}-${rakutenId}` : rakutenId;
}

const DEFAULT_SIZES = ["S", "M", "L", "XL"];

async function main() {
  await loadEnv();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!supabaseUrl || !serviceKey || supabaseUrl.includes("xxxx")) {
    console.error("ERROR: .env.local に Supabase の接続情報をセットしてください");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  const raw = await fs.readFile(
    path.join(process.cwd(), "data/scraped/products.json"),
    "utf-8"
  );
  const products: ScrapedProduct[] = JSON.parse(raw);
  console.log(`Loaded ${products.length} products from scraped data`);

  // 既存データ確認
  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true });
  if (count && count > 0) {
    console.log(`DB already has ${count} products. Skipping seed.`);
    console.log("To re-seed, delete all rows from products table first.");
    return;
  }

  let inserted = 0;
  let errors = 0;

  for (const p of products) {
    const slug = slugify(p.shortName || p.fullName, p.rakutenId);
    const cleanName = (p.shortName || p.fullName)
      .replace(/：game clothing$/i, "")
      .replace(/：.*$/, "")
      .trim();

    // 1. Insert product
    const { data: product, error: prodErr } = await supabase
      .from("products")
      .insert({
        slug,
        name: cleanName,
        series: p.series || "OTHER",
        category: p.category || "tee",
        description: p.description || null,
        price_jpy: p.price,
        rakuten_id: p.rakutenId,
        rakuten_url: p.rakutenUrl,
        is_published: p.inStock,
      })
      .select("id")
      .single();

    if (prodErr || !product) {
      console.error(`  SKIP ${p.rakutenId}: ${prodErr?.message}`);
      errors++;
      continue;
    }

    // 2. Insert variants (color x sizes)
    const sizes = p.sizes?.length ? p.sizes : DEFAULT_SIZES;
    const colorName = p.color || "ONE COLOR";
    const variants = sizes.map((size) => ({
      product_id: product.id,
      color: colorName,
      size,
      sku: `${p.rakutenId}-${colorName}-${size}`.toUpperCase().replace(/\s+/g, "-"),
      stock: 10,
      is_active: true,
    }));

    const { error: varErr } = await supabase
      .from("product_variants")
      .insert(variants);
    if (varErr) {
      console.error(`  WARN variants for ${p.rakutenId}: ${varErr.message}`);
    }

    // 3. Insert images
    const images = p.imageUrls.map((url, i) => ({
      product_id: product.id,
      url,
      alt: cleanName,
      display_order: i,
      is_primary: i === 0,
    }));

    const { error: imgErr } = await supabase
      .from("product_images")
      .insert(images);
    if (imgErr) {
      console.error(`  WARN images for ${p.rakutenId}: ${imgErr.message}`);
    }

    inserted++;
    if (inserted % 50 === 0) console.log(`  ${inserted}/${products.length}...`);
  }

  console.log(`\nDone! Inserted ${inserted} products (${errors} errors)`);
}

main().catch(console.error);
