// Regressione 30/11: gli sfondi full-bleed non devono intercettare i click del menu.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
let pw;
try { pw = await import("playwright"); } catch {}
const skip = !pw ? "Playwright non installato" : !fs.existsSync(path.join(dist, "index.html")) ? "eseguire npm run build" : false;
const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => fs.existsSync(p));
const types = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png",".webp":"image/webp"};

test("gli sfondi decorativi non partecipano al hit testing", () => {
  const css = fs.readFileSync(path.join(root, "src", "stile.css"), "utf8");
  for (const sel of [".eroe-articolo::before", ".intestazione-elenco::before"]) {
    const rule = css.split(sel + " {")[1]?.split("}")[0] || "";
    assert.match(rule, /pointer-events:\s*none\s*;/, sel);
  }
});

test("click reali dal menu degli articoli e degli elenchi: nove lingue, desktop aperto e compatto, mobile", {skip, timeout: 180000}, async () => {
  const server = http.createServer((req,res) => {
    const url = new URL(req.url,"http://localhost");
    const file = path.resolve(dist, "." + decodeURIComponent(url.pathname) + (url.pathname.endsWith("/") ? "index.html" : ""));
    if (!file.startsWith(dist + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404);return res.end();}
    res.writeHead(200,{"content-type":types[path.extname(file)] || "application/octet-stream"});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  let browser;
  try {
    const base = "http://127.0.0.1:" + server.address().port;
    browser = await pw.chromium.launch({...(chrome ? {executablePath:chrome}:{}),args:["--no-sandbox"]});
    const ctx = await browser.newContext({reducedMotion:"reduce"});
    await ctx.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
    const page = await ctx.newPage();
    page.setDefaultTimeout(7000);
    for (const lang of ["it","en","de","es","no","sv","fi","ja","ru"]) {
      const home = lang === "it" ? "/" : "/" + lang + "/";
      await page.goto(base + home);
      const article = await page.locator('main .scheda h3 a, main .scheda h2 a, main .titolo-scheda a').first().getAttribute("href");
      assert.ok(article?.startsWith("/"), lang + ": articolo campione");
      const category = await page.locator(".menu-voce[data-colore]").first().getAttribute("href");
      assert.ok(category?.startsWith("/"), lang + ": categoria campione");
      const sources = [article,category];
      for (const viewport of [{width:1280,height:800},{width:1920,height:900},{width:390,height:844}]) {
        await page.setViewportSize(viewport);
        for (const source of sources) {
          await page.goto(base+source);
          if (viewport.width < 1100) await page.locator("[data-menu-tasto]").click();
          else if (await page.locator("html").getAttribute("data-menu") === "compatto") await page.locator("[data-menu-tasto]").click();
          const link = page.locator('.menu-voce[href="'+home+'"]').first();
          await link.scrollIntoViewIfNeeded();
          const hit = await link.evaluate(el => {const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
          assert.ok(hit, lang+" "+source+" "+viewport.width+": menu coperto");
          await Promise.all([page.waitForURL(base+home),link.click()]);
          if (viewport.width >= 1100) {
            await page.goto(base+source);
            if (await page.locator("html").getAttribute("data-menu") !== "compatto") await page.locator("[data-menu-tasto]").click();
            await Promise.all([page.waitForURL(base+home),page.locator('.menu-voce[href="'+home+'"]').first().click()]);
          }
        }
      }
    }
  } finally {if(browser) await browser.close(); await new Promise(resolve=>server.close(resolve));}
});
