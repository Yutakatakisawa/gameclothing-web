/**
 * スクレイパーのテストスクリプト
 * ページ1から商品URLを数件収集して詳細を1件取得してみる
 */
import { chromium } from "playwright";

const CATEGORY_URL = "https://item.rakuten.co.jp/gameclothing/c/0000000768/";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    locale: "ja-JP",
  });
  const page = await context.newPage();

  console.log("ページ1を取得中...");
  await page.goto(CATEGORY_URL, { waitUntil: "domcontentloaded", timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  // ページタイトル確認
  const title = await page.title();
  console.log("ページタイトル:", title);

  // 商品URLを収集
  const urls = await page.evaluate(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>("a[href]");
    const result: string[] = [];
    for (const link of links) {
      const href = link.href;
      if (
        href.includes("item.rakuten.co.jp/gameclothing/") &&
        !href.includes("/c/") &&
        /\/gameclothing\/[a-zA-Z0-9_-]+\/?(\?.*)?$/.test(href)
      ) {
        const clean = href.split("?")[0].replace(/\/$/, "");
        if (!result.includes(clean)) result.push(clean);
      }
    }
    return result;
  });

  console.log(`\n商品URL数: ${urls.length}`);
  console.log("先頭5件:");
  urls.slice(0, 5).forEach((u, i) => console.log(`  ${i + 1}. ${u}`));

  if (urls.length === 0) {
    // HTMLの構造を確認
    const html = await page.content();
    const snippet = html.substring(0, 3000);
    console.log("\nHTML先頭3000文字:\n", snippet);
  } else {
    // 最初の商品を詳細取得
    const testUrl = urls[0] + "/";
    console.log(`\n商品詳細テスト: ${testUrl}`);
    await page.goto(testUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const detail = await page.evaluate(() => {
      // いくつかのセレクタを試す
      const nameSelectors = [
        ".item_name",
        "h1",
        '[itemprop="name"]',
        ".item-name",
        '[class*="ItemName"]',
      ];
      let name = "";
      for (const sel of nameSelectors) {
        const el = document.querySelector(sel);
        if (el?.textContent?.trim()) {
          name = `${sel}: ${el.textContent.trim().substring(0, 80)}`;
          break;
        }
      }

      const priceSelectors = [
        '[class*="price"]',
        '[itemprop="price"]',
        ".price",
        '[class*="Price"]',
      ];
      let price = "";
      for (const sel of priceSelectors) {
        const el = document.querySelector(sel);
        if (el?.textContent?.trim()) {
          price = `${sel}: ${el.textContent.trim().substring(0, 40)}`;
          break;
        }
      }

      // 画像
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("img"))
        .map(img => img.src)
        .filter(src => src.includes("rakuten") || src.includes("r10s"))
        .slice(0, 3);

      return { name, price, imgs, url: window.location.href };
    });

    console.log("商品名:", detail.name);
    console.log("価格:", detail.price);
    console.log("画像:", detail.imgs);
    console.log("URL:", detail.url);
  }

  await browser.close();
}

main().catch(console.error);
