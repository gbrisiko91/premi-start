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

// Revisione Claude del 29/11 (PR #108): articoli agganciati al menu e «Le ultime» sempre simmetriche.
const LARGHEZZE_WIDE = [
  { width: 1600, height: 900 }, { width: 1920, height: 1080 }, { width: 2200, height: 1200 },
  { width: 2560, height: 1440 }, { width: 3440, height: 1440 }, { width: 3840, height: 2160 }
];

test("Adaptive Wide Layout: «Le ultime» solo 3 o 6 colonne, righe complete e card contenute", { skip: salta }, () => conBrowser(async (page, base) => {
  for (const viewport of LARGHEZZE_WIDE) for (const compatto of [false, true]) {
    await page.setViewportSize(viewport);
    await page.goto(base + "/");
    if (compatto) await page.click("[data-menu-tasto]");
    const info = await page.evaluate(() => {
      const sez = document.querySelector(".homepage-ultime"), g = sez.querySelector(".griglia");
      const card = [...g.children].map((c) => c.getBoundingClientRect());
      const testa = sez.querySelector(".blocco-heading").getBoundingClientRect(), gr = g.getBoundingClientRect();
      return {
        stato: document.documentElement.dataset.menu || "esteso",
        colonne: getComputedStyle(g).gridTemplateColumns.split(" ").length, card: card.length,
        minW: Math.min(...card.map((r) => r.width)), maxW: Math.max(...card.map((r) => r.width)),
        righe: new Set(card.map((r) => Math.round(r.top))).size,
        allineata: Math.abs(testa.right - gr.right) < 2 && Math.abs(testa.left - gr.left) < 2,
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
      };
    });
    const msg = JSON.stringify({ viewport, compatto, ...info });
    assert.equal(info.stato, compatto ? "compatto" : "esteso", msg);
    assert.ok([3, 6].includes(info.colonne), msg);
    assert.equal(info.card % info.colonne, 0, msg);
    assert.equal(info.righe, info.card / info.colonne, msg);
    assert.ok(info.maxW <= 28 * info.rem + 1, msg); // nessun ingrandimento oltre 28rem (+13% rispetto a main)
    assert.ok(info.minW >= 19 * info.rem - 1, msg); // mai più strette del minimo della griglia
    assert.ok(info.allineata && info.scroll <= 1, msg);
    if (compatto) await page.click("[data-menu-tasto]");
  }
}));

test("Adaptive Wide Layout: l'articolo resta vicino al menu e i correlati seguono la colonna", { skip: salta }, () => conBrowser(async (page, base) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(base + "/");
  const href = await page.locator(".carosello-titolo a").first().getAttribute("href");
  for (const viewport of LARGHEZZE_WIDE) {
    await page.setViewportSize(viewport);
    await page.goto(new URL(href, base).href);
    const info = await page.evaluate(() => {
      const menu = document.querySelector(".menu-laterale").getBoundingClientRect();
      const art = document.querySelector("article.articolo").getBoundingClientRect();
      const corr = document.querySelector(".correlati")?.getBoundingClientRect();
      return { distanza: art.left - menu.right, larghezza: art.width, corr: corr ? Math.abs(corr.left - art.left) : 0,
        scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize) };
    });
    const msg = JSON.stringify({ viewport, ...info });
    assert.ok(info.distanza >= 0 && info.distanza <= 12 * info.rem, msg); // prima della revisione: fino a ~47rem
    assert.ok(info.larghezza <= 46 * info.rem + 1, msg);
    assert.ok(info.corr < 2 && info.scroll <= 1, msg);
  }
}));

test("Adaptive Wide Layout: sotto 1600px le nuove regole non si applicano", { skip: salta }, () => conBrowser(async (page, base) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }, { width: 1599, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto(base + "/");
    const info = await page.evaluate(() => ({
      contenitore: getComputedStyle(document.querySelector("main")).containerType,
      sezione: getComputedStyle(document.querySelector(".homepage-ultime")).maxWidth
    }));
    assert.deepEqual(info, { contenitore: "normal", sezione: "none" }, JSON.stringify(viewport));
    const href = await page.locator(".carosello-titolo a").first().getAttribute("href");
    await page.goto(new URL(href, base).href);
    const centrato = await page.evaluate(() => {
      const a = document.querySelector("article.articolo"), m = a.parentElement.getBoundingClientRect(), r = a.getBoundingClientRect();
      const cs = getComputedStyle(a);
      return Math.abs((r.left - m.left - parseFloat(getComputedStyle(a.parentElement).paddingLeft)) - (m.right - r.right - parseFloat(getComputedStyle(a.parentElement).paddingRight))) < 2 || cs.marginLeft === cs.marginRight;
    });
    assert.ok(centrato, JSON.stringify(viewport));
  }
}));
