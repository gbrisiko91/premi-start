// SC-ANALYTICS-01: collaudo in Chrome. Le richieste a Google sono intercettate: nessun dato lascia la macchina.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONSENSO } from "../strumenti/consenso.mjs";

const DIST = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), "dist");
let pw = null;
try { pw = await import("playwright"); } catch { /* non installato: i test vengono saltati */ }
const skip = !pw ? "Playwright non installato" : !fs.existsSync(path.join(DIST, "index.html")) ? "eseguire prima npm run build" : false;
const chrome = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
const TIPI = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp" };
const PROD = "https://soffiacartuccia.it";
const LINGUE = Object.keys(CONSENSO);
const home = (l) => (l === "it" ? "/" : `/${l}/`);
// Sostituto fedele al tag reale: si avvia da solo con «js», ignora i parametri di «config» e legge solo quelli di «set».
// Senza cookie_expires usa la durata reale osservata (400 giorni); senza page_location invia l'indirizzo completo.
const FINTO = `(()=>{const id="G-NEVJW1PHM5";let campi={},inviato=false;const elabora=(a)=>{a=[...a];
if(a[0]==="set")Object.assign(campi,a[1]);
if(a[0]!=="js"||inviato||window["ga-disable-"+id])return;inviato=true;
const durata=campi.cookie_expires||400*86400;
for(const n of ["_ga","_ga_NEVJW1PHM5"])document.cookie=n+"=GS2.1; path=/; domain=.soffiacartuccia.it; max-age="+durata;
fetch("https://region1.google-analytics.com/g/collect?en=page_view&dl="+encodeURIComponent(campi.page_location||location.href)+"&dr="+encodeURIComponent(campi.page_referrer??document.referrer)+"&ngs="+(campi.allow_google_signals===false?1:0)+"&npa="+(campi.allow_ad_personalization_signals===false?1:0),{mode:"no-cors"})};
window.dataLayer.forEach(elabora);const p=window.dataLayer.push.bind(window.dataLayer);window.dataLayer.push=(a)=>{elabora(a);return p(a)}})()`;

let browser;
test.before(async () => { if (!skip) browser = await pw.chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: ["--no-sandbox"] }); });
test.after(async () => browser?.close());

async function apri({ viewport = { width: 1366, height: 800 }, origine = PROD, ...opzioni } = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion: "reduce", ...opzioni });
  const google = [];
  await ctx.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (/google|doubleclick/.test(u.hostname)) {
      google.push(u);
      return u.pathname === "/gtag/js" ? r.fulfill({ contentType: "text/javascript", body: FINTO }) : r.fulfill({ status: 204 });
    }
    if (u.origin !== origine) return r.abort();
    let f = path.join(DIST, decodeURIComponent(u.pathname), u.pathname.endsWith("/") ? "index.html" : "");
    let status = 200;
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { f = path.join(DIST, "404.html"); status = 404; }
    return r.fulfill({ status, contentType: TIPI[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
  const page = await ctx.newPage();
  const errori = [];
  page.on("pageerror", (e) => errori.push(e.message));
  const viste = () => google.filter((u) => u.pathname === "/g/collect");
  const cookie = async () => (await ctx.cookies()).filter((c) => c.name.startsWith("_ga")).length;
  return { ctx, page, google, viste, cookie, errori, origine };
}
const pausa = (page) => page.waitForTimeout(250);
const RIQUADRO = "[data-consenso]";

for (const [nome, viewport] of [["desktop", { width: 1366, height: 800 }], ["mobile", { width: 390, height: 844 }]]) {
  test(`${nome}: nove lingue, niente prima del consenso, accetta, una sola vista, revoca`, { skip, timeout: 180000 }, async () => {
    for (const l of LINGUE) {
      const { ctx, page, google, viste, cookie, errori } = await apri({ viewport });
      await page.goto(PROD + home(l));
      await page.mouse.wheel(0, 2000);
      await pausa(page);
      assert.ok(await page.locator(RIQUADRO).isVisible(), l);
      assert.equal(google.length, 0, `${l}: richiesta a Google prima del consenso`);
      assert.equal(await cookie(), 0, l);
      const misure = await page.evaluate(() => {
        const r = document.querySelector("[data-consenso]").getBoundingClientRect();
        const b = [...document.querySelectorAll("[data-consenso] button")].map((x) => { const s = getComputedStyle(x); return [s.backgroundColor, s.color, s.borderColor, x.offsetHeight].join(); });
        return { alto: r.height / innerHeight, dentro: r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth, uguali: new Set(b).size, scorrimento: document.documentElement.scrollWidth > innerWidth };
      });
      assert.ok(misure.dentro && misure.alto < 0.5, `${l}: ${JSON.stringify(misure)}`);
      assert.equal(misure.uguali, 1, `${l}: le tre scelte devono avere la stessa evidenza`);
      assert.equal(misure.scorrimento, false, l);
      await page.getByRole("button", { name: CONSENSO[l].accetta, exact: true }).click();
      await pausa(page);
      assert.equal(google.filter((u) => u.pathname === "/gtag/js").length, 1, l);
      assert.equal(viste().length, 1, l);
      assert.equal(viste()[0].searchParams.get("ngs") + viste()[0].searchParams.get("npa"), "11", `${l}: segnali pubblicitari`);
      for (const c of (await ctx.cookies()).filter((x) => x.name.startsWith("_ga"))) assert.ok(c.expires - Date.now() / 1000 <= 180 * 86400 + 60, `${l}: ${c.name} dura più di 180 giorni`);
      await page.goto(PROD + home(l));
      await pausa(page);
      assert.equal(await page.locator(RIQUADRO).isVisible(), false, l);
      assert.equal(viste().length, 2, `${l}: una vista per pagina`);
      assert.equal(await cookie(), 2, l);
      await page.getByRole("button", { name: CONSENSO[l].preferenze }).click();
      assert.equal(await page.locator("[data-consenso-stato]").innerText(), CONSENSO[l].statoSi);
      await page.getByRole("button", { name: CONSENSO[l].rifiuta, exact: true }).click();
      assert.equal(await cookie(), 0, `${l}: cookie non cancellati`);
      const prima = google.length;
      await page.goto(PROD + home(l));
      await pausa(page);
      assert.equal(google.length, prima, `${l}: invio dopo la revoca`);
      assert.deepEqual(errori, [], l);
      await ctx.close();
    }
  });
}

test("schermo di 320 px: «Rifiuta» e «Accetta» larghi uguali e testo intero in nove lingue", { skip, timeout: 120000 }, async () => {
  for (const l of LINGUE) {
    const { ctx, page } = await apri({ viewport: { width: 320, height: 640 } });
    await page.goto(PROD + home(l));
    const m = await page.evaluate(() => {
      const b = [...document.querySelectorAll("[data-consenso-scelta]")];
      const r = document.querySelector("[data-consenso]").getBoundingClientRect();
      return { larghezze: b.map((x) => Math.round(x.getBoundingClientRect().width)), tagliati: b.some((x) => x.scrollWidth > x.clientWidth), dentro: r.top >= 0 && r.bottom <= innerHeight };
    });
    assert.equal(m.larghezze[0], m.larghezze[1], `${l}: ${JSON.stringify(m)}`);
    assert.ok(!m.tagliati && m.dentro, `${l}: ${JSON.stringify(m)}`);
    await ctx.close();
  }
});

test("rifiuto e X: nessuna richiesta, scelta ricordata per 6 mesi e poi richiesta di nuovo", { skip, timeout: 60000 }, async () => {
  for (const sel of ['[data-consenso-scelta="no"]', "[data-consenso-chiudi]"]) {
    const { ctx, page, google } = await apri();
    await page.goto(PROD + "/");
    await page.locator(sel).click();
    await page.goto(PROD + "/privacy/");
    await pausa(page);
    assert.equal(await page.locator(RIQUADRO).isVisible(), false);
    const invecchia = (giorni) => page.evaluate((g) => { const v = JSON.parse(localStorage["sc-consenso"]); v.data = new Date(Date.now() - g * 864e5).toISOString(); localStorage["sc-consenso"] = JSON.stringify(v); }, giorni);
    await invecchia(170);
    await page.reload();
    assert.equal(await page.locator(RIQUADRO).isVisible(), false);
    await invecchia(186);
    await page.reload();
    assert.equal(await page.locator(RIQUADRO).isVisible(), true);
    assert.equal(google.length, 0);
    await ctx.close();
  }
});

test("prova del consenso: data, pulsante e versione del testo, solo nel browser e senza identificativi", { skip, timeout: 60000 }, async () => {
  for (const [sel, statistiche, azione] of [['[data-consenso-scelta="si"]', true, "accetta"], ['[data-consenso-scelta="no"]', false, "rifiuta"], ["[data-consenso-chiudi]", false, "chiudi"]]) {
    const { ctx, page, google } = await apri();
    const inviate = [];
    page.on("request", (r) => inviate.push(r.url() + (r.postData() || "")));
    await page.goto(PROD + "/de/");
    const versione = await page.locator(RIQUADRO).getAttribute("data-versione");
    assert.match(versione, /^de-\d{4}-\d{2}-\d{2}-[0-9a-f]{10}$/);
    await page.locator(sel).click();
    await pausa(page);
    const voce = await page.evaluate(() => JSON.parse(localStorage["sc-consenso"]));
    assert.deepEqual(Object.keys(voce).sort(), ["azione", "data", "statistiche", "testo", "v"]);
    assert.deepEqual([voce.statistiche, voce.azione, voce.testo], [statistiche, azione, versione]);
    assert.ok(Math.abs(Date.now() - new Date(voce.data)) < 60000);
    assert.ok(![...inviate, ...google.map(String)].some((u) => decodeURIComponent(u).includes(versione)), "la prova non lascia il browser");
    await ctx.close();
  }
});

test("consenso scaduto o illeggibile: nessun tag e cookie residui cancellati", { skip, timeout: 60000 }, async () => {
  for (const valore of [JSON.stringify({ v: 1, statistiche: true, data: "2020-01-01T00:00:00Z" }), JSON.stringify({ v: 0, statistiche: true, data: new Date().toISOString() }), "{rotto", "null"]) {
    const { ctx, page, google, cookie } = await apri();
    await ctx.addInitScript((v) => localStorage.setItem("sc-consenso", v), valore);
    await ctx.addCookies([{ name: "_ga", value: "x", domain: ".soffiacartuccia.it", path: "/" }]);
    await page.goto(PROD + "/");
    await pausa(page);
    assert.equal(await page.locator(RIQUADRO).isVisible(), true);
    assert.equal(google.length, 0);
    assert.equal(await cookie(), 0);
    await ctx.close();
  }
});

test("revoca in una scheda: vale subito nell'altra", { skip, timeout: 60000 }, async () => {
  const { ctx, page, viste } = await apri();
  await page.goto(PROD + "/");
  await page.locator('[data-consenso-scelta="si"]').click();
  const altra = await ctx.newPage();
  await altra.goto(PROD + "/privacy/");
  await altra.locator("[data-consenso-apri]").click();
  await altra.locator('[data-consenso-scelta="no"]').click();
  await pausa(page);
  assert.equal(await page.evaluate(() => window["ga-disable-G-NEVJW1PHM5"]), true);
  // Cambiare idea sulla stessa pagina non conta una seconda vista.
  const prima = viste().length;
  await altra.locator("[data-consenso-apri]").click();
  await altra.locator('[data-consenso-scelta="si"]').click();
  await pausa(altra);
  assert.equal(viste().length, prima);
  await ctx.close();
});

// Apre un indirizzo con il consenso già dato e restituisce ciò che arriva a Google.
async function inviato(indirizzo, referer) {
  const { ctx, page, google, viste } = await apri();
  await ctx.addInitScript(() => localStorage.setItem("sc-consenso", JSON.stringify({ v: 1, statistiche: true, data: new Date().toISOString() })));
  if (referer) await ctx.addInitScript((r) => Object.defineProperty(document, "referrer", { get: () => r }), referer);
  await page.goto(PROD + indirizzo);
  await pausa(page);
  assert.equal(viste().length, 1, indirizzo);
  const esito = { dl: viste()[0].searchParams.get("dl"), dr: viste()[0].searchParams.get("dr"), tutto: decodeURIComponent(google.map(String).join(" ")) };
  await ctx.close();
  return esito;
}

test("dati personali negli indirizzi: nessuno arriva a Google", { skip, timeout: 120000 }, async () => {
  const PERSONALI = /mario|rossi|bianchi|example|333|RSSMRA|%40|@/i;
  const casi = [
    ["/?utm_source=mario-rossi&utm_medium=social&utm_campaign=link-in-bio", "/"],
    ["/?utm_source=instagram&utm_medium=mario&utm_campaign=mario%20rossi", "/?utm_source=instagram"],
    ["/?utm_source=instagram&utm_medium=social&utm_campaign=mario-rossi&utm_content=mario_rossi&utm_term=Mario+Rossi&utm_id=3331234567", "/?utm_source=instagram&utm_medium=social"],
    ["/?utm_source=newsletter&utm_medium=email&utm_campaign=mario.rossi%40example.com", "/?utm_source=newsletter&utm_medium=email"],
    ["/?utm_source=instagram&utm_content=mario-rossi_storia", "/?utm_source=instagram&utm_content=storia"],
    ["/?utm_source=instagram&utm_campaign=link-in-bio-mario", "/?utm_source=instagram"],
    ["/?utm_source=__proto__&utm_medium=constructor", "/"],
    ["/?nome=Mario&telefono=3331234567&cf=RSSMRA80A01H501U&fbclid=mario&gclid=rossi#mario", "/"],
    ["/mario.rossi%40example.com/?utm_source=instagram", "/404/"],
  ];
  for (const [url, atteso] of casi) {
    const r = await inviato(url);
    assert.equal(r.dl, PROD + atteso, url);
    assert.doesNotMatch(r.tutto, PERSONALI, url);
  }
  for (const [ref, atteso] of [
    ["https://www.example.org/utenti/mario.rossi?email=mario%40example.com#rossi", "https://www.example.org/"],
    ["https://mario:rossi@forum.test.org:8443/profilo/mario", "https://forum.test.org/"],
    ["http://192.168.1.20/mario", ""], ["http://pc-mario/", ""], ["file:///C:/Users/Mario/link.html", ""], ["non-valido-mario", ""],
  ]) {
    const r = await inviato("/", ref);
    assert.equal(r.dr, atteso, ref);
    assert.doesNotMatch(r.tutto.replaceAll("https://www.example.org/", ""), PERSONALI, ref);
  }
});

test("attribuzione conservata: Instagram, newsletter, Google e altre fonti", { skip, timeout: 120000 }, async () => {
  for (const [query, atteso] of [
    ["?utm_source=instagram&utm_medium=social&utm_campaign=link-in-bio", null],
    ["?utm_source=instagram&utm_medium=social&utm_campaign=missione-5k-2500", null],
    ["?utm_source=instagram&utm_medium=social&utm_campaign=creator_origins_2026&utm_content=kcg_storia", "?utm_source=instagram&utm_medium=social&utm_campaign=creator_origins_2026&utm_content=storia"],
    ["?utm_source=newsletter&utm_medium=email&utm_campaign=creator_origins_2026&utm_content=ep01_newsletter", "?utm_source=newsletter&utm_medium=email&utm_campaign=creator_origins_2026&utm_content=newsletter"],
    ["?utm_source=ig&utm_medium=social&utm_content=link_in_bio", "?utm_source=instagram&utm_medium=social&utm_content=bio"],
    ["?utm_source=Google&utm_medium=Organic", "?utm_source=google&utm_medium=organic"],
    ["?utm_source=chatgpt.com", null],
    ["?utm_source=collaudo&utm_medium=test", null],
  ]) assert.equal((await inviato("/" + query)).dl, PROD + "/" + (atteso ?? query), query);
  for (const [ref, atteso] of [
    ["https://www.google.com/", "https://www.google.com/"], ["https://www.google.it/search?q=mario+rossi", "https://www.google.it/"],
    ["https://l.instagram.com/?u=abc&e=mario", "https://l.instagram.com/"], ["https://www.reddit.com/user/mario/", "https://www.reddit.com/"],
    ["android-app://com.google.android.googlequicksearchbox/https/www.google.com", "android-app://com.google.android.googlequicksearchbox/"],
    [PROD + "/articoli/x/?a=mario", PROD + "/"],
  ]) assert.equal((await inviato("/privacy/", ref)).dr, atteso, ref);
});

test("anteprime Netlify: riquadro sì, tag Google mai", { skip, timeout: 60000 }, async () => {
  const origine = "https://deploy-preview-1--cute-bublanina-801681.netlify.app";
  const { ctx, page, google } = await apri({ origine });
  await page.goto(origine + "/");
  await page.locator('[data-consenso-scelta="si"]').click();
  await page.goto(origine + "/privacy/");
  await pausa(page);
  assert.equal(google.length, 0);
  await ctx.close();
});

test("tastiera, fuoco e assenza di JavaScript", { skip, timeout: 60000 }, async () => {
  const a = await apri();
  await a.page.goto(PROD + "/");
  await a.page.keyboard.press("Tab");
  await a.page.keyboard.press("Tab");
  assert.ok(await a.page.evaluate(() => document.activeElement.matches("[data-consenso-chiudi]")), "il riquadro segue il link di salto");
  await a.page.keyboard.press("Enter");
  assert.ok(await a.page.evaluate(() => document.activeElement.matches("[data-consenso-apri]")));
  await a.page.keyboard.press("Enter");
  assert.ok(await a.page.evaluate(() => document.activeElement.matches("[data-consenso]")));
  await a.ctx.close();
  const b = await apri({ javaScriptEnabled: false });
  await b.page.goto(PROD + "/");
  assert.equal(await b.page.locator(RIQUADRO).isVisible(), false);
  assert.equal(await b.page.locator("[data-consenso-apri]").isVisible(), false);
  assert.equal(b.google.length, 0);
  await b.ctx.close();
});
