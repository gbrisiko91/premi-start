// SC-PDX-TECH-01 · Firma predefinita, firma esplicita, supervisione e profili nelle nove lingue.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import config from "../sito.config.mjs";
import { LINGUE, T } from "../lingue.mjs";
import { idPredefinito, risolviFirma, erroreFirmaTraduzione, TESTI_AUTORI } from "../strumenti/autori.mjs";

const REPO = fileURLToPath(new URL("..", import.meta.url));
const CODICI = Object.keys(LINGUE);
const pre = (l) => (l === "it" ? "" : `/${l}`);
const FILE = "2026-12-01-prova-firma-collaudo.md";
const BASE = "https://soffiacartuccia.it";
let tmp;

const fm = (campi) => `---\n${Object.entries(campi).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}\n---\n\nTesto di collaudo della firma.\n`;
const originale = (extra) => fm({ titolo: "Collaudo firma", sommario: "Testo di collaudo.", data: "2026-12-01", categoria: "industria", tag: ["collaudo"], bozza: false, ...extra });
const scrivi = (rel, testo) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, testo); };
const leggi = (url) => fs.readFileSync(path.join(tmp, "dist", url, url.endsWith("/") ? "index.html" : ""), "utf8");
const esiste = (url) => fs.existsSync(path.join(tmp, "dist", url));
const build = (...arg) => spawnSync(process.execPath, ["build.mjs", ...arg], { cwd: tmp, encoding: "utf8" });
const urlArticolo = (l) => `${pre(l)}/${T[l].seg.articoli}/prova-firma-collaudo/`;
const notizia = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => JSON.parse(m[1])).find((x) => x["@type"] === "NewsArticle");

// La build di prova lavora su una copia: contenuti e dist del repository non vengono toccati.
before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sc-autori-"));
  for (const voce of fs.readdirSync(REPO)) {
    if (["node_modules", "dist", ".git", ".netlify"].includes(voce)) continue;
    fs.cpSync(path.join(REPO, voce), path.join(tmp, voce), { recursive: true });
  }
  fs.symlinkSync(path.join(REPO, "node_modules"), path.join(tmp, "node_modules"), "dir");
});
after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test("senza autore vale la firma predefinita; i valori sconosciuti sono errori", () => {
  assert.equal(idPredefinito(config), "gianmarco-buono");
  assert.deepEqual(risolviFirma({}, config), { autore: "gianmarco-buono", supervisione: null, errori: [] });
  assert.deepEqual(risolviFirma({ autore: "agostino-di-carlo", supervisione: "gianmarco-buono" }, config),
    { autore: "agostino-di-carlo", supervisione: "gianmarco-buono", errori: [] });
  for (const autore of ["sconosciuto", "Agostino Di Carlo", "", 7, "constructor"]) assert.equal(risolviFirma({ autore }, config).errori.length, 1, String(autore));
  assert.equal(risolviFirma({ supervisione: "sconosciuto" }, config).errori.length, 1);
  assert.equal(risolviFirma({ supervisione: "gianmarco-buono" }, config).errori.length, 1);
  assert.throws(() => idPredefinito({ autore: "Nessuno", autori: config.autori }));
});

test("una traduzione non può cambiare l'attribuzione", () => {
  const base = { autore: "agostino-di-carlo", supervisione: "gianmarco-buono" };
  assert.equal(erroreFirmaTraduzione({}, base), "");
  assert.equal(erroreFirmaTraduzione({ ...base }, base), "");
  assert.match(erroreFirmaTraduzione({ autore: "gianmarco-buono" }, base), /autore diverso/);
});

test("testi degli autori completi nelle nove lingue, con descrizioni di lunghezza adeguata", () => {
  assert.deepEqual(Object.keys(TESTI_AUTORI).sort(), [...CODICI].sort());
  for (const l of CODICI) {
    const t = TESTI_AUTORI[l];
    assert.ok(t.supervisione && t.intro("Nome Cognome").includes("Nome Cognome"), l);
    const n = [...t.meta("Agostino Di Carlo")].length;
    assert.ok(n >= (l === "ja" ? 55 : 90) && n <= 160, `${l}: ${n}`);
  }
});

test("autore esplicito: pagina, dati strutturati, profilo e sitemap in nove lingue", () => {
  scrivi(`content/articoli/${FILE}`, originale({ autore: "agostino-di-carlo", supervisione: "gianmarco-buono" }));
  for (const l of CODICI.filter((x) => x !== "it")) scrivi(`content/traduzioni/${l}/${FILE}`, fm({ titolo: `Collaudo ${l}`, sommario: "Collaudo.", slug: "prova-firma-collaudo" }));
  const esito = build();
  assert.equal(esito.status, 0, esito.stderr);
  const sitemap = leggi("sitemap.xml");
  for (const l of CODICI) {
    const html = leggi(urlArticolo(l));
    const profilo = `${pre(l)}/autore/agostino-di-carlo/`;
    const predefinito = `${pre(l)}/autore/gianmarco-buono/`;
    assert.ok(html.includes(`<a href="${profilo}" rel="author">Agostino Di Carlo</a>`), l);
    assert.equal(html.match(/rel="author"/g).length, 1, l);
    assert.ok(html.includes(`<p class="articolo-supervisione">${TESTI_AUTORI[l].supervisione} <a href="${predefinito}">Gianmarco Buono</a></p>`), l);
    const dati = notizia(html);
    assert.deepEqual(dati.author, { "@type": "Person", name: "Agostino Di Carlo", url: BASE + profilo });
    assert.deepEqual(dati.editor, { "@type": "Person", name: "Gianmarco Buono", url: BASE + predefinito });

    const pagina = leggi(profilo);
    assert.ok(pagina.includes("<h1>Agostino Di Carlo</h1>") && pagina.includes(`href="${urlArticolo(l)}"`), l);
    assert.ok(!pagina.includes("profilo-autore-biografia"), `${l}: biografia di un'altra persona`);
    assert.ok(pagina.includes(`<link rel="canonical" href="${BASE}${profilo}">`), l);
    assert.equal(pagina.match(/<link rel="alternate" hreflang=/g).length, CODICI.length + 1, l);
    assert.ok(!leggi(predefinito).includes(`href="${urlArticolo(l)}"`), `${l}: articolo anche nel profilo predefinito`);
    assert.ok(sitemap.includes(`<loc>${BASE}${profilo}</loc>`), l);
  }
});

test("gli articoli senza autore restano firmati da Gianmarco Buono, senza supervisione", () => {
  for (const l of CODICI) {
    const altri = JSON.parse(leggi(`indice-${l}.json`)).filter((a) => a.id !== "prova-firma-collaudo");
    assert.ok(altri.length > 0, l);
    for (const a of altri) {
      if (fs.readFileSync(path.join(tmp, "content/articoli", fs.readdirSync(path.join(tmp, "content/articoli")).find((f) => f.slice(11) === `${a.id}.md`)), "utf8").match(/^autore:/m)) continue;
      const html = leggi(a.url);
      assert.ok(html.includes(`<a href="${pre(l)}/autore/gianmarco-buono/" rel="author">Gianmarco Buono</a>`), a.url);
      assert.equal(notizia(html).author.name, "Gianmarco Buono", a.url);
    }
  }
});

test("profilo solo nelle lingue con articoli, assente per le bozze", () => {
  for (const l of CODICI.filter((x) => !["it", "en"].includes(x))) fs.rmSync(path.join(tmp, `content/traduzioni/${l}/${FILE}`));
  assert.equal(build().status, 0);
  const haAltri = (l) => fs.readdirSync(path.join(tmp, "content/articoli")).some((f) => f !== FILE
    && /^autore: *["']?agostino-di-carlo/m.test(fs.readFileSync(path.join(tmp, "content/articoli", f), "utf8"))
    && (l === "it" || fs.existsSync(path.join(tmp, `content/traduzioni/${l}`, f))));
  assert.ok(esiste("en/autore/agostino-di-carlo/index.html"));
  assert.equal(esiste("de/autore/agostino-di-carlo/index.html"), haAltri("de"));
  scrivi(`content/articoli/${FILE}`, originale({ autore: "agostino-di-carlo", bozza: true }));
  assert.equal(build().status, 0);
  assert.equal(esiste("autore/agostino-di-carlo/index.html"), haAltri("it"));
  assert.equal(leggi("sitemap.xml").includes("/autore/agostino-di-carlo/"), haAltri("it"));
  assert.equal(build("--bozze").status, 0);
  assert.ok(esiste("autore/agostino-di-carlo/index.html"), "anteprima: il link della firma deve funzionare");
});

test("un autore sconosciuto ferma la build", () => {
  scrivi(`content/articoli/${FILE}`, originale({ autore: "autore-inesistente" }));
  const esito = build();
  assert.notEqual(esito.status, 0);
  assert.match(esito.stderr, /autore "autore-inesistente" non riconosciuto/);
});
