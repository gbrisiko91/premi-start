// Navigation Update: menu laterale, collegamenti reali, accessibilità, responsive e nuova homepage.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { LINGUE, T } from "../lingue.mjs";
import config from "../sito.config.mjs";
import { TESTI_NAV, FORMATI_ORIGINALI, ICONE_MENU, hrefInterno, gruppiNavigazione, renderNavigazione, selezionaOriginali, pianoHome, ancoreHome, filtraAncore, ID_MENU, ID_APRI, selezionaRecensioni, selezionaRecensioneHome } from "../strumenti/navigazione.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DIST = path.join(ROOT, "dist");
const CODICI = Object.keys(LINGUE);
const leggi = (rel) => fs.readFileSync(path.join(DIST, rel), "utf8");
const pre = (l) => (l === "it" ? "" : `${l}/`);
const menuDi = (html) => html.slice(html.indexOf(`<aside class="menu-laterale"`), html.indexOf("</aside>", html.indexOf(`<aside class="menu-laterale"`)));
const vociDi = (html) => [...menuDi(html).matchAll(/<a class="menu-voce" href="([^"]+)"/g)].map((m) => m[1]);

// Pagine campione per lingua: home, archivio, una categoria, quiz, sondaggio, indie, primo articolo.
function campioni(l) {
  const indice = JSON.parse(leggi(`indice-${l}.json`));
  return ["index.html", `${pre(l)}quiz/index.html`, `${pre(l)}indie/index.html`, indice[0].url.slice(1) + "index.html"]
    .map((p) => p.replace(/^index\.html$/, l === "it" ? "index.html" : `${l}/index.html`));
}

test("etichette nuove presenti e non vuote in tutte e nove le lingue", () => {
  const chiavi = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? chiavi(v, `${p}${k}.`) : [`${p}${k}`]));
  const riferimento = chiavi(TESTI_NAV.it).sort();
  for (const l of CODICI) {
    assert.ok(TESTI_NAV[l], `${l}: testi mancanti`);
    assert.deepEqual(chiavi(TESTI_NAV[l]).sort(), riferimento, `${l}: chiavi diverse dall'italiano`);
    for (const k of riferimento) assert.ok(k.split(".").reduce((o, x) => o[x], TESTI_NAV[l]).trim(), `${l}: ${k} vuoto`);
    for (const f of FORMATI_ORIGINALI) assert.ok(TESTI_NAV[l].formati[f], `${l}: formato ${f}`);
    if (l !== "it") assert.notEqual(TESTI_NAV[l].apri, TESTI_NAV.it.apri, `${l}: etichetta non tradotta`);
  }
});

test("solo percorsi interni: niente protocolli, host esterni, backslash o voci vuote", () => {
  for (const ok of ["/", "/quiz/", "/en/indie/", "/#checkpoint"]) assert.ok(hrefInterno(ok), ok);
  for (const no of ["", "//evil.test/", "/\\evil", "https://x.it/", "javascript:alert(1)", "quiz/", "/a b/", undefined]) assert.equal(hrefInterno(no), false, String(no));
  const g = gruppiNavigazione([{ id: "a", titolo: "A", voci: [null, { etichetta: "X", href: "https://x.it/" }, { etichetta: "Y", href: "/y/" }] }, { id: "b", titolo: "B", voci: [null] }]);
  assert.deepEqual(g.map((x) => [x.id, x.voci.map((v) => v.href)]), [["a", ["/y/"]]]);
  const html = renderNavigazione({ l: "it", percorso: "/y/", gruppi: g });
  assert.match(html, /aria-current="page"/);
  assert.doesNotMatch(renderNavigazione({ l: "it", percorso: "/", gruppi: [{ id: "c", titolo: "C", voci: [{ etichetta: "Ancora", href: "/#x" }] }] }), /aria-current/);
});

test("contenuti originali: un articolo per formato, pubblicato e non già mostrato", () => {
  const a = (id, tag, bozza = false) => ({ id, tag, bozza });
  const lista = [a("r-bozza", ["recensione"], true), a("r1", ["recensione"]), a("r2", ["recensione"]), a("i1", ["Intervista"]), a("x", ["indie"])];
  assert.deepEqual(selezionaOriginali(lista, new Set()).map((x) => [x.formato, x.a.id]), [["recensione", "r1"], ["intervista", "i1"]]);
  assert.deepEqual(selezionaOriginali(lista, new Set(["r1", "i1"])).map((x) => x.a.id), ["r2"]);
});

test("richiamo recensione: esclude bozze, date future e invalide, senza limite di freschezza", () => {
  const a = (id, data, extra = {}) => ({ id, data, tag: ["recensione"], ...extra });
  const vecchia = a("pubblicata", "2026-10-01");
  const lista = [a("bozza", "2026-11-29", { bozza: true }), a("futura", "2026-11-30"), a("senza-data", "non-valida"), a("impressioni", "2026-11-29", { tag: ["prime-impressioni"] }), vecchia];
  assert.equal(selezionaRecensioneHome(lista, { oggi: "2026-11-29" }), vecchia);
  assert.equal(selezionaRecensioneHome(lista.slice(0, -1), { oggi: "2026-11-29" }), null);
  assert.equal(selezionaRecensioneHome([], { oggi: "2026-11-29" }), null);
  const oggi = a("oggi", "2026-11-29");
  assert.equal(selezionaRecensioneHome([oggi, vecchia], { oggi: "2026-11-29" }), oggi);
});

test("homepage: recensione stabile prima di Hype solo in italiano e link Hype verso l'archivio locale", () => {
  for (const l of CODICI) {
    const html = leggi(`${pre(l)}index.html`);
    const indice = JSON.parse(leggi(`indice-${l}.json`));
    const oggi = html.match(/data-oggi="([^"]+)"/)?.[1];
    assert.ok(oggi, `${l}: giorno della build presente nel carosello`);
    const prova = selezionaRecensioneHome(indice, { oggi });
    const richiamo = html.match(/<aside class="home-prova"[\s\S]*?<\/aside>/)?.[0] || "";
    if (l === "it" && prova) {
      assert.ok(richiamo.includes(`href="${prova.url}"`));
      assert.ok(richiamo.includes('href="/recensioni/"'));
      assert.ok(html.indexOf('id="t-prova-home"') < html.indexOf('id="t-classifica"'));
      const resto = html.slice(html.indexOf('id="t-redazione"'));
      assert.ok(!resto.includes(`href="${prova.url}"`), "la recensione non deve ripetersi nelle schede della redazione");
    } else {
      assert.equal(richiamo, "", `${l}: niente richiamo senza recensione italiana pubblicata`);
    }
    const nota = html.match(/<p class="classifica-nota">[\s\S]*?<\/p>/)?.[0];
    assert.ok(nota?.includes(`href="/${pre(l)}${T[l].seg.archivio}/"`), `${l}: Tutte le notizie porta all'archivio`);
    assert.doesNotMatch(nota, /come-lavoriamo|how-we-work/);
  }
});

test("ogni pagina ha un solo menu con i quattro gruppi e collegamenti esistenti nella stessa lingua", () => {
  for (const l of CODICI) {
    const home = leggi(l === "it" ? "index.html" : `${l}/index.html`);
    for (const pagina of campioni(l)) {
      const html = leggi(pagina);
      assert.equal((html.match(/<aside class="menu-laterale"/g) || []).length, 1, `${l} ${pagina}: menu`);
      const titoli = [...menuDi(html).matchAll(/class="menu-gruppo-titolo" id="menu-gruppo-([a-z]+)">([^<]+)</g)];
      assert.deepEqual(titoli.map((m) => m[1]), ["esplora", "categorie", "rubriche", "community"], `${l} ${pagina}: gruppi`);
      assert.deepEqual(titoli.map((m) => m[2]), Object.values(TESTI_NAV[l].gruppi), `${l}: titoli dei gruppi non localizzati`);
      const voci = vociDi(html);
      assert.equal(new Set(voci).size, voci.length, `${l} ${pagina}: voci duplicate`);
      for (const href of voci) {
        assert.ok(hrefInterno(href), `${l}: ${href}`);
        const [percorso, ancora] = href.split("#");
        if (l !== "it") assert.ok(percorso.startsWith(`/${l}/`) || percorso === "/speciale-gta-6/" || percorso === "/sfondi/", `${l}: link fuori lingua ${href}`);
        assert.ok(fs.existsSync(path.join(DIST, percorso, "index.html")), `${l}: pagina inesistente ${href}`);
        if (ancora) assert.ok(home.includes(`id="${ancora}"`), `${l}: ancora inesistente ${href}`);
      }
      // Voci italiane soltanto dove la pagina esiste solo in italiano.
      if (l !== "it") assert.ok(!voci.includes("/speciale-gta-6/") && !voci.includes("/sfondi/") && !voci.some((h) => h.includes("#t-newsletter")), `${l}: voce di sola lingua italiana`);
    }
  }
});

test("categorie nel menu con i colori di sito.config e voce corrente marcata", () => {
  for (const l of CODICI) {
    for (const [k, c] of Object.entries(config.categorie)) {
      const html = leggi(`${pre(l)}${T[l].seg.categoria}/${k}/index.html`);
      const menu = menuDi(html);
      assert.match(menu, new RegExp(`class="menu-voce" href="[^"]+/${k}/" data-colore="${c.colore}" aria-current="page"`), `${l} ${k}: voce corrente/colore`);
      assert.equal((menu.match(/aria-current="page"/g) || []).length, 1, `${l} ${k}: una sola voce corrente`);
    }
  }
});

test("accessibilità: pulsante con ARIA, chiusura, ripiego senza JavaScript e salto al contenuto", () => {
  for (const l of CODICI) {
    const html = leggi(l === "it" ? "index.html" : `${l}/index.html`);
    const k = TESTI_NAV[l];
    assert.match(html, new RegExp(`<button type="button" class="menu-tasto" data-menu-tasto aria-controls="${ID_MENU}" aria-expanded="false" aria-label="${k.apri}" hidden>`), `${l}: pulsante`);
    assert.match(html, new RegExp(`<a class="menu-tasto" id="${ID_APRI}" href="#${ID_MENU}" data-menu-ancora>`), `${l}: ancora senza JS`);
    assert.match(menuDi(html), new RegExp(`<a class="menu-chiudi" href="#${ID_APRI}" data-menu-chiudi-ancora aria-label="${k.chiudi}">`), `${l}: chiusura senza JS verso il pulsante della testata`);
    assert.match(menuDi(html), new RegExp(`<button type="button" class="menu-chiudi" data-menu-chiudi hidden aria-label="${k.chiudi}">`), `${l}: chiusura con JS`);
    assert.match(menuDi(html), /class="menu-titolo" aria-hidden="true">Cartuccia Hub<\/p>/);
    assert.equal((menuDi(html).match(/<span aria-hidden="true">✕<\/span><\/(?:a|button)>/g) || []).length, 2, `${l}: solo X visibile nei controlli di chiusura`);
    assert.match(menuDi(html), new RegExp(`<nav class="menu-nav" aria-label="${k.nav}">`), `${l}: etichetta nav`);
    for (const a of ["apri", "chiudi", "comprimi", "espandi"]) assert.ok(menuDi(html).includes(`data-${a}="${k[a]}"`), `${l}: testo ${a}`);
    assert.ok(html.indexOf('class="salta" href="#contenuto"') < html.indexOf("menu-laterale"), `${l}: il salto al contenuto deve precedere il menu`);
    assert.match(html, /<script src="\/navigazione\.js" defer><\/script>/);
    assert.match(html, /<link rel="stylesheet" href="\/navigazione\.css">/);
  }
  const js = fs.readFileSync(path.join(ROOT, "public", "navigazione.js"), "utf8");
  for (const atteso of ['"Escape"', '"Tab"', "inert", "aria-expanded", "tasto.focus()", "matchMedia", '"role", "dialog"', '"aria-modal", "true"', "bloccaPagina()", "sbloccaPagina()", "vaiAllaSezione(", "fuocoNelMenu", "fuocoPerso"]) assert.ok(js.includes(atteso), `navigazione.js: ${atteso}`);
  assert.doesNotMatch(js, /localStorage|sessionStorage|document\.cookie|fetch\(/, "il menu non salva dati né fa richieste");
});

test("responsive e movimento ridotto nel CSS, con la sola palette di stile.css", () => {
  const css = fs.readFileSync(path.join(ROOT, "src", "navigazione.css"), "utf8");
  assert.match(css, /@media \(min-width: 1100px\)/);
  assert.match(css, /@media \(max-width: 1099\.98px\)/);
  assert.match(css, /\.menu-laterale:target/, "apertura senza JS");
  assert.match(css, /html\[data-menu="compatto"\]/, "modalità compressa");
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(css.replace(/rgba\(0, 0, 0, \.45\)/, ""), /#[0-9a-f]{3,8}\b|rgb\(/i, "colori fuori palette");
  const stile = fs.readFileSync(path.join(ROOT, "src", "stile.css"), "utf8");
  for (const v of ["--notte: #15122b", "--viola: #8b6cff", "--rosso: #ff3b4e", "--giallo: #ffc21a", "--verde: #22d07a", "--blu: #3d8bff", '"Anybody"', '"Atkinson Hyperlegible"']) assert.ok(stile.includes(v), `identità grafica: ${v}`);
});

test("homepage: carosello, ultime sei, Hype, redazione, community con Checkpoint; secondarie spostate", () => {
  for (const l of CODICI) {
    const html = leggi(l === "it" ? "index.html" : `${l}/index.html`);
    const main = html.slice(html.indexOf('<main id="contenuto">'), html.indexOf("</main>"));
    const ordine = ["data-carosello ", 'id="t-classifica"', 'id="t-ultime"', 'id="t-digest"', 'id="t-redazione"', 'id="t-community"', 'id="checkpoint"'].map((m) => main.indexOf(m));
    assert.ok(ordine.every((p, i) => p > 0 && (i === 0 || p > ordine[i - 1])), `${l}: ordine dei blocchi ${ordine}`);
    const ultime = main.slice(main.indexOf('id="t-ultime"'), main.indexOf('id="t-digest"'));
    assert.equal((ultime.match(/<article class="scheda"/g) || []).length, 6, `${l}: ultime sei notizie`);
    assert.equal((main.match(/<section /g) || []).length, l === "it" ? 5 : 4, `${l}: numero di sezioni`);
    for (const rimosso of ["uscite-box", "data-sondaggio ", "mondi-griglia", 'id="t-retro"', 'id="t-archivio"', 'src="/uscite.js"', 'src="/sondaggio.js"']) assert.ok(!html.includes(rimosso), `${l}: ${rimosso} ancora in home`);
    assert.match(main, /data-checkpoint-toggle/);
    const articoli = [...main.slice(main.indexOf('id="t-ultime"')).matchAll(/<h[234][^>]*><a href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.endsWith("speciale-gta-6/"));
    assert.equal(new Set(articoli).size, articoli.length, `${l}: articoli ripetuti fra le sezioni`);
  }
});

// ---------- regressioni della revisione ChatGPT (28/11) ----------
const fx = (n, giorno = "2026-11-28") => Array.from({ length: n }, (_, i) => ({ id: `a${i}`, url: `/articoli/a${i}/`, titolo: `A${i}`, data: new Date(`${giorno}T00:00:00Z`), bozza: false, tag: [] }));
const vecchi = (n) => fx(n, "2026-10-01");

test("ancore della homepage: lingue con nessun, uno o pochi articoli", () => {
  const oggi = "2026-11-28";
  const casi = [
    [[], []],
    [fx(2).map((a) => ({ ...a, bozza: true })), []],
    [fx(1), ["checkpoint"]],                                  // solo carosello: niente Ultime né In 60 secondi
    [vecchi(5), ["checkpoint"]],                              // ripiego del carosello con 5 articoli: nessun resto
    [vecchi(7), ["checkpoint", "t-ultime"]],                  // 5 nel carosello + 2 ultime, niente digest
    [vecchi(12), ["checkpoint", "t-ultime", "t-digest"]],
  ];
  for (const [articoli, attese] of casi) {
    assert.deepEqual([...ancoreHome(pianoHome(articoli, { oggi }))].sort(), [...attese].sort(), `${articoli.length} articoli`);
  }
  assert.ok(ancoreHome(pianoHome(vecchi(12), { oggi }), { newsletter: true }).has("t-newsletter"));
  assert.equal(ancoreHome(pianoHome([], { oggi }), { newsletter: true }).size, 0, "homepage vuota: nessuna ancora, nemmeno la newsletter");
});

test("il menu toglie le voci verso ancore non generate e lascia le altre", () => {
  const gruppi = [{ id: "e", titolo: "E", voci: [
    { etichetta: "Home", href: "/en/" }, { etichetta: "Ultime", href: "/en/#t-ultime" }, { etichetta: "60", href: "/en/#t-digest" },
    { etichetta: "Checkpoint", href: "/en/#checkpoint" }, { etichetta: "Quiz", href: "/en/quiz/" },
  ] }];
  const voci = (ancore) => filtraAncore(gruppi, "/en/", new Set(ancore))[0].voci.map((v) => v.href);
  assert.deepEqual(voci([]), ["/en/", "/en/quiz/"]);
  assert.deepEqual(voci(["checkpoint", "t-ultime"]), ["/en/", "/en/#t-ultime", "/en/#checkpoint", "/en/quiz/"]);
  // Nelle pagine generate ogni ancora del menu esiste nella homepage della stessa lingua (anche fuori dalla homepage).
  for (const l of CODICI) {
    const home = leggi(l === "it" ? "index.html" : `${l}/index.html`);
    const art = leggi(campioni(l)[3]);
    for (const href of vociDi(art).filter((h) => h.includes("#"))) assert.ok(home.includes(`id="${href.split("#")[1]}"`), `${l}: ${href}`);
  }
});

test("chiusura senza JavaScript: l'ancora punta al pulsante della testata, presente una sola volta in ogni pagina", () => {
  for (const l of CODICI) for (const pagina of campioni(l)) {
    const html = leggi(pagina);
    assert.equal((html.match(new RegExp(`id="${ID_APRI}"`, "g")) || []).length, 1, `${l} ${pagina}`);
    assert.ok(!html.includes("#menu-chiuso"), `${l} ${pagina}: ancora inesistente`);
  }
  const css = fs.readFileSync(path.join(ROOT, "src", "navigazione.css"), "utf8");
  assert.match(css, /\.menu-laterale:target \{|\.menu-laterale\.aperto, \.menu-laterale:target/);
});

test("icone SVG: una per voce, sprite con i soli simboli usati, categorie nei colori di sito.config", () => {
  for (const l of CODICI) for (const pagina of campioni(l)) {
    const menu = menuDi(leggi(pagina));
    const usi = [...menu.matchAll(/<a class="menu-voce"[^>]*>(?:(?!<\/a>).)*?<use href="#mi-([a-z0-9]+)">/g)].map((m) => m[1]);
    const simboli = [...menu.matchAll(/<symbol id="mi-([a-z0-9]+)" viewBox="0 0 24 24"><path d="[^"]+"\/><\/symbol>/g)].map((m) => m[1]);
    assert.equal(usi.length, vociDi(leggi(pagina)).length, `${l}: un'icona per voce`);
    assert.deepEqual([...new Set(usi)].sort(), [...simboli].sort(), `${l}: sprite coerente`);
    for (const n of usi) assert.ok(ICONE_MENU[n], n);
    assert.ok(!menu.includes(" title="), `${l}: niente title duplicati (il suggerimento è del JS)`);
    for (const [k, c] of Object.entries(config.categorie)) assert.match(menu, new RegExp(`data-colore="${c.colore}"[^>]*><svg class="menu-icona"[^>]*><use href="#mi-${k}">`), `${l}: icona ${k}`);
  }
  const css = fs.readFileSync(path.join(ROOT, "src", "navigazione.css"), "utf8");
  assert.match(css, /\.menu-icona \{[^}]*color: var\(--c\)/, "icone colorate con la variabile di categoria");
  const js = fs.readFileSync(path.join(ROOT, "public", "navigazione.js"), "utf8");
  assert.match(js, /"focusin"[\s\S]*:focus-visible[\s\S]*mostraSuggerimento/, "suggerimento anche da tastiera");
  assert.match(js, /e\.key === "Escape" && !suggerimento\.hidden/, "suggerimento chiudibile con Escape");
});

test("selettore lingue: livello sopra gli articoli e lista scrollabile sui display piccoli", () => {
  const css = fs.readFileSync(path.join(ROOT, "src", "navigazione.css"), "utf8");
  assert.match(css, /\.testata:has\(\.lingue\[open\]\)\s*\{\s*z-index:\s*25/);
  assert.match(css, /\.lingue ul\s*\{[^}]*overflow-y:\s*auto/);
  assert.match(css, /@media \(max-width: 620px\)\s*\{[\s\S]*?\.testata\s*\{\s*position:\s*relative/);
});

test("hub recensioni: solo tag esatto e pubblicati", () => {
  const a = { id: "r", tag: ["recensione"], bozza: false };
  assert.deepEqual(selezionaRecensioni([a, {id:"b",tag:["recensione"],bozza:true},{id:"p",tag:["prime-impressioni"]},{id:"n",tag:["recensioni"]}]), [a]);
});
test("hub recensioni: menu italiano, canonical, elenco autentico e sitemap", () => {
  const indice = JSON.parse(leggi("indice-it.json"));
  const recensioni = selezionaRecensioni(indice);
  if (!recensioni.length) {
    assert.ok(!fs.existsSync(path.join(DIST,"recensioni/index.html")));
    assert.ok(!vociDi(leggi("index.html")).includes("/recensioni/"));
    return;
  }
  const html = leggi("recensioni/index.html");
  const main = html.slice(html.indexOf('<main id="contenuto">'),html.indexOf("</main>"));
  assert.match(html, /rel="canonical" href="https:\/\/soffiacartuccia\.it\/recensioni\//);
  assert.match(html, /href="\/recensioni\/" aria-current="page"/);
  assert.ok(vociDi(leggi("index.html")).includes("/recensioni/"));
  assert.ok(leggi("sitemap.xml").includes("https://soffiacartuccia.it/recensioni/"));
  assert.equal((main.match(/class="redazione-card"/g)||[]).length, recensioni.length);
  for (const a of recensioni) {
    assert.ok(main.includes('href="'+a.url+'"'));
    assert.ok(leggi(a.url.slice(1)+"index.html").includes('href="/recensioni/"'));
  }
  for (const l of CODICI.filter(l=>l!=="it")) assert.ok(!vociDi(leggi(l+"/index.html")).includes("/recensioni/"));
});

// Revisione Claude 29/11 (PR #108): copertura in CI delle correzioni wide (i test browser non girano in CI).
test("Adaptive Wide Layout: articoli agganciati al menu e «Le ultime» in 3 o 6 colonne, solo da 1600px", () => {
  const css = fs.readFileSync(path.join(ROOT, "src", "navigazione.css"), "utf8");
  const inizio = css.indexOf("@media (min-width: 1600px)");
  assert.ok(inizio > 0, "blocco wide presente");
  const prima = css.slice(0, inizio), wide = css.slice(inizio);
  assert.match(wide, /\.impianto > main \.articolo \{ margin-inline: clamp\(0rem, 4vw, 8rem\) auto; \}/);
  assert.match(wide, /\.impianto > main \.correlati \{[^}]*margin-inline: clamp\(0rem, 4vw, 8rem\) auto/);
  assert.match(wide, /\.impianto > main \{ container-type: inline-size; \}/);
  assert.match(wide, /\.impianto > main \.homepage-ultime \{ max-width: 87rem; \}/);
  assert.match(wide, /\.homepage-ultime \.griglia \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); \}/);
  assert.match(wide, /@container \(min-width: 121\.5rem\) \{[\s\S]*?repeat\(6, minmax\(0, 1fr\)\)/);
  // 87rem = 3 × 28rem + 2 × 1,5rem di gap; 121,5rem = 6 × 19rem + 5 × 1,5rem (soglia minima delle card).
  for (const regola of ["container-type", "homepage-ultime { max-width", "main .articolo { margin-inline"]) assert.ok(!prima.includes(regola), `${regola} non deve agire sotto 1600px`);
  assert.equal((css.match(/@container/g) || []).length, 1, "un solo container query, legato al main del layout wide");
});

// 15/12/2026: riattivazione di «Premi Start – Come è cominciata davvero» decisa da Gianmarco Buono.
test("Premi Start: pagina italiana, voce nel gruppo Rubriche, card in «Dalla redazione», episodio 00 invariato", () => {
  const html = leggi("premi-start/index.html");
  assert.match(html, /rel="canonical" href="https:\/\/soffiacartuccia\.it\/premi-start\/"/);
  assert.match(html, /<h1[^>]*>Premi Start – Come è cominciata davvero<\/h1>/);
  assert.ok(html.includes('href="/articoli/dragone7-official-creator-destiny-intervista/"'), "collega l'episodio 00");
  assert.ok(html.includes("Episodio 00: Dragone7"));
  assert.match(html, /href="\/premi-start\/" aria-current="page"/);
  assert.ok(leggi("sitemap.xml").includes("https://soffiacartuccia.it/premi-start/"));
  // Menu: solo italiano, dentro il gruppo Rubriche, con la propria icona.
  const home = leggi("index.html");
  const menu = menuDi(home);
  const rubriche = menu.slice(menu.indexOf('id="menu-gruppo-rubriche"'), menu.indexOf('id="menu-gruppo-community"'));
  assert.ok(rubriche.includes('href="/premi-start/"'), "voce nel gruppo Rubriche");
  assert.ok(menu.includes('<symbol id="mi-premistart"'));
  for (const l of CODICI.filter(l=>l!=="it")) assert.ok(!vociDi(leggi(l+"/index.html")).some(h=>h.includes("premi-start")), l);
  // Homepage: nessun nuovo blocco principale, solo una card nella sezione «Dalla redazione».
  assert.equal((home.match(/aria-labelledby="t-premi-start"/g)||[]).length, 0);
  const redazione = home.slice(home.indexOf('class="blocco-novita home-redazione"'), home.indexOf("</section>", home.indexOf('class="blocco-novita home-redazione"')));
  assert.ok(redazione.includes('href="/premi-start/"'), "card Premi Start in «Dalla redazione»");
  assert.equal((home.match(/href="\/premi-start\/"/g)||[]).length, 4, "solo menu, card (titolo e link) e piè di pagina");
  // L'intervista a Dragone7 resta all'URL originale e non viene modificata dalla rubrica.
  const dragone = leggi("articoli/dragone7-official-creator-destiny-intervista/index.html");
  assert.ok(!dragone.includes("Episodio 0"), "nessun testo aggiunto all'intervista originale");
  for (const l of CODICI.filter(l=>l!=="it")) assert.ok(!fs.existsSync(path.join(DIST, l, "premi-start")), l);
});
