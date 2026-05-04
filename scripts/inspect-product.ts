/**
 * 商品詳細ページのHTML構造を調査する
 */
import { chromium } from "playwright";
import * as fs from "fs/promises";

const TEST_URL = "https://item.rakuten.co.jp/gameclothing/10021686/";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    locale: "ja-JP",
  });
  const page = await context.newPage();

  console.log("商品ページ取得中:", TEST_URL);
  await page.goto(TEST_URL, { waitUntil: "networkidle", timeout: 45000 });
  await new Promise(r => setTimeout(r, 2000));

  const info = await page.evaluate(() => {
    // h1~h3 タグの内容をすべて取得
    const headings: string[] = [];
    for (const h of document.querySelectorAll("h1, h2, h3")) {
      const t = h.textContent?.trim();
      if (t) headings.push(`${h.tagName}: ${t.substring(0, 100)}`);
    }

    // "price" を含むクラスの要素
    const priceEls: string[] = [];
    document.querySelectorAll("[class]").forEach(el => {
      const cls = el.className;
      if (typeof cls === "string" && cls.toLowerCase().includes("price")) {
        const t = el.textContent?.trim().substring(0, 60);
        if (t) priceEls.push(`class="${cls.substring(0,60)}": ${t}`);
      }
    });

    // meta タグから情報取得
    const metas: Record<string, string> = {};
    document.querySelectorAll("meta[property], meta[name]").forEach(m => {
      const key = m.getAttribute("property") || m.getAttribute("name") || "";
      const val = m.getAttribute("content") || "";
      if (key && val && val.length < 200) metas[key] = val;
    });

    // 商品画像 (サムネイルや商品画像)
    const productImgs: string[] = [];
    document.querySelectorAll("img").forEach(img => {
      const src = img.src;
      const alt = img.alt || "";
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      if (
        src &&
        !src.includes("banner") &&
        !src.includes("logo") &&
        !src.includes("icon") &&
        !src.includes("gif") &&
        (src.includes("shop.r10s") || src.includes("tshop") || src.includes("thumbnail") || w > 100)
      ) {
        productImgs.push(`${w}x${h} alt="${alt.substring(0,30)}" src=${src.substring(0,80)}`);
      }
    });

    // JSON-LD schema
    const schemas: string[] = [];
    document.querySelectorAll('script[type="application/ld+json"]').forEach(s => {
      try {
        const obj = JSON.parse(s.textContent || "{}");
        schemas.push(JSON.stringify(obj).substring(0, 300));
      } catch {}
    });

    // itemprop
    const itemProps: string[] = [];
    document.querySelectorAll("[itemprop]").forEach(el => {
      const prop = el.getAttribute("itemprop");
      const t = (el.textContent?.trim() || el.getAttribute("content") || "").substring(0, 80);
      if (prop && t) itemProps.push(`[itemprop="${prop}"]: ${t}`);
    });

    return { headings, priceEls, metas, productImgs, schemas, itemProps };
  });

  console.log("\n=== headings ===");
  info.headings.forEach(h => console.log(" ", h));

  console.log("\n=== price elements ===");
  info.priceEls.slice(0, 10).forEach(p => console.log(" ", p));

  console.log("\n=== meta tags ===");
  Object.entries(info.metas).forEach(([k, v]) => console.log(`  ${k}: ${v.substring(0, 100)}`));

  console.log("\n=== product images ===");
  info.productImgs.slice(0, 10).forEach(img => console.log(" ", img));

  console.log("\n=== JSON-LD ===");
  info.schemas.forEach(s => console.log(" ", s));

  console.log("\n=== itemprop ===");
  info.itemProps.slice(0, 15).forEach(p => console.log(" ", p));

  // HTMLも保存
  const html = await page.content();
  await fs.writeFile("/d/projects/gameclothing-web/data/page-debug.html", html, "utf-8");
  console.log("\nHTML保存完了: data/page-debug.html");

  await browser.close();
}

main().catch(console.error);
