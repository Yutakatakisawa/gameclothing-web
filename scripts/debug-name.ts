import { chromium } from "playwright";
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto("https://item.rakuten.co.jp/gameclothing/10021686/", { waitUntil: "networkidle", timeout: 45000 });
  const result = await page.evaluate(() => {
    const nameEl = document.querySelector('[itemprop="name"]');
    const raw = nameEl?.textContent || "";
    return {
      textContent: raw.substring(0, 80),
      innerText: ((nameEl as HTMLElement)?.innerText || "").substring(0, 80),
      // ゼロ幅スペース除去後
      cleaned: raw.replace(/[\u200B-\u200D\uFEFF\u0000-\u001F]/g, "").trim().substring(0, 80),
      codes: [...raw.substring(0, 20)].map(c => c.charCodeAt(0)),
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content")?.substring(0, 100),
    };
  });
  console.log(JSON.stringify(result, null, 2));
  await browser.close();
})();
