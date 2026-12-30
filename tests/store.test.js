// Run: node tests/store.test.js   (needs Playwright with Chromium)
const { chromium } = require("playwright");
const assert = require("assert"), path = require("path");
const URL_ = "file://" + path.resolve(__dirname, "../index.html");
const shots = process.env.SHOTS;
const tests = {
  async "every page fits every width without errors"(b) {
    await Promise.all([320, 390, 768, 1024, 1366].map(async w => {
      const p = await b.newPage(), errs = [];
      await p.setViewportSize({ width: w, height: 850 });
      p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type() === "error" && errs.push(m.text()));
      await p.goto(URL_);
      await p.evaluate(() => localStorage.setItem("otc-cart-v1", '{"bp-monitor":1,"paracetamol-500":2}')); await p.reload();
      for (const [n, h] of Object.entries({ home: "/", shop: "/shop", product: "/product/paracetamol-500", cart: "/cart", checkout: "/checkout", help: "/help", missing: "/zzz" })) {
        await p.goto(URL_ + "#" + h);
        await p.waitForTimeout(100); // hashchange renders asynchronously
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 0, `${n} overflows by ${over}px at ${w}`);
        assert.equal(await p.locator("h1").count(), 1, n + " h1");
        if (shots && (w === 390 || w === 1366)) await p.screenshot({ path: `${shots}/${n}-${w}.png`, fullPage: true });
      }
      assert.deepEqual(errs, []);
    }));
  },
  async "cart respects limits, persists and totals correctly"(b) {
    const p = await b.newPage(); await p.goto(URL_ + "#/product/paracetamol-500");
    await p.click("#detail-add-paracetamol-500"); await p.click("#detail-more-paracetamol-500");
    assert(await p.locator("#detail-more-paracetamol-500").isDisabled());
    assert.equal(await p.evaluate(() => document.activeElement.id), "detail-less-paracetamol-500");
    await p.reload(); await p.goto(URL_ + "#/cart");
    assert.match(await p.locator(".total").innerText(), /5,100/); // 2 x 1800 + 1500
    await p.click("[data-remove]"); assert.match(await p.locator("h1").innerText(), /empty/);
  },
  async "free delivery and tampered cart data"(b) {
    const p = await b.newPage(); await p.goto(URL_);
    await p.evaluate(() => localStorage.setItem("otc-cart-v1", '{"bp-monitor":99,"loratadine-10":1,"nope":3,"ors":-2}'));
    await p.reload(); await p.goto(URL_ + "#/cart");
    assert.match(await p.locator("h1").innerText(), /\(2\)/);
    assert.match(await p.locator(".total").innerText(), /64,000/);
  },
  async "filters, sort, search and back button"(b) {
    const p = await b.newPage(); await p.setViewportSize({ width: 1366, height: 850 }); await p.goto(URL_ + "#/shop?cat=skin");
    assert.equal(await p.locator(".card").count(), 3);
    await p.selectOption("#f-sort", "high");
    await p.waitForFunction(() => location.hash.includes("sort=high"));
    assert.match(await p.locator(".card h3").first().innerText(), /Sunscreen/);
    await p.fill("#f-max", "2000"); await p.press("#f-max", "Enter");
    await p.waitForFunction(() => document.querySelectorAll(".card").length === 2);
    await p.goBack(); await p.waitForFunction(() => document.querySelectorAll(".card").length === 3);
    await p.fill("#q", "ibuprofen"); await p.press("#q", "Enter");
    await p.waitForFunction(() => document.querySelectorAll(".card").length === 1);
  },
  async "banner and product rows move, licence link works"(b) {
    const p = await b.newPage(); await p.setViewportSize({ width: 1366, height: 850 }); await p.goto(URL_);
    for (const box of [".slider", ".row.red + .row .roll"]) {
      const at = () => p.locator(box + " [data-roll]").evaluate(e => e.scrollLeft);
      await p.click(box + " .next"); await p.waitForFunction(s => document.querySelector(s).scrollLeft > 50, box + " [data-roll]");
      assert(await at() > 50);
    }
    const widths = await p.locator(".row li").evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().width)));
    assert(Math.max(...widths) - Math.min(...widths) <= 1, "cards differ in width");
    await p.waitForFunction(() => document.querySelectorAll(".dots i")[1].classList.contains("on"));
    await p.click("[data-licence]"); assert.equal(await p.evaluate(() => document.activeElement.id), "licence");
    await p.click(".minicard >> nth=0"); await p.waitForSelector(".detail");
  },
  async "search text is escaped"(b) {
    const p = await b.newPage(); await p.goto(URL_);
    await p.fill("#q", '<img src=x onerror="window.bad=1">'); await p.press("#q", "Enter");
    await p.waitForSelector(".empty"); assert.equal(await p.evaluate(() => window.bad), undefined);
    assert.equal(await p.locator("main img").count(), 0);
  },
  async "checkout validates and never claims an order"(b) {
    const p = await b.newPage(); await p.goto(URL_ + "#/product/ors"); await p.click("[data-add=ors]"); await p.goto(URL_ + "#/checkout");
    await p.fill("#name", "Test"); await p.fill("#phone", "123"); await p.fill("#address", "1 Test St"); await p.fill("#city", "Lagos"); await p.check("#read");
    await p.click("#checkout button"); assert.equal(await p.locator("#checkout").count(), 1);
    await p.fill("#phone", "08012345678"); await p.click("#checkout button");
    assert.match(await p.locator("main").innerText(), /No order was placed/);
  }
};
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(Object.entries(tests).map(async ([n, f]) => {
    const c = await b.newContext(); c.setDefaultTimeout(10000);
    try { await f(c); console.log("ok   " + n); } catch (e) { bad++; console.log("FAIL " + n + "\n     " + e.message); }
    await c.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
