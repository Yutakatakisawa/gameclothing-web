/**
 * 楽天 game clothing ORIGINAL カテゴリ スクレイピングスクリプト
 * 実行: npx tsx scripts/scrape-rakuten.ts
 *
 * 注意事項:
 *  - 1リクエストあたり3秒間隔でアクセス（サーバー負荷軽減）
 *  - 並列リクエストなし（直列実行）
 *  - robots.txt 確認済み: item.rakuten.co.jp/gameclothing/ は許可
 */

import { chromium } from "playwright";
import * as fs from "fs/promises";
import * as fsSync from "fs";
import * as path from "path";
import * as https from "https";
import * as http from "http";

// ─── 型定義 ──────────────────────────────────────────────────────────────────

type ProductCategory =
  | "tee"
  | "long_tee"
  | "sweat"
  | "hoodie"
  | "jacket"
  | "vest"
  | "pants"
  | "cap"
  | "accessory";

type ProductSeries =
  | "GAMESON"
  | "MR_G"
  | "TRACK_CLUB"
  | "HEJIRUMAJIRU"
  | "M_PATCH"
  | "ANNIVERSARY_18"
  | "ANNIVERSARY_19"
  | "ANNIVERSARY_20"
  | "OTHER";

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
  category: ProductCategory;
  series: ProductSeries;
  inStock: boolean;
}

// ─── 定数 ────────────────────────────────────────────────────────────────────

const CATEGORY_URL =
  "https://item.rakuten.co.jp/gameclothing/c/0000000768/";
const TOTAL_PAGES = 8;
const REQUEST_INTERVAL_MS = 3000;
// Windows Git Bash では process.cwd() が /d/projects/... になるが
// fs.mkdir 等は Windows パス (D:\...) を期待するため変換する
function toWindowsPath(p: string): string {
  // /d/projects/... → D:\projects\...
  return p.replace(/^\/([a-zA-Z])\//, "$1:/").replace(/\//g, "\\");
}
const OUTPUT_DIR = toWindowsPath(path.join(process.cwd(), "data", "scraped"));
const IMAGES_DIR = toWindowsPath(path.join(process.cwd(), "data", "scraped", "images"));
const OUTPUT_JSON = toWindowsPath(path.join(process.cwd(), "data", "scraped", "products.json"));

// ─── ユーティリティ ──────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 商品タイトルからカテゴリを推定する
 */
function inferCategory(title: string): ProductCategory {
  const t = title.toUpperCase();
  if (t.includes("LONG") || t.includes("L/S") || t.includes("LS ")) return "long_tee";
  if (t.includes("HOODIE") || t.includes("HOODY") || t.includes("PARKA") || t.includes("パーカ")) return "hoodie";
  if (t.includes("SWEAT") || t.includes("CREW") || t.includes("スウェット") || t.includes("クルー")) return "sweat";
  if (t.includes("STADIUM") || t.includes("COACH") || t.includes("JACKET") || t.includes("ジャケット") || t.includes("BLOUSON") || t.includes("VARSITY")) return "jacket";
  if (t.includes("VEST") || t.includes("ベスト")) return "vest";
  if (t.includes("PANTS") || t.includes("パンツ") || t.includes("TROUSER")) return "pants";
  if (t.includes("CAP") || t.includes("HAT") || t.includes("BEANIE") || t.includes("キャップ") || t.includes("ハット")) return "cap";
  if (t.includes("T-SHIRT") || t.includes("TEE") || t.includes("Tシャツ") || t.includes("T SHIRT")) return "tee";
  if (t.includes("BAG") || t.includes("TOTE") || t.includes("SOCK") || t.includes("TOWEL") || t.includes("KEY") || t.includes("PATCH") || t.includes("STICKER") || t.includes("PIN")) return "accessory";
  return "tee";
}

/**
 * 商品タイトルからシリーズを推定する
 */
function inferSeries(title: string): ProductSeries {
  const t = title.toUpperCase();
  if (t.includes("HEJIRUMAJIRU") || t.includes("ヘジルマジル") || t.includes("HMJ")) return "HEJIRUMAJIRU";
  if (t.includes("TRACK CLUB") || t.includes("TRACKCLUB")) return "TRACK_CLUB";
  if (t.includes("MR.G") || t.includes("MRG") || t.includes("MR G")) return "MR_G";
  if (t.includes("20TH") || t.includes("20周年") || t.includes("ANNIVERSARY 20") || t.includes("ANNIVERSARY20")) return "ANNIVERSARY_20";
  if (t.includes("19TH") || t.includes("19周年") || t.includes("ANNIVERSARY 19") || t.includes("ANNIVERSARY19")) return "ANNIVERSARY_19";
  if (t.includes("18TH") || t.includes("18周年") || t.includes("ANNIVERSARY 18") || t.includes("ANNIVERSARY18")) return "ANNIVERSARY_18";
  if (t.includes('"M"') || t.includes("M PATCH") || t.includes("M\"PATCH") || t.includes("MORIOKA")) return "M_PATCH";
  if (t.includes("GAMESON")) return "GAMESON";
  return "OTHER";
}

/**
 * 商品タイトルからカラーを抽出する
 */
function extractColor(title: string): string {
  const t = title.toUpperCase();
  const colors: [string, string][] = [
    ["BLACK", "black"],
    ["NAVY", "navy"],
    ["WHITE", "white"],
    ["GRAY", "gray"],
    ["GREY", "gray"],
    ["OLIVE", "olive"],
    ["SAND", "sand beige"],
    ["BEIGE", "sand beige"],
    ["IVY", "ivy green"],
    ["GREEN", "green"],
    ["ASH", "ash"],
    ["STONE", "stone"],
    ["BROWN", "brown"],
    ["RED", "red"],
    ["BLUE", "blue"],
    ["PURPLE", "purple"],
    ["ORANGE", "orange"],
    ["YELLOW", "yellow"],
    ["BURGUNDY", "burgundy"],
    ["KHAKI", "khaki"],
    ["CHARCOAL", "charcoal"],
    ["CREAM", "cream"],
    ["NATURAL", "natural"],
    ["ブラック", "black"],
    ["ネイビー", "navy"],
    ["ホワイト", "white"],
    ["グレー", "gray"],
    ["オリーブ", "olive"],
  ];
  for (const [pattern, color] of colors) {
    if (t.includes(pattern)) return color;
  }
  return "unknown";
}

/**
 * 商品タイトルから短縮名を生成する
 */
function buildShortName(fullName: string): string {
  // 楽天の商品名は長いので最初の意味ある部分を取る
  // 例: "【game clothing】GAMESON SS TEE / BLACK ..." → "GAMESON SS TEE"
  let name = fullName
    .replace(/【[^】]+】/g, "") // 【...】を除去
    .replace(/\s+/g, " ")
    .trim();

  // "/" や "|" 以降の副題を除去（色情報は color フィールドに）
  const slashIdx = name.indexOf(" / ");
  if (slashIdx > 0 && slashIdx < 60) {
    name = name.substring(0, slashIdx).trim();
  }

  // 先頭の記号や数字を除去
  name = name.replace(/^[\d\s\-_.]+/, "").trim();

  return name.length > 80 ? name.substring(0, 80).trim() : name;
}

/**
 * 楽天商品URLから rakutenId を抽出する
 * 例: https://item.rakuten.co.jp/gameclothing/10022427/ → "10022427"
 */
function extractRakutenId(url: string): string {
  const match = url.match(/\/gameclothing\/([^/?#]+)/);
  return match ? match[1] : url;
}

// ─── 画像ダウンロード ─────────────────────────────────────────────────────────

/**
 * 画像を指定パスにダウンロードする
 */
async function downloadFile(url: string, destPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fsSync.createWriteStream(destPath);
    const lib = url.startsWith("https") ? https : http;
    lib
      .get(url, (response) => {
        if (response.statusCode === 301 || response.statusCode === 302) {
          file.close();
          fsSync.unlinkSync(destPath);
          downloadFile(response.headers.location!, destPath)
            .then(resolve)
            .catch(reject);
          return;
        }
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          resolve();
        });
      })
      .on("error", (err) => {
        fsSync.unlink(destPath, () => {});
        reject(err);
      });
  });
}

/**
 * 商品画像をすべてダウンロードする
 */
async function downloadImages(product: ScrapedProduct): Promise<void> {
  const dir = path.join(IMAGES_DIR, product.rakutenId);
  await fs.mkdir(dir, { recursive: true });

  for (let i = 0; i < product.imageUrls.length; i++) {
    const url = product.imageUrls[i];
    const ext = url.split(".").pop()?.split("?")[0] || "jpg";
    const destPath = path.join(dir, `${i + 1}.${ext}`);

    // すでに存在する場合はスキップ
    try {
      await fs.access(destPath);
      continue;
    } catch {
      // ファイルが存在しない場合はダウンロード
    }

    try {
      await downloadFile(url, destPath);
    } catch (err) {
      console.warn(`  ⚠ 画像ダウンロード失敗: ${url} → ${err}`);
    }
  }
}

// ─── スクレイピング ───────────────────────────────────────────────────────────

/**
 * カテゴリ一覧ページから商品URLを収集する
 */
async function fetchProductUrlsFromListPage(
  page: import("playwright").Page,
  pageUrl: string
): Promise<string[]> {
  console.log(`  取得中: ${pageUrl}`);
  await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 45000 });
  await sleep(1000);

  const urls = await page.evaluate(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>(
      'a[href*="/gameclothing/"]'
    );
    const result: string[] = [];
    for (const link of links) {
      const href = link.href;
      // 商品ページのURLパターン: /gameclothing/<数字または英数字>/
      if (/\/gameclothing\/[a-zA-Z0-9_-]+\/?$/.test(href) && !href.includes("/c/")) {
        if (!result.includes(href)) result.push(href);
      }
    }
    return result;
  });

  return urls;
}

/**
 * 商品詳細ページから情報を取得する
 */
async function fetchProductDetail(
  page: import("playwright").Page,
  url: string
): Promise<ScrapedProduct | null> {
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    await sleep(500);

    const data = await page.evaluate(() => {
      // ─ 商品名: og:title から取得（最も確実）
      const ogTitle =
        document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content || "";
      // 「【楽天市場】」などの接頭辞を除去
      const fullName = ogTitle.replace(/^【[^】]+】\s*/, "").trim();

      // ─ 価格 (itemprop="price" の content 属性)
      const priceEl = document.querySelector('[itemprop="price"]');
      const priceStr =
        priceEl?.getAttribute("content") ||
        priceEl?.textContent?.replace(/[^0-9]/g, "") ||
        "0";
      const price = parseInt(priceStr, 10) || 0;

      // ─ 商品画像: itemprop="image" の img 要素を優先、og:image をフォールバック
      const imgEls = document.querySelectorAll<HTMLElement>('[itemprop="image"]');
      const imageUrls: string[] = [];
      for (const el of imgEls) {
        const src =
          el.tagName === "IMG"
            ? (el as HTMLImageElement).src
            : el.getAttribute("content") || el.getAttribute("src") || "";
        if (src) {
          const clean = src.split("?")[0];
          if (!imageUrls.includes(clean)) imageUrls.push(clean);
        }
      }
      if (imageUrls.length === 0) {
        const ogImg =
          document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content;
        if (ogImg) imageUrls.push(ogImg.split("?")[0]);
      }

      // ─ 説明文: og:description（itemprop="description" が空の場合がある）
      const description =
        document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content ||
        document.querySelector('[itemprop="description"]')?.textContent?.trim() ||
        "";

      // ─ サイズ（選択肢要素から抽出）
      const sizeEls = document.querySelectorAll(
        'select option, [class*="size"] li, [class*="variant"] option, [class*="sku"] option'
      );
      const sizes: string[] = [];
      for (const el of sizeEls) {
        const text = el.textContent?.trim() || "";
        if (/^(XXS|XS|S|M|L|XL|XXL|2XL|3XL|FREE|ONE SIZE|F|フリー|ワンサイズ)$/i.test(text)) {
          if (!sizes.includes(text.toUpperCase())) sizes.push(text.toUpperCase());
        }
      }

      // ─ 在庫確認 (schema.org availability)
      const availEl = document.querySelector('[itemprop="availability"]');
      const availValue =
        availEl?.getAttribute("href") ||
        availEl?.getAttribute("content") ||
        availEl?.textContent ||
        "";
      const inStock = !availValue.includes("OutOfStock");

      return { fullName, price, imageUrls, description, sizes, inStock };
    });

    if (!data.fullName) {
      console.warn(`  ⚠ 商品名取得失敗: ${url}`);
      return null;
    }

    const rakutenId = extractRakutenId(url);
    const shortName = buildShortName(data.fullName);
    const color = extractColor(data.fullName);
    const category = inferCategory(data.fullName);
    const series = inferSeries(data.fullName);

    return {
      rakutenId,
      rakutenUrl: url,
      fullName: data.fullName,
      shortName,
      price: data.price,
      imageUrls: data.imageUrls.slice(0, 10),
      description: data.description.slice(0, 2000),
      sizes: data.sizes,
      color,
      category,
      series,
      inStock: data.inStock,
    };
  } catch (err) {
    console.warn(`  ⚠ 取得エラー: ${url} → ${err}`);
    return null;
  }
}

// ─── メイン処理 ──────────────────────────────────────────────────────────────

async function main() {
  console.log("=== game clothing ORIGINAL カテゴリ スクレイピング開始 ===\n");

  // 出力ディレクトリを確保
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.mkdir(IMAGES_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    locale: "ja-JP",
  });
  const page = await context.newPage();

  // ─ Step 1: 全ページから商品URLを収集 ─
  console.log("【Step 1】商品URL収集中...");
  const productUrls: string[] = [];

  for (let p = 1; p <= TOTAL_PAGES; p++) {
    const pageUrl =
      p === 1
        ? CATEGORY_URL
        : `${CATEGORY_URL}?p=${p}&s=1`;
    const urls = await fetchProductUrlsFromListPage(page, pageUrl);
    console.log(`  ページ ${p}: ${urls.length}件取得`);
    productUrls.push(...urls);
    if (p < TOTAL_PAGES) await sleep(REQUEST_INTERVAL_MS);
  }

  // 重複除去
  const uniqueUrls = [...new Set(productUrls)];
  console.log(`\n合計 ${uniqueUrls.length} 件の商品URLを収集\n`);

  // ─ Step 2: 各商品の詳細取得 ─
  console.log("【Step 2】商品詳細取得中...");

  // 既存データがあれば読み込んで差分のみ処理
  let existingProducts: ScrapedProduct[] = [];
  try {
    const existing = await fs.readFile(OUTPUT_JSON, "utf-8");
    existingProducts = JSON.parse(existing);
    console.log(`  既存データ: ${existingProducts.length}件`);
  } catch {
    // 初回実行
  }
  const existingIds = new Set(existingProducts.map((p) => p.rakutenId));

  const products: ScrapedProduct[] = [...existingProducts];
  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (let i = 0; i < uniqueUrls.length; i++) {
    const url = uniqueUrls[i];
    const rakutenId = extractRakutenId(url);

    if (existingIds.has(rakutenId)) {
      skipCount++;
      continue;
    }

    console.log(
      `[${i + 1}/${uniqueUrls.length}] ${rakutenId} を取得中...`
    );

    const product = await fetchProductDetail(page, url);
    if (product) {
      products.push(product);
      existingIds.add(product.rakutenId);
      successCount++;

      // 画像ダウンロード
      if (product.imageUrls.length > 0) {
        await downloadImages(product);
        console.log(
          `  ✓ ${product.shortName} | ${product.color} | ${product.category} | 画像${product.imageUrls.length}枚`
        );
      }

      // 10件ごとに中間保存
      if (successCount % 10 === 0) {
        await fs.writeFile(OUTPUT_JSON, JSON.stringify(products, null, 2), "utf-8");
        console.log(`  💾 中間保存: ${products.length}件`);
      }
    } else {
      errorCount++;
    }

    await sleep(REQUEST_INTERVAL_MS);
  }

  // ─ Step 3: 最終保存 ─
  await fs.writeFile(OUTPUT_JSON, JSON.stringify(products, null, 2), "utf-8");

  await browser.close();

  console.log("\n=== スクレイピング完了 ===");
  console.log(`成功: ${successCount}件 | スキップ: ${skipCount}件 | エラー: ${errorCount}件`);
  console.log(`合計保存: ${products.length}件`);
  console.log(`出力先: ${OUTPUT_JSON}`);
  console.log("\n次のステップ:");
  console.log("  1. data/scraped/products.json を目視確認");
  console.log("  2. カラー違い商品のシリーズ分類を手動補正");
  console.log("  3. フェーズ2: シードスクリプト実行へ進む");
}

main().catch((err) => {
  console.error("スクレイピングエラー:", err);
  process.exit(1);
});
