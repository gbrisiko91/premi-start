// SC-ANALYTICS-01: controlli statici sulla build (nessuna richiesta a Google senza consenso, nove lingue).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import config from "../sito.config.mjs";
import { LINGUE } from "../lingue.mjs";
import { CONSENSO, idGa4Valido, versioneConsenso } from "../strumenti/consenso.mjs";

const CODICI = Object.keys(LINGUE);
const pagine = fs.readdirSync("dist", { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => path.join("dist", f));
const privacy = (l) => {
  const { slug } = matter(fs.readFileSync(`content/pagine/${l}/privacy.md`, "utf8")).data;
  return { url: `/${l === "it" ? "" : `${l}/`}${slug}/`, html: fs.readFileSync(`dist/${l === "it" ? "" : `${l}/`}${slug}/index.html`, "utf8") };
};

test("l'ID GA4 è valido e i testi del consenso sono completi in nove lingue", () => {
  assert.ok(idGa4Valido(config.analytics.ga4));
  for (const id of ["", undefined, "GTM-P733LMPG", 'G-A"B', "UA-1234-1"]) assert.equal(idGa4Valido(id), false);
  assert.deepEqual(Object.keys(CONSENSO).sort(), [...CODICI].sort());
  for (const l of CODICI) for (const k of Object.keys(CONSENSO.it)) assert.ok(CONSENSO[l][k]?.trim(), `${l}.${k}`);
});

test("ogni pagina ha un solo riquadro nascosto, una voce nel piede, uno script e nessun tag Google", () => {
  assert.ok(pagine.length > 1000);
  for (const f of pagine) {
    const html = fs.readFileSync(f, "utf8");
    assert.equal(html.split(" data-consenso ").length, 2, f);
    assert.match(html, /<section class="consenso"[^>]* hidden>/, f);
    assert.equal(html.split("data-consenso-apri").length, 2, f);
    assert.equal(html.split('src="/consenso.js"').length, 2, f);
    assert.doesNotMatch(html, /googletagmanager|google-analytics\.com|GTM-[A-Z0-9]{5,}/, f);
    assert.equal(/ data-errore><\/script>/.test(html), f.endsWith("404.html"), f);
  }
});

test("riquadro e informativa sono collegati e aggiornati in ogni lingua", () => {
  for (const l of CODICI) {
    const { url, html } = privacy(l);
    const riquadro = html.slice(html.indexOf('<section class="consenso"'), html.indexOf("</section>", html.indexOf('<section class="consenso"')));
    assert.ok(riquadro.includes(`href="${url}"`), l);
    for (const atteso of ["Google Analytics 4", "Google Ireland Limited", "_ga_NEVJW1PHM5", "sc-consenso", "180", "14"]) assert.ok(html.includes(atteso), `${l}: ${atteso}`);
    // I nomi dei pulsanti citati nell'informativa sono quelli veri.
    for (const k of ["accetta", "preferenze"]) assert.ok(html.includes(`<strong>${CONSENSO[l][k]}</strong>`), `${l}: ${k}`);
  }
});

test("lo script usa un solo config, nessuna funzione pubblicitaria e nessun contenitore GTM", () => {
  const js = fs.readFileSync("public/consenso.js", "utf8");
  assert.equal(js.split('gtag("config"').length, 2);
  // I parametri vanno in «set»: quelli di «config» vengono ignorati dal tag di questa proprietà.
  assert.ok(js.includes('gtag("config", ID);'));
  const impostati = js.slice(js.indexOf('gtag("set", {'), js.indexOf('gtag("js"'));
  for (const k of ["page_location", "page_referrer", "cookie_expires", "cookie_update: false", "allow_google_signals: false", "allow_ad_personalization_signals: false"]) assert.ok(impostati.includes(k), k);
  assert.doesNotMatch(js, /gtm\.js|GTM-[A-Z0-9]{5,}|user_data"|send_page_view|"granted".*ad_/);
  for (const k of ["ad_storage", "ad_user_data", "ad_personalization"]) assert.ok(js.includes(`${k}: "denied"`), k);
});

test("ogni campagna usata nei link del sito è ammessa e nessun valore è fuori formato", () => {
  const ammesse = new Set(config.analytics.campagne);
  for (const c of ammesse) assert.match(c, /^[a-z0-9_-]{3,40}$/, c);
  const usate = new Set();
  for (const f of pagine) for (const m of fs.readFileSync(f, "utf8").matchAll(/utm_campaign=([^"&#\s]+)/g)) usate.add(decodeURIComponent(m[1]));
  assert.ok(usate.has("link-in-bio"));
  for (const c of usate) assert.ok(ammesse.has(c), `Campagna da aggiungere a sito.config.mjs: ${c}`);
});

test("età del consenso: 14 anni in italiano, 16 nelle altre lingue, nel riquadro e nell'informativa", () => {
  for (const l of CODICI) {
    assert.match(CONSENSO[l].eta, l === "it" ? /14/ : /16/, l);
    assert.ok(CONSENSO[l].eta.includes(CONSENSO[l].rifiuta), `${l}: indica il pulsante per rifiutare`);
    const { html } = privacy(l);
    const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
    assert.ok(/14/.test(main) && /16/.test(main) && main.includes(`<strong>${CONSENSO[l].rifiuta}</strong>`), l);
    assert.ok(html.slice(0, html.indexOf("<main")).includes(`data-versione="${versioneConsenso(l, config.privacyAggiornata)}"`), l);
  }
});

test("diritti: portabilità, revoca, termine di un mese, facoltatività e codice _ga in ogni lingua", () => {
  const attesi = {
    it: ["portabilità", "revocare un consenso", "entro un mese", "facoltativo"], en: ["portability", "withdraw consent", "within one month", "optional"],
    de: ["Datenübertragbarkeit", "Einwilligung widerrufen", "eines Monats", "freiwillig"], es: ["portabilidad", "retirar un consentimiento", "un mes", "voluntario"],
    no: ["dataportabilitet", "trekke tilbake et samtykke", "én måned", "frivillig"], sv: ["dataportabilitet", "återkalla ett samtycke", "en månad", "frivilligt"],
    fi: ["siirrettävyys", "peruuttaa suostumuksen", "kuukauden kuluessa", "vapaaehtoinen"], ja: ["データポータビリティ", "同意を撤回", "1か月以内", "任意"],
    ru: ["переносимость", "отозвать согласие", "в течение месяца", "добровольное"],
  };
  for (const l of CODICI) for (const t of [...attesi[l], "garanteprivacy.it", "<code>_ga</code>"]) assert.ok(privacy(l).html.includes(t), `${l}: ${t}`);
});
