/**
 * 修正後のセレクタで商品詳細2件を取得してみるテスト
 */
import { chromium } from "playwright";

function toWindowsPath(p: string): string {
  return p.replace(/^\/([a-zA-Z])\//, "$1:/").replace(/\//g, "\\");
}

const TEST_URLS = [
  "https://item.rakuten.co.jp/gameclothing/10021686/",
  "https://item.rakuten.co.jp/gameclothing/10021687/",
];

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    locale: "ja-JP",
  });
  const page = await context.newPage();

  for (const url of TEST_URLS) {
    console.log("\n====", url);
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    await new Promise(r => setTimeout(r, 500));

    const data = await page.evaluate(() => {
      const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content || "";
      const fullName = ogTitle.replace(/^【[^】]+】\s*/, "").trim();

      const priceEl = document.querySelector('[itemprop="price"]');
      const priceStr = priceEl?.getAttribute("content") || priceEl?.textContent?.replace(/[^0-9]/g, "") || "0";
      const price = parseInt(priceStr, 10) || 0;

      const imgEls = document.querySelectorAll<HTMLElement>('[itemprop="image"]');
      const imageUrls: string[] = [];
      for (const el of imgEls) {
        const src = el.tagName === "IMG" ? (el as HTMLImageElement).src : (el.getAttribute("content") || "");
        if (src && !imageUrls.includes(src.split("?")[0])) imageUrls.push(src.split("?")[0]);
      }

      const description = (
        document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content ||
        document.querySelector('[itemprop="description"]')?.textContent?.trim() || ""
      ).substring(0, 100);

      const availEl = document.querySelector('[itemprop="availability"]');
      const availValue = availEl?.getAttribute("href") || availEl?.getAttribute("content") || availEl?.textContent || "";
      const inStock = !availValue.includes("OutOfStock");

      return { fullName, price, imageUrls, description, inStock };
    });

    console.log("名前:", data.fullName.substring(0, 60));
    console.log("価格:", data.price, "円");
    console.log("画像:", data.imageUrls.length, "枚", data.imageUrls[0]?.substring(0, 60));
    console.log("説明:", data.description.substring(0, 60));
    console.log("在庫:", data.inStock ? "あり" : "なし");

    await new Promise(r => setTimeout(r, 3000));
  }

  await browser.close();
  console.log("\nテスト完了");
}

main().catch(console.error);
