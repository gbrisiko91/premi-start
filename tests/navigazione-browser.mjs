// Navigation Update: regressioni di comportamento in un browser reale (revisione ChatGPT del 28/11).
// Facoltativo: richiede Playwright e un Chrome/Chromium già presenti sulla macchina (nessuna dipendenza aggiunta al progetto).
// Uso: npm run build && npm run test:browser   (CHROME_PATH=/percorso/chrome per scegliere il browser)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const DIST = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "dist");
let playwright = null;
try { playwright = await import("playwright"); } catch { /* non installato: i test vengono saltati */ }
const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
const salta = !playwright ? "Playwright non installato" : !fs.existsSync(path.join(DIST, "index.html")) ? "eseguire prima npm run build" : false;

const TIPI = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
function server() {
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(DIST, path.normalize(p));
    if (!file.startsWith(DIST) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TIPI[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((r) => s.listen(0, "127.0.0.1", () => r(s)));
}

async function conBrowser(fn, { javaScript = true } = {}) {
  const srv = await server();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await playwright.chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: ["--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: javaScript, reducedMotion: "reduce" });
  // Solo risorse locali: nessuna richiesta verso immagini esterne.
  await ctx.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  try { await fn(page, base); } finally { await browser.close(); srv.close(); }
}
const attivo = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return { id: el.id, dati: Object.keys(el.dataset).join(","), nelMenu: !!el.closest("[data-menu]"), visibile: el.getClientRects().length > 0 };
});

test("pannello mobile modale: dialog, resto della pagina inerte, Escape ripristina e restituisce il fuoco", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.goto(`${base}/`);
  await page.click("[data-menu-tasto]");
  const aperto = await page.evaluate(() => {
    const m = document.querySelector("[data-menu]");
    const esterni = [document.querySelector(".testata"), document.querySelector("main"), document.querySelector("footer"), document.querySelector(".salta")];
    return { role: m.getAttribute("role"), modal: m.getAttribute("aria-modal"), menuInerte: m.inert, esterniInerti: esterni.every((e) => e.inert) };
  });
  assert.deepEqual(aperto, { role: "dialog", modal: "true", menuInerte: false, esterniInerti: true });
  await page.keyboard.press("Escape");
  const chiuso = await page.evaluate(() => ({
    role: document.querySelector("[data-menu]").getAttribute("role"),
    inerti: [".testata", "main", "footer"].filter((s) => document.querySelector(s).inert),
  }));
  assert.deepEqual(chiuso, { role: null, inerti: [] });
  assert.equal((await attivo(page)).dati, "menuTasto");
}));

test("ancora della stessa homepage: il fuoco va sulla sezione, non resta su un link nascosto", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.goto(`${base}/`);
  await page.click("[data-menu-tasto]");
  await page.click('.menu-voce[href="/#checkpoint"]');
  assert.equal((await attivo(page)).id, "checkpoint");
  assert.ok(page.url().endsWith("/#checkpoint"));
  assert.equal(await page.evaluate(() => document.querySelector("main").inert), false);
  // Anche su desktop, dal menu laterale sempre visibile.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.focus('.menu-voce[href="/#t-ultime"]');
  await page.keyboard.press("Enter");
  assert.equal((await attivo(page)).id, "t-ultime");
}));

test("cambio di breakpoint con il pannello aperto: il fuoco non va perso", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.goto(`${base}/`);
  await page.click("[data-menu-tasto]");                   // fuoco su «Chiudi», che su desktop sparisce
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(100);
  let a = await attivo(page);
  assert.ok(a.visibile && a.dati === "menuTasto", JSON.stringify(a));
  assert.equal(await page.evaluate(() => document.querySelector("main").inert), false);
  await page.focus('.menu-voce[href="/quiz/"]');           // da desktop a mobile con il fuoco nel menu laterale
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  a = await attivo(page);
  assert.ok(a.visibile && !a.nelMenu && a.dati === "menuTasto", JSON.stringify(a));
}));

test("modalità compressa: suggerimento visibile da tastiera e chiudibile con Escape", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/`);
  await page.click("[data-menu-tasto]");
  await page.focus("[data-menu-tasto]");
  for (let i = 0; i < 30 && !(await page.evaluate(() => document.activeElement.matches(".menu-voce"))); i++) await page.keyboard.press("Tab");
  assert.ok(await page.evaluate(() => document.activeElement.matches(".menu-voce")), "voce del menu raggiunta con Tab");
  const testo = await page.evaluate(() => { const s = document.querySelector(".menu-suggerimento"); return s.hidden ? "" : s.textContent; });
  assert.equal(testo, await page.evaluate(() => document.activeElement.querySelector(".menu-etichetta").textContent));
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => document.querySelector(".menu-suggerimento").hidden), true);
}));

test("senza JavaScript: il pannello si apre e il «Chiudi» porta al pulsante della testata", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.goto(`${base}/`);
  await page.click("[data-menu-ancora]");
  assert.ok(await page.isVisible('.menu-voce[href="/quiz/"]'));
  await page.click("[data-menu-chiudi-ancora]");
  assert.ok(page.url().endsWith("#menu-apri"));
  assert.equal(await page.isVisible('.menu-voce[href="/quiz/"]'), false);
}, { javaScript: false }));

test("selettore lingue sopra il carosello: tutte le voci raggiungibili anche su mobile", { skip: salta }, () => conBrowser(async (page, base) => {
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto(base + "/");
    await page.click(".lingue summary");
    const lista = page.locator(".lingue ul");
    assert.equal(await lista.locator("a").count(), 9);
    const ultimo = lista.locator("a").last();
    await ultimo.scrollIntoViewIfNeeded();
    const risultato = await ultimo.evaluate(el => {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      return { davanti: el.contains(document.elementFromPoint(x, y)), inVista: y >= 0 && y < innerHeight };
    });
    assert.deepEqual(risultato, { davanti: true, inVista: true }, JSON.stringify(viewport));
  }
}));

test("Adaptive Wide Layout: margini, colonne e leggibilità su monitor grandi", { skip: salta }, () => conBrowser(async (page, base) => {
  for (const viewport of [
    { width: 1600, height: 900 }, { width: 1920, height: 1080 },
    { width: 2560, height: 1440 }, { width: 3440, height: 1440 },
    { width: 3840, height: 2160 }
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(base + "/");
    await page.locator(".eroe-carosello").waitFor();
    const layout = await page.evaluate(() => {
      const rect = s => document.querySelector(s).getBoundingClientRect();
      const shell = rect(".impianto"), header = rect(".testata-riga");
      const menu = rect(".menu-laterale"), main = rect("main");
      const hero = rect(".carosello"), side = rect(".home-affianco");
      const w = document.documentElement.clientWidth;
      return {
        w, shell: shell.width, header: header.width, leftAligned: Math.abs(shell.left - header.left) < 2,
        menu: menu.width, main: main.width, hero: hero.width, side: side.width,
        inOrder: menu.right <= main.left + 1 && hero.right <= side.left + 1 && side.right <= main.right + 1,
        scroll: document.documentElement.scrollWidth,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
      };
    });
    assert.ok(Math.abs(layout.shell - Math.min(layout.w * .96, 160 * layout.rem)) < 2, JSON.stringify(layout));
    assert.ok(Math.abs(layout.header - layout.shell) < 2 && layout.leftAligned, JSON.stringify(layout));
    assert.ok(layout.inOrder && layout.hero > layout.side, JSON.stringify(layout));
    assert.ok(layout.scroll <= layout.w + 1, JSON.stringify(layout));
    if (viewport.width >= 1920) assert.ok(layout.main > 78 * layout.rem, JSON.stringify(layout));
    await page.click("[data-menu-tasto]");
    const compatto = await page.evaluate(() => ({
      menu: document.querySelector(".menu-laterale").getBoundingClientRect().width,
      main: document.querySelector("main").getBoundingClientRect().width,
      stato: document.documentElement.dataset.menu
    }));
    assert.equal(compatto.stato, "compatto");
    assert.ok(compatto.menu < layout.menu && compatto.main > layout.main);
    await page.click("[data-menu-tasto]");
  }
  const href = await page.locator(".carosello-titolo a").first().getAttribute("href");
  assert.ok(href);
  await page.goto(new URL(href, base).href);
  const articolo = await page.locator("article.articolo").evaluate(el => ({
    width: el.getBoundingClientRect().width,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
  }));
  assert.ok(articolo.width <= 46 * articolo.rem + 1, JSON.stringify(articolo));
}));

test("Adaptive Wide Layout: non si attiva su smartphone, tablet e desktop compatti", { skip: salta }, () => conBrowser(async (page, base) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto(base + "/");
    const info = await page.evaluate(() => ({
      max: getComputedStyle(document.querySelector(".impianto")).maxWidth,
      main: getComputedStyle(document.querySelector("main")).maxWidth,
      w: document.documentElement.clientWidth,
      scroll: document.documentElement.scrollWidth,
      rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
    }));
    assert.equal(parseFloat(info.max), 96 * info.rem);
    assert.equal(parseFloat(info.main), 78 * info.rem);
    assert.ok(info.scroll <= info.w + 1, JSON.stringify(info));
  }
}));
