// Genera il sito statico multilingua in /dist.
// Uso:  node build.mjs            → sito pubblico (le bozze restano escluse)
//       node build.mjs --bozze    → anteprima con anche le bozze, segnalate da un banner
//
// Contenuti:
//   content/articoli/*.md                 articoli in italiano (lingua principale)
//   content/traduzioni/<lingua>/*.md      traduzioni, stesso nome file dell'originale
//   content/pagine/<lingua>/*.md          pagine fisse (Chi siamo, Contatti, ecc.)
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { sanificaHtml } from "./strumenti/html-sicuro.mjs";
import config from "./sito.config.mjs";
import { validaArticolo, rimuoviNote } from "./strumenti/verifica-editoriale.mjs";
import { selezionaCorrelati } from "./strumenti/articoli-correlati.mjs";
import { raccogliSpecialeGta6 } from "./strumenti/speciale-gta6.mjs";
import { selezionaRimando, TESTI_PERCORSI } from "./strumenti/percorsi-editoriali.mjs";
import { generaSitemapNews } from "./strumenti/sitemap-news.mjs";
import { LINGUE, PRINCIPALE, T } from "./lingue.mjs";
import { U } from "./novita.mjs";
import { QUIZ } from "./quiz.mjs";
import { QUIZ_ARCHIVIO_LABEL } from "./strumenti/quiz-archivio-label.mjs";
import { GUIDE_RUBRICHE } from "./strumenti/guide-rubriche.mjs";
import { META_RUBRICHE } from "./strumenti/meta-rubriche.mjs";
import { idPredefinito, risolviFirma, erroreFirmaTraduzione, TESTI_AUTORI } from "./strumenti/autori.mjs";
import { localizzaLinkArticoli } from "./strumenti/localizza-link-articoli.mjs";
import { strutturaIntervista } from "./strumenti/intervista.mjs";
import { srcLocale } from "./strumenti/url-immagini.mjs";
import { selezionaCarosello, urlImmagineSicuro, TESTI_CAROSELLO, FALLBACK_CAROSELLO, ROTAZIONE_MS } from "./strumenti/carosello-home.mjs";
import { R, USCITE, SONDAGGI, NEWSLETTER } from "./rubriche.mjs";
import { TESTI_NAV, renderNavigazione, tastoMenu, selezionaOriginali, pianoHome, ancoreHome, filtraAncore, selezionaRecensioni, selezionaRecensioneHome } from "./strumenti/navigazione.mjs";
import { idGa4Valido, renderConsenso, renderPreferenze, renderScriptConsenso } from "./strumenti/consenso.mjs";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const CONTENUTI = path.join(ROOT, "content", "articoli");
const TRADUZIONI = path.join(ROOT, "content", "traduzioni");
const PAGINE = path.join(ROOT, "content", "pagine");
const PUBBLICO = path.join(ROOT, "public");
const DIST = path.join(ROOT, "dist");
const CON_BOZZE = process.argv.includes("--bozze");
const CODICI = Object.keys(LINGUE);

// ---------- utilità ----------
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const urlAssoluto = (p) => config.url.replace(/\/$/, "") + p;
const formati = {};
const data = (l, d, tipo) => {
  const k = `${l}-${tipo}`;
  formati[k] ??= new Intl.DateTimeFormat(LINGUE[l].intl, tipo === "lunga"
    ? { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" }
    : { day: "numeric", month: "short", timeZone: "Europe/Rome" });
  return formati[k].format(d);
};

// Autori (sito.config.mjs): la firma predefinita vale per gli articoli senza "autore".
const AUTORE_PREDEFINITO = idPredefinito(config);
const nomeAutore = (id) => config.autori[id].nome;

// Percorsi: l'italiano non ha prefisso, le altre lingue sì (/en/, /de/...)
const pre = (l) => (l === PRINCIPALE ? "" : `/${l}`);
const P = {
  home: (l) => `${pre(l)}/`,
  articolo: (l, slug) => `${pre(l)}/${T[l].seg.articoli}/${slug}/`,
  categoria: (l, k) => `${pre(l)}/${T[l].seg.categoria}/${k}/`,
  archivio: (l) => `${pre(l)}/${T[l].seg.archivio}/`,
  indie: (l) => `${pre(l)}/indie/`,
  specialeGta6: () => "/speciale-gta-6/",
  recensioni: () => "/recensioni/",
  autore: (l, id = AUTORE_PREDEFINITO) => `${pre(l)}/autore/${id}/`,
  rss: (l) => `${pre(l)}/rss.xml`,
  quiz: (l) => `${pre(l)}/quiz/`,
  uscite: (l) => `${pre(l)}/${R[l].seg.uscite}/`,
  sondaggio: (l) => `${pre(l)}/${R[l].seg.sondaggio}/`,
  newsletterGrazie: "/newsletter/grazie/",
  newsletterConfermata: "/newsletter/confermata/",
  pagina: (l, slug) => `${pre(l)}/${slug}/`,
};
const tuttePerLingua = (f) => Object.fromEntries(CODICI.map((l) => [l, f(l)]));

function scrivi(rel, contenuto) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contenuto);
}
const scriviPagina = (percorso, html) => scrivi(percorso.endsWith("/") ? `${percorso}index.html` : percorso, html);

function copiaCartella(da, a) {
  if (!fs.existsSync(da)) return;
  for (const voce of fs.readdirSync(da, { withFileTypes: true })) {
    const src = path.join(da, voce.name);
    const dst = path.join(a, voce.name);
    if (voce.isDirectory()) copiaCartella(src, dst);
    else { fs.mkdirSync(a, { recursive: true }); fs.copyFileSync(src, dst); }
  }
}

const minutiLettura = (l, testo) =>
  Math.max(1, Math.round(l === "ja" ? testo.replace(/\s+/g, "").length / 500 : testo.split(/\s+/).filter(Boolean).length / 220));
const leggiDataFm = (v) => (v instanceof Date ? v : new Date(v));

// ---------- lettura articoli ----------
function leggiOriginali() {
  if (!fs.existsSync(CONTENUTI)) return [];
  const errori = [];
  const articoli = fs.readdirSync(CONTENUTI)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const originale = fs.readFileSync(path.join(CONTENUTI, file), "utf8");
      const { data: d, content } = matter(originale);
      const verifica = validaArticolo(file, originale, { categorie: Object.keys(config.categorie), bozza: d.bozza === true });
      for (const problema of verifica.errori) errori.push(`${file}: ${problema}`);
      for (const avviso of verifica.avvisi) console.warn(`Avviso ${file}: ${avviso}`);
      const slug = file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
      const dataPub = leggiDataFm(d.data);
      if (!d.titolo) errori.push(`${file}: manca "titolo"`);
      const firma = risolviFirma(d, config);
      for (const problema of firma.errori) errori.push(`${file}: ${problema}`);
      if (Number.isNaN(dataPub.getTime())) errori.push(`${file}: "data" non valida (usa AAAA-MM-GG)`);
      if (d.categoria && !config.categorie[d.categoria]) {
        errori.push(`${file}: categoria "${d.categoria}" sconosciuta (usa: ${Object.keys(config.categorie).join(", ")})`);
      }
      return {
        lingua: PRINCIPALE, file, id: slug, slug,
        titolo: d.titolo || slug,
        sommario: d.sommario || "",
        autore: firma.autore,
        supervisione: firma.supervisione,
        data: dataPub,
        categoria: config.categorie[d.categoria] ? d.categoria : "industria",
        tag: Array.isArray(d.tag) ? d.tag : [],
        viralita: Number(d.viralita) || 0,
        newsletter: d.newsletter !== false, // newsletter: false = escluso dalla newsletter (es. anteprime superate)
        bozza: d.bozza === true,
        fonti: Array.isArray(d.fonti) ? d.fonti.filter((f) => f && f.url) : [],
        immagine: d.immagine || null,
        immagineRiserva: d.immagine_riserva || "",
        altImmagine: d.alt_immagine || d.titolo || "",
        creditiImmagine: d.crediti_immagine || "",
        parolaChiave: d.parola_chiave || "",
        titoloSeo: d.titolo_seo || "",
        aggiornato: d.aggiornato ? leggiDataFm(d.aggiornato) : null,
        minuti: minutiLettura(PRINCIPALE, content),
        html: strutturaIntervista(sanificaHtml(marked.parse(rimuoviNote(content)).replace(/<p>\s*<\/p>/g, "")), d, { lingua: PRINCIPALE, file }),
        url: P.articolo(PRINCIPALE, slug),
      };
    });
  for (const a of articoli) {
    const avvisi = [];
    if (a.sommario.length > 160) avvisi.push(`sommario di ${a.sommario.length} caratteri (meglio 140-155)`);
    if ((a.titoloSeo || a.titolo).length > 65) avvisi.push(`titolo per Google di ${(a.titoloSeo || a.titolo).length} caratteri (meglio entro 60: usa titolo_seo)`);
    if (a.immagine && !a.creditiImmagine) avvisi.push("immagine senza crediti_immagine");
    if (avvisi.length) console.warn(`Avviso ${a.file}: ${avvisi.join("; ")}`);
  }
  if (errori.length) {
    console.error("Controlla questi articoli:\n  " + errori.join("\n  "));
    process.exit(1);
  }
  return articoli;
}

// Una traduzione prende dall'originale data, categoria, immagini, fonti e stato (bozza o pubblicato).
function leggiTraduzioni(originali) {
  const perFile = new Map(originali.map((a) => [a.file, a]));
  const risultato = [];
  for (const l of CODICI) {
    if (l === PRINCIPALE) continue;
    const cartella = path.join(TRADUZIONI, l);
    if (!fs.existsSync(cartella)) continue;
    for (const file of fs.readdirSync(cartella).filter((f) => f.endsWith(".md"))) {
      const base = perFile.get(file);
      if (!base) { console.warn(`Avviso traduzioni/${l}/${file}: manca l'articolo italiano con lo stesso nome, ignorata.`); continue; }
      const { data: d, content } = matter(fs.readFileSync(path.join(cartella, file), "utf8"));
      if (!d.titolo || !content.trim()) { console.warn(`Avviso traduzioni/${l}/${file}: mancano titolo o testo, ignorata.`); continue; }
      const slug = String(d.slug || base.slug).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "") || base.slug;
      // Una traduzione può essere aggiornata in un giorno diverso dall'originale.
      // Date visibili, JSON-LD, OpenGraph e sitemap devono riflettere quella modifica.
      const aggiornato = d.aggiornato ? leggiDataFm(d.aggiornato) : base.aggiornato;
      if (aggiornato && (!Number.isFinite(aggiornato.getTime()) || aggiornato < base.data)) {
        throw new Error(`Data aggiornamento non valida: traduzioni/${l}/${file}`);
      }
      const erroreFirma = erroreFirmaTraduzione(d, base);
      if (erroreFirma) throw new Error(`Firma non valida: traduzioni/${l}/${file}: ${erroreFirma}`);
      risultato.push({
        ...base,
        lingua: l, file, slug,
        titolo: d.titolo,
        aggiornato,
        titoloSeo: d.titolo_seo || "",
        sommario: d.sommario || "",
        altImmagine: d.alt_immagine || d.titolo,
        creditiImmagine: d.crediti_immagine || base.creditiImmagine,
        tag: Array.isArray(d.tag) ? d.tag : base.tag,
        parolaChiave: d.parola_chiave || "",
        minuti: minutiLettura(l, content),
        html: strutturaIntervista(sanificaHtml(marked.parse(rimuoviNote(content)).replace(/<p>\s*<\/p>/g, "")), d, { lingua: l, file }),
        url: P.articolo(l, slug),
        originale: base,
      });
    }
  }
  return risultato;
}

const ordina = (lista) => lista.sort((a, b) => b.data - a.data || b.viralita - a.viralita);

// ---------- pagine fisse ----------
function leggiPagine() {
  const pagine = [];
  for (const l of CODICI) {
    const cartella = path.join(PAGINE, l);
    if (!fs.existsSync(cartella)) continue;
    for (const file of fs.readdirSync(cartella).filter((f) => f.endsWith(".md"))) {
      const { data: d, content } = matter(fs.readFileSync(path.join(cartella, file), "utf8"));
      const id = file.replace(/\.md$/, "");
      pagine.push({
        lingua: l, id,
        titolo: d.titolo || id, menu: d.menu || d.titolo || id,
        slug: d.slug || id, ordine: Number(d.ordine) || 99,
        descrizione: d.descrizione || "", sopratitolo: d.sopratitolo || "", occhiello: d.occhiello || "",
        corpo: content,
        url: P.pagina(l, d.slug || id),
      });
    }
  }
  return pagine;
}

// ---------- immagini ----------
// Se l'immagine principale non si carica, si prova quella di riserva; se manca anche quella, resta la copertina colorata.
const QUANDO_ERRORE = `if(this.dataset.riserva){this.src=this.dataset.riserva;this.dataset.riserva=''}else{(this.closest('figure')||this).remove()}`;
function img({ src, riserva = "", alt = "", lazy = true, priorita = false, classe = "" }) {
  src = srcLocale(src, config.url);
  riserva = srcLocale(riserva, config.url);
  return `<img${classe ? ` class="${classe}"` : ""} src="${esc(src)}"${riserva ? ` data-riserva="${esc(riserva)}"` : ""} alt="${esc(alt)}" loading="${lazy ? "lazy" : "eager"}"${priorita ? ' fetchpriority="high"' : ""} decoding="async" referrerpolicy="no-referrer" onerror="${QUANDO_ERRORE}">`;
}
// Immagini nel testo: ![testo alternativo](url "crediti") diventa una figura con didascalia
marked.use({
  renderer: {
    image({ href, title, text }) {
      return `</p><figure class="immagine-testo">${img({ src: href, alt: text })}${title ? `<figcaption>${esc(title)}</figcaption>` : ""}</figure><p>`;
    },
  },
});
// Tabelle: una cornice che scorre di lato su telefono; i punteggi (es. 3-1) non vanno mai a capo
marked.use({
  hooks: {
    postprocess(html) {
      return html
        .replace(/<table>/g, '<div class="tabella" tabindex="0"><table>')
        .replace(/<\/table>/g, "</table></div>")
        .replace(/<td>(\d{1,2}\s?[-–]\s?\d{1,2})<\/td>/g, '<td class="punteggio">$1</td>');
    },
  },
});
const urlImmagine = (u) => (!u ? "" : /^https?:\/\//.test(u) ? u : urlAssoluto(u.startsWith("/") ? u : `/${u}`));

// ---------- componenti ----------
const colore = (cat) => config.categorie[cat].colore;
// Illustrazione di copertina usata quando un articolo non ha una foto (public/copertine)
const COPERTINA_CAT = { console: "console", pc: "pc", retro: "retro", industria: "industria" };
// Tre varianti per categoria: la scelta dipende dall'articolo, così le schede vicine non sono identiche
// (gli articoli consecutivi della stessa categoria ruotano tra le tre varianti; ARTE_VARIANTI si riempie dopo la lettura)
const ARTE_VARIANTI = new Map();
const varianteArte = (a) => ARTE_VARIANTI.get(a.id) || ((([...String(a.id || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)) % 3) + 1);
const fileArte = (a) => `/copertine/${COPERTINA_CAT[a.categoria] || "console"}-${varianteArte(a)}.png`;
const nomeCat = (l, cat) => T[l].categorie[cat]?.nome || config.categorie[cat].nome;
const pallino = (cat) => `<span class="pallino" data-colore="${colore(cat)}" aria-hidden="true"></span>`;
const etichettaCat = (l, cat) =>
  `<a class="cat" href="${P.categoria(l, cat)}" data-colore="${colore(cat)}">${esc(nomeCat(l, cat))}</a>`;
// Stessa etichetta senza link, per i riquadri che sono già un link
const etichettaCatSemplice = (l, cat) => `<span class="cat" data-colore="${colore(cat)}">${esc(nomeCat(l, cat))}</span>`;
const segnoBozza = (a) => (a.bozza ? `<span class="segno-bozza">${esc(T[a.lingua].bozza)}</span>` : "");
const hype = (l, v) => {
  const pieni = Math.round(Math.max(0, Math.min(100, v)) / 10);
  const tacche = Array.from({ length: 10 }, (_, i) => `<i${i < pieni ? ' class="on"' : ""}></i>`).join("");
  return v ? `<span class="hype" role="img" aria-label="${esc(T[l].hypeAria(v))}"><span class="hype-nome" aria-hidden="true">Hype</span><span class="hype-barra" aria-hidden="true">${tacche}</span><b aria-hidden="true">${v}</b></span>` : "";
};

// Tasto "Mi piace": il conteggio è condiviso tra tutte le lingue (usa l'identificativo dell'articolo italiano).
const tastoLike = (a) =>
  a.bozza
    ? ""
    : `<button type="button" class="tasto-like" data-like="${esc(a.id)}" data-no="${esc(T[a.lingua].miPiace)}" data-si="${esc(T[a.lingua].tiPiace)}" aria-pressed="false"><svg class="cuore" viewBox="0 0 9 8" aria-hidden="true"><path d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z"/></svg><span class="like-testo">${esc(T[a.lingua].miPiace)}</span><span class="like-conto" aria-live="polite"></span></button>`;

const ICONE = {
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3z"/>',
  telegram: '<path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.5 3.1c.9-.3 1.6.2 1.4 1.2z"/>',
  x: '<path d="M17.8 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.7-6 6.7H1.3l7.7-8.8L.9 2.5h6.8l4.7 6.1 5.4-6.1zm-1.2 17.1h1.8L6.6 4.3H4.6l12 15.3z"/>',
  facebook: '<path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/>',
  link: '<path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zm-2.8 6.4a4.5 4.5 0 0 1-3.2-7.7l2.5-2.5a1 1 0 1 1 1.4 1.4L6 13.5a2.5 2.5 0 0 0 3.5 3.5L12 14.5a1 1 0 1 1 1.4 1.4L11 18.4a4.5 4.5 0 0 1-3.2 1.4zm8.2-5.6a1 1 0 0 1-.7-1.7L18 10a2.5 2.5 0 0 0-3.5-3.5L12 9a1 1 0 1 1-1.4-1.4L13 5a4.5 4.5 0 0 1 6.4 6.4L16.7 14a1 1 0 0 1-.7.2z"/>',
  condividi: '<path d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7l-6.7 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1z"/>',
  globo: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.4-3.6A15.7 15.7 0 0 0 8.1 8zM12 20a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.2 5.6a15.7 15.7 0 0 0 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.8-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4z"/>',
};
const icona = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;
function condivisione(a) {
  if (a.bozza) return "";
  const t = T[a.lingua];
  const url = urlAssoluto(a.url);
  const testo = a.titolo;
  const e = encodeURIComponent;
  const voci = [
    ["whatsapp", "WhatsApp", `https://wa.me/?text=${e(`${testo} ${url}`)}`],
    ["telegram", "Telegram", `https://t.me/share/url?url=${e(url)}&text=${e(testo)}`],
    ["x", "X", `https://x.com/intent/post?text=${e(testo)}&url=${e(url)}`],
    ["facebook", "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`],
  ];
  return `<div class="condividi" id="condividi" data-url="${esc(url)}" data-titolo="${esc(testo)}">
  <p class="condividi-titolo">${esc(t.passala)}</p>
  <div class="condividi-tasti">
    <button type="button" class="tasto-condividi nativo" hidden>${icona("condividi")}<span>${esc(t.condividi)}</span></button>
    ${voci.map(([k, nome, href]) => `<a class="tasto-condividi" data-rete="${k}" href="${esc(href)}" target="_blank" rel="noopener">${icona(k)}<span>${nome}</span></a>`).join("\n    ")}
    <button type="button" class="tasto-condividi copia" data-testo="${esc(t.copiaLink)}" data-fatto="${esc(t.linkCopiato)}">${icona("link")}<span class="copia-testo">${esc(t.copiaLink)}</span></button>
  </div>
</div>`;
}

// Selettore della lingua: porta alla stessa pagina nelle altre lingue, o alla loro prima pagina se non è tradotta.
function selettoreLingua(l, alternative) {
  const voci = CODICI.map((x) => {
    const href = alternative[x] || P.home(x);
    return `<li><a href="${href}" hreflang="${LINGUE[x].hreflang}" lang="${LINGUE[x].hreflang}"${x === l ? ' aria-current="true"' : ""}><span class="lingua-codice">${LINGUE[x].bandiera}</span>${esc(LINGUE[x].nome)}</a></li>`;
  }).join("");
  return `<details class="lingue"><summary aria-label="${esc(T[l].lingua)}: ${esc(LINGUE[l].nome)}">${icona("globo")}<span>${LINGUE[l].bandiera}</span></summary><ul>${voci}</ul></details>`;
}

let PAGINE_FISSE = [];
const pagineDi = (l) => PAGINE_FISSE.filter((p) => p.lingua === l).sort((a, b) => a.ordine - b.ordine);
const urlPaginaFissa = (l, id) => (PAGINE_FISSE.find((p) => p.lingua === l && p.id === id) || PAGINE_FISSE.find((p) => p.lingua === PRINCIPALE && p.id === id))?.url || P.home(l);

// Titoli concisi per le homepage evidenziate nell'audit SEO del 22/11.
// Mantengono il brand e descrivono l'argomento. Non alterano H1, testi o traduzioni.
const TITOLI_HOME_SEO = Object.freeze({
  it: "Soffia Cartuccia | Notizie e guide videogiochi",
  en: "Soffia Cartuccia | Video Game News and Guides",
  de: "Soffia Cartuccia | Gaming-News und Retrogames",
  es: "Soffia Cartuccia | Noticias y guías de videojuegos",
  ru: "Soffia Cartuccia | Игровые новости и ретро",
});

// Navigation Update: voci del menu laterale. Solo percorsi generati da questo build o ancore di sezioni della homepage;
// le voci disponibili in una sola lingua (Speciale GTA 6, Sfondi pixel, Newsletter) compaiono solo dove esistono.
let MENU_SPECIALE_GTA6 = false;
let MENU_RECENSIONI = false;
// Ancore generate dalla homepage di ogni lingua (calcolate con lo stesso piano usato da home()).
let ANCORE_HOME = {};
function gruppiMenu(l) {
  return filtraAncore(vociMenu(l), P.home(l), ANCORE_HOME[l] || new Set());
}
function vociMenu(l) {
  const t = T[l];
  const u = U[l];
  const k = TESTI_NAV[l] || TESTI_NAV[PRINCIPALE];
  const sfondi = PAGINE_FISSE.find((p) => p.lingua === l && p.id === "sfondi");
  // Premi Start esiste solo in italiano: la voce compare dove c'è la pagina della rubrica.
  const premiStart = PAGINE_FISSE.find((p) => p.lingua === l && p.id === "premi-start");
  return [
    { id: "esplora", titolo: k.gruppi.esplora, voci: [
      { id: "home", etichetta: t.home, href: P.home(l), icona: "home" },
      { id: "ultime", etichetta: t.ultimeNotizie, href: `${P.home(l)}#t-ultime`, icona: "ultime" },
      { id: "archivio", etichetta: t.archivio, href: P.archivio(l), icona: "archivio" },
    ] },
    { id: "categorie", titolo: k.gruppi.categorie, voci: Object.keys(config.categorie).map((c) => ({ id: c, etichetta: nomeCat(l, c), href: P.categoria(l, c), colore: colore(c), icona: c })) },
    { id: "rubriche", titolo: k.gruppi.rubriche, voci: [
      l === PRINCIPALE && MENU_RECENSIONI ? { id: "recensioni", etichetta: "Recensioni", href: P.recensioni(), icona: "recensioni" } : null,
      { id: "indie", etichetta: u.indieTitle, href: P.indie(l), icona: "indie" },
      premiStart ? { id: "premi-start", etichetta: premiStart.menu, href: premiStart.url, icona: "premistart" } : null,
      l === PRINCIPALE && MENU_SPECIALE_GTA6 ? { id: "gta6", etichetta: "Speciale GTA 6", href: P.specialeGta6(), icona: "gta6" } : null,
      { id: "digest", etichetta: u.digest, href: `${P.home(l)}#t-digest`, icona: "digest" },
      { id: "uscite", etichetta: R[l].uscite.nome, href: P.uscite(l), icona: "uscite" },
    ] },
    { id: "community", titolo: k.gruppi.community, voci: [
      { id: "quiz", etichetta: QUIZ[l].nome, href: P.quiz(l), icona: "quiz" },
      { id: "sondaggio", etichetta: R[l].poll.nome, href: P.sondaggio(l), icona: "sondaggio" },
      { id: "checkpoint", etichetta: u.checkpoint, href: `${P.home(l)}#checkpoint`, icona: "checkpoint" },
      sfondi ? { id: "sfondi", etichetta: sfondi.menu, href: sfondi.url, icona: "sfondi" } : null,
      l === PRINCIPALE ? { id: "newsletter", etichetta: "Newsletter", href: `${P.home(l)}#t-newsletter`, icona: "newsletter" } : null,
    ] },
  ];
}

// Statistiche solo con un ID GA4 valido: con "ga4" vuoto spariscono riquadro, voce nel piede e script.
const CON_ANALYTICS = idGa4Valido(config.analytics?.ga4);

function pagina({ l, titolo, titoloSeo = "", descrizione, percorso, corpo, tipo = "website", ticker = [], articolo = null, alternative = {}, robots = "index, follow, max-image-preview:large, max-snippet:-1", errore = false }) {
  // Pagine di errore (404): fuori da Google, senza canonical, hreflang né og:url
  if (errore) robots = "noindex, follow";
  const t = T[l];
  const u = U[l];
  descrizione ??= t.motto;
  alternative = errore ? {} : { ...alternative, [l]: percorso };
  const titoloCompleto = titolo ? `${titoloSeo || titolo} – ${config.nome}` : (percorso === P.home(l) && TITOLI_HOME_SEO[l] ? TITOLI_HOME_SEO[l] : `${config.nome} – ${t.motto}`);
  const immagineSocial = articolo?.immagine ? urlImmagine(articolo.immagine) : urlAssoluto(articolo ? fileArte(articolo) : "/condivisione.png");
  const metaArticolo = articolo
    ? `\n<meta property="article:published_time" content="${articolo.data.toISOString()}">${articolo.aggiornato ? `\n<meta property="article:modified_time" content="${articolo.aggiornato.toISOString()}">` : ""}\n<meta property="article:section" content="${esc(nomeCat(l, articolo.categoria))}">${articolo.tag.map((x) => `\n<meta property="article:tag" content="${esc(x)}">`).join("")}`
    : "";
  const hreflang = CODICI.filter((x) => alternative[x])
    .map((x) => `\n<link rel="alternate" hreflang="${LINGUE[x].hreflang}" href="${urlAssoluto(alternative[x])}">`).join("")
    + (alternative[PRINCIPALE] ? `\n<link rel="alternate" hreflang="x-default" href="${urlAssoluto(alternative[PRINCIPALE])}">` : "");
  const ogAlt = CODICI.filter((x) => x !== l && alternative[x]).map((x) => `\n<meta property="og:locale:alternate" content="${LINGUE[x].og}">`).join("");
  const menu = renderNavigazione({ l, percorso, gruppi: gruppiMenu(l) });
  const vociTicker = ticker.map((a) => `<a href="${a.url}">${pallino(a.categoria)}${esc(a.titolo)}</a>`).join("");
  const nastro = ticker.length
    ? `<div class="ticker" aria-label="${esc(t.ultimeNotizie)}"><span class="ticker-etichetta">${esc(t.live)}</span><div class="ticker-finestra"><div class="ticker-nastro">${vociTicker}<span class="ticker-copia" aria-hidden="true">${vociTicker.replace(/<a /g, '<a tabindex="-1" ')}</span></div></div></div>`
    : "";
  const linkPiede = [`<a href="${P.archivio(l)}">${esc(t.archivio)}</a>`, `<a href="${P.autore(l)}">${esc(config.autore)}</a>`, `<a href="${P.indie(l)}">${esc(U[l].indieTitle)}</a>`, `<a href="${P.uscite(l)}">${esc(R[l].uscite.nome)}</a>`, `<a href="${P.sondaggio(l)}">${esc(R[l].poll.nome)}</a>`, ...pagineDi(l).map((p) => `<a href="${p.url}">${esc(p.menu)}</a>`), `<a href="${P.rss(l)}">${esc(t.feedRss)}</a>`, ...(CON_ANALYTICS ? [renderPreferenze(l)] : [])].join("");
  return `<!doctype html>
<html lang="${LINGUE[l].hreflang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titoloCompleto)}</title>
<meta name="description" content="${esc(descrizione)}">
<meta name="theme-color" content="#15122b">
<meta name="robots" content="${robots}">
${errore ? "" : `<link rel="canonical" href="${urlAssoluto(percorso)}">${hreflang}`}
<meta property="og:type" content="${tipo}">
<meta property="og:title" content="${esc(titolo || config.nome)}">
<meta property="og:description" content="${esc(descrizione)}">
${errore ? "" : `<meta property="og:url" content="${urlAssoluto(percorso)}">`}
<meta property="og:site_name" content="${esc(config.nome)}">
<meta property="og:locale" content="${LINGUE[l].og}">${ogAlt}
<meta property="og:image" content="${esc(immagineSocial)}">
<meta property="og:image:alt" content="${esc(articolo?.immagine ? articolo.altImmagine : config.nome)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titoloSeo || titolo || config.nome)}">
<meta name="twitter:description" content="${esc(descrizione)}">
<meta name="twitter:image" content="${esc(immagineSocial)}">${metaArticolo}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(config.nome)}" href="${P.rss(l)}">
${FONT_PRECARICA}<link rel="stylesheet" href="/font.css">
<link rel="stylesheet" href="/stile.css">
<link rel="stylesheet" href="/novita.css">
<link rel="stylesheet" href="/quiz.css">
<link rel="stylesheet" href="/rubriche.css">
<link rel="stylesheet" href="/navigazione.css">${config.googleVerifica ? `\n<meta name="google-site-verification" content="${esc(config.googleVerifica)}">` : ""}
</head>
<body>
${CON_BOZZE ? `<div class="banner-anteprima">${esc(t.banner)}</div>` : ""}
<a class="salta" href="#contenuto">${esc(t.vaiContenuto)}</a>
${CON_ANALYTICS ? renderConsenso(l, urlPaginaFissa(l, "privacy"), config.privacyAggiornata) : ""}
<header class="testata">
  <div class="testata-riga">
    ${tastoMenu(l)}
    <a class="marchio" href="${P.home(l)}" aria-label="${esc(config.nome)}, ${esc(t.home)}"><span>Soffia</span><span>Cartuccia</span><i class="cursore" aria-hidden="true"></i></a>
    <div class="testata-destra">
      <button type="button" class="bottone-ricerca" data-ricerca-apri hidden aria-haspopup="dialog">${esc(u.search)} ⌕</button>
      ${selettoreLingua(l, alternative)}
    </div>
  </div>
  ${nastro}
</header>
<div class="impianto" data-impianto>
${menu}
<main id="contenuto">
${corpo}
</main>
</div>
<div class="menu-velo" data-menu-velo aria-hidden="true" hidden></div>
<footer class="piede">
  <p class="piede-marchio">Soffia Cartuccia</p>
  <p>${esc(t.motto)}. ${esc(t.fontiPiede)}</p>
  <p class="piede-link">${linkPiede}</p>
  <nav class="piede-lingue" aria-label="${esc(t.lingua)}">${CODICI.map((x) => `<a href="${alternative[x] || P.home(x)}" hreflang="${LINGUE[x].hreflang}" lang="${LINGUE[x].hreflang}"${x === l ? ' aria-current="true"' : ""}>${esc(LINGUE[x].nome)}</a>`).join("")}</nav>
</footer>
<button type="button" class="torna-su" data-torna-su aria-label="${esc(t.tornaSu)}" title="${esc(t.tornaSu)}" hidden><span aria-hidden="true">↑</span></button>
<dialog class="ricerca-dialog" data-ricerca-dialog data-scrivi="${esc(u.searchType)}" data-vuoto="${esc(u.searchEmpty)}" data-errore="${esc(u.searchError)}" aria-labelledby="ricerca-titolo">
 <div class="ricerca-top"><h2 id="ricerca-titolo">${esc(u.search)}</h2><button class="bottone-ricerca" type="button" data-ricerca-chiudi>${esc(u.close)}</button></div>
 <label for="ricerca-input">${esc(u.searchHint)}</label>
 <input id="ricerca-input" type="search" data-ricerca-input autocomplete="off" maxlength="120" placeholder="${esc(u.searchHint)}">
 <p class="ricerca-stato" data-ricerca-stato role="status" aria-live="polite">${esc(u.searchType)}</p><ul class="ricerca-risultati" data-ricerca-risultati></ul>
</dialog>
<script src="/esperienza.js" defer></script>
<script src="/navigazione.js" defer></script>
${CON_ANALYTICS ? renderScriptConsenso({ id: config.analytics.ga4, url: config.url, campagne: config.analytics.campagne, errore }) : ""}
${percorso === "/sfondi/" ? '<script src="/sfondi-contatore.js" defer></script>' : ""}
<script>document.addEventListener("click",function(e){document.querySelectorAll("details.lingue[open]").forEach(function(d){if(!d.contains(e.target))d.removeAttribute("open")})});</script>
</body>
</html>`;
}

function scheda(a) {
  const l = a.lingua;
  const copertina = `<span class="copertina-nome" aria-hidden="true">${esc(nomeCat(l, a.categoria))}</span>${
    a.immagine ? img({ src: a.immagine, riserva: a.immagineRiserva, alt: a.altImmagine }) : ""}`;
  return `<article class="scheda" data-colore="${colore(a.categoria)}">
  <div class="copertina" data-arte="${varianteArte(a)}">${copertina}</div>
  <div class="scheda-corpo">
    <p class="meta">${etichettaCat(l, a.categoria)}<time datetime="${a.data.toISOString()}">${data(l, a.data, "breve")}</time>${segnoBozza(a)}</p>
    <h2 class="titolo-scheda"><a href="${a.url}">${esc(a.titolo)}</a></h2>
    ${a.sommario ? `<p class="sommario">${esc(a.sommario)}</p>` : ""}
    ${hype(l, a.viralita)}
  </div>
</article>`;
}

function inTendenza(articoli) {
  const settimana = 7 * 24 * 3600 * 1000;
  const piuRecente = articoli[0]?.data.getTime() ?? Date.now();
  let lista = articoli.filter((a) => piuRecente - a.data.getTime() <= settimana);
  if (lista.length < 3) lista = articoli.slice(0, 10);
  return [...lista].sort((a, b) => b.viralita - a.viralita).slice(0, 5);
}

// ---------- pagine ----------
// Meta descrizioni delle homepage, più utili del motto breve nei risultati di ricerca.
const DESCRIZIONI_HOME = Object.freeze(  {
    "it": "Notizie e approfondimenti su PS5, Xbox, Nintendo Switch 2, PC e retrogaming. Scopri il mondo indie e le storie dei videogiochi su Soffia Cartuccia.",
    "en": "Video game news for PS5, Xbox, Nintendo Switch 2, PC and retro gaming. Read indie discoveries, releases and sourced stories on Soffia Cartuccia.",
    "de": "Aktuelle Gaming-News zu PS5, Xbox, Nintendo Switch 2, PC und Retrospielen. Entdecke Indie-Games, neue Releases und Hintergründe auf Soffia Cartuccia.",
    "es": "Noticias de PS5, Xbox, Nintendo Switch 2, PC y retro. Descubre juegos indie, próximos lanzamientos y artículos con fuentes en Soffia Cartuccia.",
    "no": "Spillnyheter om PS5, Xbox, Nintendo Switch 2, PC og retrospill. Les om nye spill, indiespill og historier med kilder hos Soffia Cartuccia.",
    "sv": "Spelnyheter om PS5, Xbox, Nintendo Switch 2, PC och retrospel. Läs om nya spel, indiespel och artiklar med källor på Soffia Cartuccia.",
    "fi": "Peliuutisia PS5:stä, Xboxista, Nintendo Switch 2:sta, PC:stä ja retropeleistä. Löydä indiepelit, uutuudet ja lähteistetyt jutut Soffia Cartuccialta.",
    "ja": "PS5、Xbox、Nintendo Switch 2、PC、レトロゲームのニュースや解説を掲載。インディー作品、新作情報、ゲームの歴史を出典へのリンクとともにSoffia Cartucciaで紹介します。",
    "ru": "Новости видеоигр для PS5, Xbox, Nintendo Switch 2, ПК и ретроигр. Инди-проекты, новинки и материалы со ссылками на источники на Soffia Cartuccia."
  });
// Titoli SEO distinti per lingue che avevano pagine con title identici nel crawl del 15/11.
// I titoli visibili e le traduzioni non vengono alterati.
const TITOLI_QUIZ_SEO = Object.freeze({ no: "Dagens spillquiz: test kunnskapene dine", sv: "Dagens spelquiz: testa dina kunskaper" });
const TITOLI_AUTORE_SEO = Object.freeze({ de: "Gianmarco Buono: Gründer und Gaming-Autor", es: "Gianmarco Buono: autor de videojuegos" });

// Carosello di apertura (issue #92): selezione al build, riallineamento al cambio di data in public/carosello.js.
const CSS_CAROSELLO = fs.readFileSync(path.join(ROOT, "src", "carosello.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
function caroselloHome(l, { voci, candidati, recenti, oggi }) {
  const t = T[l];
  const k = TESTI_CAROSELLO[l] || TESTI_CAROSELLO[PRINCIPALE];
  const n = voci.length;
  const posizione = (i) => k.posizione.replace("{n}", i + 1).replace("{tot}", n);
  const slide = candidati.map(({ a, giorno }, i) => {
    const visibile = i < n;
    const titolo = i === 0 ? "h1" : "h2";
    const foto = urlImmagineSicuro(a.immagine);
    const riserva = urlImmagineSicuro(a.immagineRiserva);
    return `<article class="carosello-slide" data-colore="${colore(a.categoria)}" data-giorno="${esc(giorno)}" role="group" aria-roledescription="${esc(k.slide)}" aria-label="${esc(posizione(i))}"${visibile ? "" : " hidden"}>
    <a class="carosello-media copertina" data-arte="${varianteArte(a)}" href="${esc(a.url)}" tabindex="-1" aria-hidden="true">${foto ? img({ src: foto, riserva, alt: "", lazy: i > 0, priorita: i === 0 }) : ""}</a>
    <div class="carosello-testo">
      <p class="meta">${etichettaCat(l, a.categoria)}<time datetime="${a.data.toISOString()}">${data(l, a.data, "lunga")}</time></p>
      <${titolo}${i === 0 ? ' id="t-apertura"' : ""} class="eroe-titolo carosello-titolo"><a href="${esc(a.url)}">${esc(a.titolo)}</a></${titolo}>
      ${a.sommario ? `<p class="eroe-sommario carosello-sommario">${esc(a.sommario)}</p>` : ""}
      <div class="eroe-azioni"><a class="tasto-start" href="${esc(a.url)}">${esc(t.leggi)}</a>${hype(l, a.viralita)}</div>
    </div>
  </article>`;
  }).join("\n  ");
  const etichetta = recenti ? k.recenti : k.ultime;
  return `<style>${CSS_CAROSELLO}</style>
<div class="carosello" data-carosello role="region" aria-roledescription="${esc(k.carosello)}" aria-label="${esc(etichetta)}" data-oggi="${esc(oggi)}" data-fallback="${FALLBACK_CAROSELLO}" data-rotazione="${ROTAZIONE_MS}" data-testo-recenti="${esc(k.recenti)}" data-testo-ultime="${esc(k.ultime)}" data-posizione="${esc(k.posizione)}" data-vai="${esc(k.vai)}" data-pausa="${esc(k.pausa)}" data-avvia="${esc(k.avvia)}">
  <p class="eyebrow carosello-etichetta" data-carosello-etichetta>${esc(etichetta)}</p>
  <div class="carosello-pista" data-carosello-pista>
  ${slide}
  </div>
  <div class="carosello-controlli" data-carosello-controlli hidden>
    <button type="button" class="carosello-tasto" data-carosello-prec aria-label="${esc(k.prec)}"><span aria-hidden="true">←</span></button>
    <div class="carosello-punti" data-carosello-punti></div>
    <button type="button" class="carosello-tasto" data-carosello-succ aria-label="${esc(k.succ)}"><span aria-hidden="true">→</span></button>
    <button type="button" class="carosello-tasto carosello-pausa" data-carosello-pausa aria-label="${esc(k.pausa)}" aria-pressed="false"><span class="icona-pausa" aria-hidden="true"></span></button>
  </div>
</div>`;
}

function home(l, articoli) {
  const t = T[l];
  const u = U[l];
  const alternative = tuttePerLingua(P.home);
  const piano = pianoHome(articoli, { oggi: OGGI });
  const { carosello, resto, ultime, digest, mostrati } = piano;
  // Nessun carosello vuoto e nessuna bozza in apertura: senza articoli pubblicati resta la schermata iniziale.
  if (piano.vuota) {
    return pagina({
      l, percorso: P.home(l), alternative, descrizione: DESCRIZIONI_HOME[l],
      corpo: `<section class="schermata-titolo">
  <p class="schermata-sopra">${esc(t.vuotoSopra)}</p>
  <h1 class="schermata-logo"><span>Soffia</span><span>Cartuccia</span></h1>
  <p class="schermata-lampeggia">${esc(t.vuotoLampeggia)}</p><p class="schermata-sotto">${esc(t.vuotoSotto)}</p>
  <p class="schermata-sotto"><a href="${P.rss(l)}">${esc(t.feedRss)}</a></p>
</section>`,
    });
  }
  const tendenza = inTendenza(articoli);
  // Navigation Update: la homepage mostra cinque blocchi; le sezioni secondarie (calendario uscite, sondaggio,
  // Retro Corner, categorie, archivio) restano nelle loro pagine, raggiungibili dal menu laterale e dalla Community.
  const k = TESTI_NAV[l] || TESTI_NAV[PRINCIPALE];
  // La prima prova resta raggiungibile dall'apertura anche mentre le notizie ruotano.
  // Il richiamo usa titolo e metadati già pubblicati, senza anticipare recensioni o creare hub esteri.
  const recensioneHome = l === PRINCIPALE ? selezionaRecensioneHome(articoli, { oggi: OGGI }) : null;
  if (recensioneHome) mostrati.add(recensioneHome.id);
  const richiamoRecensione = recensioneHome
    ? `<aside class="home-prova" aria-labelledby="t-prova-home"><p class="home-prova-etichetta">Provato da noi</p><h2 id="t-prova-home"><a href="${recensioneHome.url}">${esc(recensioneHome.titoloSeo || recensioneHome.titolo)}</a></h2><p class="home-prova-meta">Recensione · ${esc(nomeCat(l, recensioneHome.categoria))} · ${esc(data(l, recensioneHome.data, "breve"))}</p><a class="home-prova-tutte" href="${P.recensioni()}">Tutte le recensioni</a></aside>`
    : "";
  // La scoperta indie è un articolo autentico già pubblicato, scelto tra i contenuti marcati con il tag 'indie'.
  const scopertaIndie = resto.find(a => a.tag.includes("indie") && !mostrati.has(a.id));
  if (scopertaIndie) mostrati.add(scopertaIndie.id);
  const originali = selezionaOriginali(resto, mostrati);
  const premiStart = PAGINE_FISSE.find((p) => p.lingua === l && p.id === "premi-start");
  for (const { a } of originali) mostrati.add(a.id);
  const copertinaCard = (a) => `<a class="redazione-copertina copertina" data-colore="${colore(a.categoria)}" data-arte="${varianteArte(a)}" href="${a.url}" tabindex="-1" aria-hidden="true"><span class="copertina-nome">${esc(nomeCat(l, a.categoria))}</span>${a.immagine ? img({ src: a.immagine, riserva: a.immagineRiserva, alt: "" }) : ""}</a>`;
  const cardArticolo = ({ etichetta, a, idTitolo = "", hub = null }) => `<article class="redazione-card" data-colore="${colore(a.categoria)}">${copertinaCard(a)}<div class="redazione-corpo"><p class="redazione-formato">${esc(etichetta)}</p><h3${idTitolo ? ` id="${idTitolo}"` : ""}><a href="${a.url}">${esc(a.titolo)}</a></h3>${a.sommario ? `<p>${esc(a.sommario)}</p>` : ""}${hub ? `<a class="intro-link" href="${hub[0]}">${esc(hub[1])} ↗</a>` : ""}</div></article>`;
  const cardRedazione = [
    scopertaIndie ? cardArticolo({ etichetta: u.indieTitle, a: scopertaIndie, idTitolo: "t-indie", hub: [P.indie(l), u.indieTitle] }) : "",
    ...originali.map(({ formato, a }) => cardArticolo({ etichetta: k.formati[formato], a })),
    premiStart
      ? `<article class="redazione-card redazione-speciale"><div class="redazione-corpo"><p class="redazione-formato">Rubrica / Premi Start</p><h3><a href="${premiStart.url}">Come è cominciata davvero</a></h3><p>Le storie dei creator gaming italiani raccontate con le loro parole. Si parte dall'episodio 00 con Dragone7.</p><a class="intro-link" href="${premiStart.url}">Scopri la rubrica ↗</a></div></article>`
      : "",
    l === PRINCIPALE && articoli.some(a => !a.bozza && a.tag.includes("gta-6"))
      ? `<article class="redazione-card redazione-speciale"><div class="redazione-corpo"><p class="redazione-formato">Speciale / Grand Theft Auto VI</p><h3><a href="${P.specialeGta6()}">GTA 6: guide e aggiornamenti in un unico posto</a></h3><p>Uscita, guide e notizie verificate su GTA 6, con le fonti di ogni articolo.</p><a class="intro-link" href="${P.specialeGta6()}">Esplora lo speciale ↗</a></div></article>`
      : "",
  ].filter(Boolean);
  const sfondi = PAGINE_FISSE.find((p) => p.lingua === l && p.id === "sfondi");
  const cardCommunity = [
    `<a class="community-card quiz-richiamo" href="${P.quiz(l)}"><span class="menu-simbolo" aria-hidden="true">✦</span><strong>${esc(QUIZ[l].nome)}</strong><span>${esc(QUIZ[l].intro)}</span></a>`,
    `<a class="community-card" href="${P.sondaggio(l)}"><span class="menu-simbolo" aria-hidden="true">◫</span><strong>${esc(R[l].poll.nome)}</strong><span>${esc(R[l].poll.intro)}</span></a>`,
    `<a class="community-card" href="${P.uscite(l)}"><span class="menu-simbolo" aria-hidden="true">▦</span><strong>${esc(R[l].uscite.nome)}</strong><span>${esc(R[l].uscite.intro)}</span></a>`,
    sfondi ? `<a class="community-card" href="${sfondi.url}"><span class="menu-simbolo" aria-hidden="true">▧</span><strong>${esc(sfondi.menu)}</strong><span>${esc(sfondi.descrizione)}</span></a>` : "",
  ].filter(Boolean);
  const corpo = `
<div class="intro-ritmo"><div><span class="eyebrow">${esc(config.nome)}</span><p>${esc(t.motto)}</p></div><a class="intro-link" href="${P.archivio(l)}">${esc(u.viewArchive)} ↗</a></div>
<section class="eroe eroe-carosello">
  ${caroselloHome(l, carosello)}
  <div class="home-affianco">
  ${richiamoRecensione}
  <aside class="classifica" aria-labelledby="t-classifica">
    <h2 id="t-classifica">${esc(u.editorialHype)}</h2>
    <p class="classifica-nota">${esc(u.editorialHypeHelp)} <a href="${P.archivio(l)}">${esc(u.viewAll)} ↗</a></p>
    <ol>${tendenza.map((a) => `<li data-colore="${colore(a.categoria)}"><a href="${a.url}">${esc(a.titolo)}</a><span class="punti">${a.viralita || "–"}</span></li>`).join("")}</ol>
  </aside>
  </div>
</section>
${ultime.length ? `<section class="flusso homepage-ultime" aria-labelledby="t-ultime"><div class="blocco-heading"><div><span class="eyebrow">01 / ${esc(t.ultimeNotizie)}</span><h2 id="t-ultime" class="titolo-sezione">${esc(t.ultime)}</h2></div><a class="intro-link" href="${P.archivio(l)}">${esc(u.viewAll)} ↗</a></div><div class="griglia">${ultime.map(scheda).join("")}</div>${digest.length ? `<div class="home-digest" aria-labelledby="t-digest"><h3 id="t-digest" class="home-digest-titolo"><span class="menu-simbolo" aria-hidden="true">◷</span>${esc(u.digest)}</h3><p class="home-digest-lead">${esc(u.digestLead)}</p><div class="digest-griglia">${digest.map((a,i)=>`<article class="digest-voce"><span class="digest-numero" aria-hidden="true">0${i+1}</span><h4><a href="${a.url}">${esc(a.titolo)}</a></h4><p>${esc(a.sommario)}</p></article>`).join("")}</div></div>` : ""}</section>` : ""}
${cardRedazione.length ? `<section class="blocco-novita home-redazione" aria-labelledby="t-redazione"><div class="blocco-heading"><div><span class="eyebrow">02 / ${esc(k.redazione)}</span><h2 id="t-redazione" class="titolo-sezione">${esc(k.redazione)}</h2><p>${esc(k.redazioneLead)}</p></div>${l === PRINCIPALE && MENU_RECENSIONI ? `<a class="intro-link" href="${P.recensioni()}">Tutte le recensioni ↗</a>` : ""}</div><div class="redazione-griglia">${cardRedazione.join("")}</div></section>` : ""}
<section class="blocco-novita home-community" aria-labelledby="t-community"><div class="blocco-heading"><div><span class="eyebrow">03 / ${esc(k.gruppi.community)}</span><h2 id="t-community" class="titolo-sezione">${esc(k.community)}</h2><p>${esc(k.communityLead)}</p></div></div>
<div class="community-griglia">${cardCommunity.join("")}</div>
<div class="checkpoint" id="checkpoint" data-checkpoint data-prima="${esc(u.checkpointFirst)}" data-nuovi="${esc(u.checkpointFresh)}" data-aggiornato="${esc(u.checkpointNoNew)}" data-vuoto="${esc(u.checkpointNoNew)}" data-nessun-salvato="${esc(u.savedEmpty)}" data-errore="${esc(u.searchError)}" data-attiva="${esc(u.checkpointOn)}" data-disattiva="${esc(u.checkpointOff)}" data-spento="${esc(u.checkpointOffText)}" role="region" aria-labelledby="t-checkpoint"><div class="blocco-heading"><div><span class="eyebrow">Checkpoint</span><h3 id="t-checkpoint" class="checkpoint-titolo">${esc(u.checkpoint)}</h3><p>${esc(u.checkpointLead)}</p></div><button type="button" class="bottone-salva" data-checkpoint-toggle aria-pressed="false">${esc(u.checkpointOn)}</button></div><div class="checkpoint-layout"><div class="checkpoint-gruppo"><h4>${esc(u.checkpointFresh)}</h4><p class="checkpoint-stato" data-checkpoint-stato aria-live="polite"></p><ul class="checkpoint-lista" data-checkpoint-news></ul></div><div class="checkpoint-gruppo"><h4>${esc(u.checkpointSaved)}</h4><ul class="checkpoint-lista" data-checkpoint-salvati></ul></div></div></div>
</section>
${boxNewsletter(l)}
<script src="/carosello.js" defer></script>`;
  return pagina({ l, percorso: P.home(l), corpo, ticker: articoli.slice(0, 8), alternative, descrizione: DESCRIZIONI_HOME[l] });
}

// Profili da generare in una lingua: quello predefinito sempre, gli altri solo se hanno almeno un articolo.
const autoriConProfilo = (lista) => Object.keys(config.autori).filter((id) => id === AUTORE_PREDEFINITO || lista.some((a) => a.autore === id));

function paginaArticolo(a, stessaLingua, versioni) {
  const l = a.lingua;
  const t = T[l];
  const u = U[l];
  const correlati = selezionaCorrelati(a, stessaLingua);
  const rimando = selezionaRimando(a, stessaLingua);
  const testiRimando = TESTI_PERCORSI[l];
  const rimandoUrl = rimando?.tipo === "gta6" ? rimando.url : rimando?.tipo === "indie" ? P.indie(l) : "";
  const boxRimando = rimando
    ? `<aside class="percorso-editoriale" aria-labelledby="percorso-editoriale-titolo">
         <h2 id="percorso-editoriale-titolo">${esc(rimando.tipo === "gta6" ? testiRimando.gtaTitle : testiRimando.indieTitleBox)}</h2>
         <p>${esc(rimando.tipo === "gta6" ? testiRimando.gtaDesc : testiRimando.indieDescBox)}</p>
         <a href="${rimandoUrl}">${esc(rimando.tipo === "gta6" ? testiRimando.gtaCta : testiRimando.indieCta)} →</a>
       </aside>`
    : "";
  const linkSpeciale = !a.bozza && l === PRINCIPALE && a.tag.some(t => String(t).toLowerCase() === "gta-6")
    ? `<nav class="speciale-gta6-rimando" aria-label="Tutte le notizie GTA 6">
      <a href="${P.specialeGta6()}">🎮 Altri aggiornamenti e guide nello Speciale GTA 6 →</a>
    </nav>`
    : "";
  const fonti = a.fonti.length
    ? `<section class="fonti" aria-labelledby="t-fonti"><div class="fonti-testa"><h2 id="t-fonti">${esc(t.fonti)}</h2><span class="fonti-contatore">${a.fonti.length} ${esc(u.sourcesConsulted)}</span></div><ul>${a.fonti
        .map((f) => `<li><a href="${esc(f.url)}" rel="noopener" target="_blank">${esc(f.titolo || f.url)}</a></li>`)
        .join("")}</ul></section>`
    : "";
  const immagine = a.immagine
    ? `<figure class="immagine">${img({ src: a.immagine, riserva: a.immagineRiserva, alt: a.altImmagine, lazy: false, priorita: true })}${a.creditiImmagine ? `<figcaption>${esc(a.creditiImmagine)}</figcaption>` : ""}</figure>`
    : "";
  const alternative = Object.fromEntries(versioni.map((v) => [v.lingua, v.url]));
  const notaTraduzione = a.originale ? `<p class="nota-traduzione">${t.tradotto(a.originale.url)}</p>` : "";
  const corpoLocalizzato = localizzaLinkArticoli(a.html, l, idDaUrlItaliano, linkTradottiPerLingua[l]);
  const altreLingue = versioni.filter((v) => v.lingua !== l);
  const supervisoreHaProfilo = Boolean(a.supervisione) && autoriConProfilo(stessaLingua).includes(a.supervisione);
  const editore = { "@type": "Organization", name: config.nome, url: config.url, logo: { "@type": "ImageObject", url: urlAssoluto("/logo.png"), width: 512, height: 512 } };
  const jsonld = [
    {
      "@context": "https://schema.org", "@type": "NewsArticle",
      headline: (a.titoloSeo || a.titolo).slice(0, 110), description: a.sommario,
      datePublished: a.data.toISOString(), dateModified: (a.aggiornato || a.data).toISOString(),
      inLanguage: LINGUE[l].intl, articleSection: nomeCat(l, a.categoria),
      keywords: [a.parolaChiave, ...a.tag].filter(Boolean).join(", "),
      ...(a.immagine ? { image: [urlImmagine(a.immagine)] } : {}),
      author: { "@type": "Person", name: nomeAutore(a.autore), url: urlAssoluto(P.autore(l, a.autore)) },
      ...(a.supervisione ? { editor: { "@type": "Person", name: nomeAutore(a.supervisione), ...(supervisoreHaProfilo ? { url: urlAssoluto(P.autore(l, a.supervisione)) } : {}) } } : {}),
      publisher: editore, mainEntityOfPage: { "@type": "WebPage", "@id": urlAssoluto(a.url) },
      ...(a.originale ? { translationOfWork: { "@id": urlAssoluto(a.originale.url) } } : {}),
      ...(a.fonti.length ? { citation: a.fonti.map((f) => f.url) } : {}),
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: config.nome, item: urlAssoluto(P.home(l)) },
        { "@type": "ListItem", position: 2, name: nomeCat(l, a.categoria), item: urlAssoluto(P.categoria(l, a.categoria)) },
        { "@type": "ListItem", position: 3, name: a.titolo, item: urlAssoluto(a.url) },
      ],
    },
  ];
  const corpo = `
<div class="lettura-progresso" data-lettura-progresso aria-hidden="true"></div>
<article class="articolo" data-colore="${colore(a.categoria)}">
  <header class="eroe-articolo">
    <nav class="briciole" aria-label="${esc(t.percorso)}"><a href="${P.home(l)}">${esc(t.home)}</a><span aria-hidden="true">/</span><a href="${P.categoria(l, a.categoria)}">${esc(nomeCat(l, a.categoria))}</a></nav>
    <p class="meta">${etichettaCat(l, a.categoria)}<time datetime="${a.data.toISOString()}">${data(l, a.data, "lunga")}</time><span>${esc(t.minuti(a.minuti))}</span>${segnoBozza(a)}</p>
    <h1>${esc(a.titolo)}</h1>
    ${a.sommario ? `<p class="occhiello">${esc(a.sommario)}</p>` : ""}
    <div class="articolo-trasparenza">
      <p class="articolo-firma">${esc(u.byline)} <a href="${P.autore(l, a.autore)}" rel="author">${esc(nomeAutore(a.autore))}</a></p>${a.supervisione ? `
      <p class="articolo-supervisione">${esc(TESTI_AUTORI[l].supervisione)} ${supervisoreHaProfilo ? `<a href="${P.autore(l, a.supervisione)}">${esc(nomeAutore(a.supervisione))}</a>` : esc(nomeAutore(a.supervisione))}</p>` : ""}
      ${a.aggiornato && a.aggiornato.getTime() > a.data.getTime() ? `<p class="articolo-aggiornato">${esc(u.updatedLabel)} <time datetime="${a.aggiornato.toISOString()}">${data(l,a.aggiornato,"lunga")}</time></p>` : ""}
    </div>
    <div class="eroe-azioni-articolo">${hype(l, a.viralita)}${tastoLike(a)}${a.bozza ? "" : `<button type="button" hidden class="bottone-salva" data-salva-articolo="${esc(a.id)}" data-salva="${esc(u.save)}" data-salvato="${esc(u.saved)}" aria-pressed="false">${esc(u.save)}</button>`}${a.bozza ? "" : `<a class="tasto-vai-condividi" href="#condividi">${icona("condividi")}<span>${esc(t.condividi)}</span></a>`}</div>
  </header>
  ${immagine}
  <div class="testo">${corpoLocalizzato}</div>
  ${notaTraduzione}
  ${boxRimando}
  ${linkSpeciale}
  ${l === PRINCIPALE && selezionaRecensioni([a]).length ? `<nav class="speciale-gta6-rimando" aria-label="Recensioni"><a href="${P.recensioni()}">Tutte le recensioni di Soffia Cartuccia →</a></nav>` : ""}
  ${a.tag.length ? `<p class="tag">${a.tag.map((x) => `<span>#${esc(x)}</span>`).join("")}</p>` : ""}
  ${a.bozza ? "" : `<div class="like-fine"><p>${esc(t.tiPiaciuta)}</p>${tastoLike(a)}</div>`}
  ${condivisione(a)}
  ${a.bozza ? "" : boxNewsletter(l)}
  ${fonti}
  <p class="metodo-fonti"><a class="articolo-verifica" href="${urlPaginaFissa(l, "come-lavoriamo")}">${esc(u.verificationLink)} ↗</a></p>
  ${altreLingue.length ? `<nav class="altre-lingue" aria-label="${esc(t.altreLingue)}"><p>${icona("globo")}${esc(t.altreLingue)}</p><ul>${altreLingue.map((v) => `<li><a href="${v.url}" hreflang="${LINGUE[v.lingua].hreflang}" lang="${LINGUE[v.lingua].hreflang}">${esc(LINGUE[v.lingua].nome)}</a></li>`).join("")}</ul></nav>` : ""}
</article>
${a.html.includes('class="video-yt"') ? '<script src="/video.js" defer></script>\n' : ""}${a.bozza ? "" : `<script src="/like.js" defer></script>\n<script src="/condividi.js" defer></script>`}
${correlati.length ? `<section class="correlati" aria-labelledby="t-corr"><h2 id="t-corr" class="titolo-sezione">${esc(t.altroDa(nomeCat(l, a.categoria)))}</h2><div class="griglia">${correlati.map((x) => scheda(x)).join("")}</div></section>` : ""}
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, "\\u003c")}</script>`;
  return pagina({ l, titolo: a.titolo, titoloSeo: a.titoloSeo, descrizione: a.sommario || t.motto, percorso: a.url, corpo, tipo: "article", articolo: a, alternative });
}

// Guide leggibili senza JavaScript, con collegamenti interni già esistenti.
function guidaRubrica(l, tipo) {
  const [titolo, testo, nota] = GUIDE_RUBRICHE[l][tipo];
  const id = `guida-${tipo}`;
  const links = tipo === "quiz" ? [[P.indie(l), U[l].indieTitle], [P.uscite(l), R[l].uscite.nome]] : [[P.archivio(l), T[l].archivio], [P.quiz(l), QUIZ[l].nome]];
  return `<section class="blocco-novita guida-rubrica" aria-labelledby="${id}"><h2 id="${id}" class="titolo-sezione">${esc(titolo)}</h2><div class="testo"><p>${esc(testo)}</p><p>${esc(nota)}</p></div><div class="mondi-griglia">${links.map(([href,label]) => `<a class="mondo-link" href="${href}"><strong>${esc(label)}</strong></a>`).join("")}</div></section>`;
}
// Tre esempi reali e consultabili anche senza JavaScript. Non sostituiscono
// né anticipano la domanda quotidiana, che continua a essere scelta dal client.
function archivioQuizStatico(l) {
  const q = QUIZ[l];
  const t = QUIZ_ARCHIVIO_LABEL[l];
  const campioni = q.items.slice(-3);
  if (!campioni.length) return "";
  return `<section class="quiz-archivio" aria-labelledby="quiz-archivio-titolo">
    <h2 id="quiz-archivio-titolo">${esc(t.title)}</h2>
    <p>${esc(t.intro)}</p>
    <ul class="quiz-archivio-lista">${campioni.map(([domanda, risposte, spiegazione]) =>
      `<li><details><summary>${esc(domanda)}</summary><div class="quiz-archivio-risposta"><p><strong>${esc(t.answer)}: ${esc(risposte[0])}</strong></p><p>${esc(spiegazione)}</p></div></details></li>`
    ).join("")}</ul>
  </section>`;
}

function paginaQuiz(l) {
  const q = QUIZ[l];
  const dati = JSON.stringify(q).replace(/</g, "\\u003c");
  const corpo = `<section class="quiz-pagina" aria-labelledby="quiz-titolo">
    <a class="intro-link" href="${P.home(l)}">← ${esc(T[l].home)}</a>
    <div class="quiz-shell" data-quiz>
      <span class="eyebrow">DAILY QUEST / 01</span>
      <h1 id="quiz-titolo">${esc(q.nome)}</h1>
      <p class="quiz-intro">${esc(q.intro)}</p>
      <p class="quiz-data">${esc(q.data)} · <time data-giorno></time></p>
      <h2 class="quiz-domanda" data-domanda>${esc(q.prepara)}</h2>
      <div data-opzioni></div>
      <button type="button" hidden class="tasto-start quiz-verifica" data-verifica>${esc(q.verifica)}</button>
      <div class="quiz-esito" data-esito tabindex="-1" aria-live="polite" hidden></div>
      <button type="button" class="intro-link" data-condividi hidden>${esc(q.condividi)}</button>
      <noscript><p>${esc(q.errore)}</p></noscript>
    </div>
    <p class="quiz-torna"><a class="intro-link" href="${P.archivio(l)}">${esc(q.altro)} ↗</a></p>
  </section>
  ${guidaRubrica(l, "quiz")}
  ${archivioQuizStatico(l)}
  <script id="quiz-dati" type="application/json">${dati}</script>
  <script src="/quiz.js" defer></script>`;
  return pagina({ l, titolo:q.nome, titoloSeo: TITOLI_QUIZ_SEO[l] || "", descrizione:META_RUBRICHE[l].quiz, percorso:P.quiz(l),corpo,alternative:tuttePerLingua(P.quiz) });
}

// ---------- rubriche: calendario uscite, sondaggio, newsletter ----------
const OGGI = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
const dataUTC = (iso) => new Date(`${iso}T00:00:00Z`);
const fmtData = (l, opzioni) => new Intl.DateTimeFormat(LINGUE[l].intl, { timeZone: "UTC", ...opzioni });
const maiuscola = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
const prossimeUscite = () =>
  USCITE.filter((u) => !u.data || u.data >= OGGI).sort((a, b) => (a.data || `${a.anno}-99`).localeCompare(b.data || `${b.anno}-99`));
const linkArticolo = (lista, id) => (id ? lista.find((a) => a.id === id && !a.bozza)?.url : undefined);

function voceUscita(l, u, lista, completa) {
  const t = R[l].uscite;
  const quando = u.data
    ? `<time class="uscita-data" datetime="${u.data}"><span class="uscita-giorno">${fmtData(l, { day: "numeric" }).format(dataUTC(u.data))}</span><span class="uscita-mese">${esc(fmtData(l, { month: "short" }).format(dataUTC(u.data)))}</span></time>`
    : `<span class="uscita-data uscita-tbd"><span class="uscita-giorno">${esc(u.anno)}</span><span class="uscita-mese">TBA</span></span>`;
  const url = linkArticolo(lista, u.articolo);
  const link = url
    ? `<a class="uscita-link" href="${url}">${esc(t.notizia)} →</a>`
    : completa ? `<a class="uscita-link" href="${esc(u.fonte)}" rel="noopener" target="_blank">${esc(t.fonte)} ↗</a>` : "";
  return `<li class="uscita${u.evidenza ? " uscita-top" : ""}"${u.data ? ` data-uscita="${u.data}"` : ""}>${quando}<div class="uscita-info"><strong class="uscita-gioco">${esc(u.gioco)}</strong><span class="uscita-piattaforme">${u.piattaforme.map((p) => `<span>${esc(p)}</span>`).join("")}${u.tipo ? `<span class="uscita-tipo">${esc(t.tipi[u.tipo])}</span>` : ""}</span></div><div class="uscita-lato"><span class="uscita-mancano"${u.data ? " data-mancano" : ""}>${u.data ? "" : esc(t.senzaData)}</span>${link}</div></li>`;
}

function contoGrande(l, u, lista) {
  const t = R[l].uscite;
  const url = linkArticolo(lista, u.articolo);
  const nome = url ? `<a href="${url}">${esc(u.gioco)}</a>` : esc(u.gioco);
  const celle = ["day", "hour", "minute", "second"].map((k) => `<span class="conto-cella" data-unita="${k}"><b>–</b><small></small></span>`).join("");
  return `<div class="conto" data-conto="${u.data}" data-uscito="${esc(t.uscito)}"><p class="conto-etichetta">${esc(t.conto)}</p><p class="conto-gioco">${nome}</p><div class="conto-celle" aria-hidden="true">${celle}</div><p class="conto-quando"><time datetime="${u.data}">${esc(maiuscola(fmtData(l, { dateStyle: "full" }).format(dataUTC(u.data))))}</time> · ${esc(u.piattaforme.join(", "))}</p><p class="conto-stato" data-conto-stato></p></div>`;
}

function paginaUscite(l, lista) {
  const t = R[l].uscite;
  const pros = prossimeUscite();
  const top = pros.find((u) => u.evidenza && u.data) || pros.find((u) => u.data);
  const gruppi = [];
  for (const u of pros) {
    const chiave = u.data ? u.data.slice(0, 7) : `anno-${u.anno}`;
    let g = gruppi.find((x) => x.chiave === chiave);
    if (!g) gruppi.push((g = { chiave, titolo: u.data ? maiuscola(fmtData(l, { month: "long", year: "numeric" }).format(dataUTC(u.data))) : t.anno.replace("{y}", u.anno), voci: [] }));
    g.voci.push(u);
  }
  const corpo = `<section class="rubrica-pagina">
  <header class="rubrica-testa"><span class="eyebrow">${esc(config.nome)} / ${esc(t.conto)}</span><h1>${esc(t.nome)}</h1><p>${esc(t.intro)}</p></header>
  ${top ? contoGrande(l, top, lista) : ""}
  ${gruppi.map((g) => `<section class="uscite-mese" data-mese><h2>${esc(g.titolo)}</h2><ol class="uscite-lista">${g.voci.map((u) => voceUscita(l, u, lista, true)).join("")}</ol></section>`).join("\n  ")}
  <p class="rubrica-nota">${esc(t.nota)}</p>
</section>
<script src="/uscite.js" defer></script>`;
  return pagina({ l, titolo: t.nome, descrizione: META_RUBRICHE[l].releases, percorso: P.uscite(l), corpo, alternative: tuttePerLingua(P.uscite) });
}

const sondaggioCorrente = () => SONDAGGI.filter((s) => s.dal <= OGGI).at(-1) || SONDAGGI[0];
function datiSondaggi(l) {
  const p = R[l].poll;
  const dati = {
    lingua: LINGUE[l].intl, voti: p.voti,
    testi: { vota: p.vota, grazie: p.grazie, gia: p.gia, errore: p.errore, caricamento: p.caricamento, scegli: p.scegli },
    lista: SONDAGGI.map((s) => ({ id: s.id, dal: s.dal, domanda: s.testi[l][0], opzioni: s.testi[l][1] })),
  };
  return `<script type="application/json" data-sondaggi-dati>${JSON.stringify(dati).replace(/</g, "\\u003c")}</script>\n<script src="/sondaggio.js" defer></script>`;
}
function formSondaggio(l, s) {
  const [domanda, opzioni] = s.testi[l];
  return `<form class="sondaggio" data-sondaggio data-id="${s.id}"><fieldset><legend class="sondaggio-domanda">${esc(domanda)}</legend><div class="sondaggio-opzioni">${opzioni.map((o, i) => `<label class="sondaggio-opzione"><input type="radio" name="scelta" value="${i}" required><span>${esc(o)}</span></label>`).join("")}</div></fieldset><button class="tasto-start" type="submit">${esc(R[l].poll.vota)}</button><p class="sondaggio-stato" data-stato role="status" aria-live="polite"></p></form>`;
}
// Archivio storico leggibile senza JavaScript: domande e opzioni realmente
// già pubblicate. I conteggi non sono inventati; la funzione client li carica.
function archivioSondaggiStatico(l) {
  const p = R[l].poll;
  const corr = sondaggioCorrente();
  const vecchi = SONDAGGI.filter((s) => s.dal <= OGGI && s.id !== corr.id).reverse();
  return `<section class="sondaggi-passati" data-sondaggi-passati${vecchi.length ? "" : " hidden"} aria-labelledby="t-passati">
    <h2 id="t-passati">${esc(p.passati)}</h2>
    <div class="sondaggi-passati-lista" data-passati-lista>${vecchi.map((s) => {
      const [domanda, risposte] = s.testi[l];
      return `<article class="sondaggio-passato" data-sondaggio-passato="${esc(s.id)}">
        <h3>${esc(domanda)}</h3>
        <ul class="sondaggio-passato-opzioni">${risposte.map((risposta) => `<li>${esc(risposta)}</li>`).join("")}</ul>
        <p class="sondaggio-stato" data-stato-passato hidden></p>
      </article>`;
    }).join("")}</div>
  </section>`;
}
function paginaSondaggio(l) {
  const p = R[l].poll;
  const corpo = `<section class="rubrica-pagina">
  <header class="rubrica-testa"><span class="eyebrow">${esc(config.nome)} / Poll</span><h1>${esc(p.nome)}</h1><p>${esc(p.intro)}</p></header>
  <div class="sondaggio-box">${formSondaggio(l, sondaggioCorrente())}</div>
  ${archivioSondaggiStatico(l)}
</section>
${guidaRubrica(l, "poll")}
${datiSondaggi(l)}`;
  return pagina({ l, titolo: p.nome, descrizione: META_RUBRICHE[l].poll, percorso: P.sondaggio(l), corpo, alternative: tuttePerLingua(P.sondaggio) });
}

function boxNewsletter(l) {
  if (l !== PRINCIPALE) return "";
  const nl = config.newsletter || {};
  const n = NEWSLETTER;
  const esterno = Boolean(nl.azione);
  const attributi = esterno
    ? `action="/api/newsletter" method="post"`
    : `name="newsletter" method="POST" action="${P.newsletterGrazie}" data-netlify="true" netlify-honeypot="sito-web"`;
  const extra = Object.entries(nl.campiExtra || {})
    .map(([k, v]) => (k === "email_address_check"
      ? `<p hidden><label>Lascia vuoto questo campo: <input type="text" name="${esc(k)}" value="" tabindex="-1" autocomplete="off"></label></p>`
      : `<input type="hidden" name="${esc(k)}" value="${esc(v)}">`)).join("");
  return `<section class="newsletter" aria-labelledby="t-newsletter">
  <div class="newsletter-testo"><span class="eyebrow">Newsletter</span><h2 id="t-newsletter">${esc(n.nome)}</h2><p>${esc(n.intro)}</p></div>
  <form class="newsletter-form" ${attributi}${esterno ? ` data-newsletter-esterna data-grazie="${P.newsletterGrazie}" data-errore="${esc(n.errore)}"` : ""}>
    ${esterno ? extra : `<input type="hidden" name="form-name" value="newsletter"><p hidden><label>Lascia vuoto questo campo: <input name="sito-web" tabindex="-1" autocomplete="off"></label></p>`}
    <div class="newsletter-riga"><label class="vh" for="nl-email">${esc(n.segnaposto)}</label><input id="nl-email" type="email" name="${esc(nl.campo || "email")}" required autocomplete="email" placeholder="${esc(n.segnaposto)}"><button class="tasto-start" type="submit">${esc(n.bottone)}</button></div>
    <label class="newsletter-consenso"><input type="checkbox" name="consenso" value="si" required><span>${n.consenso.replace("{privacy}", urlPaginaFissa(l, "privacy"))}</span></label>
  </form>
</section>${esterno ? `\n<script src="/newsletter.js" defer></script>` : ""}`;
}
function paginaGrazie() {
  const n = NEWSLETTER;
  return pagina({
    l: PRINCIPALE, titolo: n.grazieTitolo, percorso: P.newsletterGrazie, robots: "noindex, follow", alternative: {},
    corpo: `<section class="schermata-titolo"><p class="schermata-sopra">Newsletter</p><h1 class="schermata-logo"><span>Soffia</span><span>Cartuccia</span></h1><p class="schermata-sotto"><strong>${esc(n.grazieTitolo)}</strong> ${esc(n.grazieTesto)}</p><p><a class="tasto-start" href="${P.home(PRINCIPALE)}">${esc(n.torna)}</a></p></section>`,
  });
}

function paginaConfermata() {
  const n = NEWSLETTER;
  const l = PRINCIPALE;
  return pagina({
    l, titolo: n.confermataTitolo, percorso: P.newsletterConfermata, robots: "noindex, follow", alternative: {},
    corpo: `<section class="schermata-titolo"><p class="schermata-sopra">Newsletter</p><h1 class="schermata-logo"><span>Soffia</span><span>Cartuccia</span></h1><p class="schermata-sotto"><strong>${esc(n.confermataTitolo)}</strong> ${esc(n.confermataTesto)}</p><p class="confermata-azioni"><a class="tasto-start" href="${P.uscite(l)}">${esc(R[l].uscite.nome)}</a> <a class="tasto-start" href="${P.sondaggio(l)}">${esc(R[l].poll.nome)}</a> <a class="tasto-start" href="${P.home(l)}">${esc(n.torna)}</a></p></section>`,
  });
}
// Raccolta tematica italiana: articoli editoriali già pubblicati, ordinati e senza doppioni.
function paginaSpecialeGta6(lista) {
  const l = PRINCIPALE;
  const { totale, guide, notizie, ultimoAggiornamento } = raccogliSpecialeGta6(lista);
  if (!totale) return null;
  const percorso = P.specialeGta6();
  const guida = (a, i) => `<li class="speciale-gta6-guida">
    <a href="${a.url}"><span class="speciale-gta6-numero" aria-hidden="true">0${i + 1}</span>
    <span><small>${esc(nomeCat(l, a.categoria))} · ${data(l, a.data, "breve")}</small>
    <strong>${esc(a.titolo)}</strong><span class="speciale-gta6-sommario">${esc(a.sommario)}</span></span>
    <span class="speciale-gta6-freccia" aria-hidden="true">→</span></a></li>`;
  const notizia = (a) => `<li><a class="speciale-gta6-notizia" href="${a.url}">
    <time datetime="${a.data.toISOString()}">${data(l, a.data, "breve")}</time>
    <span>${esc(a.titolo)}</span><span aria-hidden="true">→</span></a></li>`;
  const contenuti = [...guide, ...notizie];
  const dati = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: "Speciale GTA 6 – Notizie e guide",
    url: urlAssoluto(percorso),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: contenuti.map((a, i) => ({
        "@type": "ListItem", position: i + 1, name: a.titolo, url: urlAssoluto(a.url)
      }))
    }
  };
  const corpo = `<div class="speciale-gta6">
  <nav class="briciole" aria-label="Percorso"><a href="/">Home</a><span aria-hidden="true">/</span><span>Speciale GTA 6</span></nav>
  <header class="speciale-gta6-testa">
    <span class="eyebrow">SPECIALE / GRAND THEFT AUTO VI</span>
    <h1 id="gta6-speciale-titolo">GTA 6, tutto in un posto.</h1>
    <p>Guide pratiche, aggiornamenti e notizie su Grand Theft Auto VI. Il gioco è arrivato su PS5 e Xbox il 19 novembre 2026: qui trovi le informazioni utili per orientarti, con collegamenti agli articoli e alle loro fonti.</p>
    <div class="speciale-gta6-info"><span>${totale} articoli</span>${ultimoAggiornamento ? `<span>Ultimo aggiornamento: <time datetime="${ultimoAggiornamento.toISOString()}">${data(l, ultimoAggiornamento, "lunga")}</time></span>` : ""}</div>
    <p class="speciale-gta6-metodo">Le notizie distinguono le comunicazioni ufficiali da rumor, segnalazioni e previsioni. Apri ciascun articolo per consultare le fonti e capire che cosa è confermato.</p>
  </header>
  ${guide.length ? `<section class="speciale-gta6-sezione" aria-labelledby="gta6-guide-titolo">
    <div class="bio-sezione-testa"><span class="eyebrow">COMINCIA DA QUI</span><h2 id="gta6-guide-titolo">Le guide essenziali</h2>
    <p>Uscita, disponibilità e dati del lancio: il percorso più rapido per iniziare.</p></div>
    <ol class="speciale-gta6-guide">${guide.map(guida).join("")}</ol>
  </section>` : ""}
  <section class="speciale-gta6-sezione" aria-labelledby="gta6-news-titolo">
    <div class="bio-sezione-testa"><span class="eyebrow">AGGIORNAMENTI</span><h2 id="gta6-news-titolo">Notizie e approfondimenti</h2>
    <p>Le altre pubblicazioni, dalla più recente: ogni collegamento porta a un articolo già pubblicato.</p></div>
    <ol class="speciale-gta6-notizie">${notizie.map(notizia).join("")}</ol>
  </section>
  <p class="speciale-gta6-fine"><a class="intro-link" href="${P.archivio(l)}">Esplora tutte le notizie gaming →</a></p>
  <script type="application/ld+json">${JSON.stringify(dati).replace(/</g, "\\u003c")}</script>
</div>`;
  return pagina({
    l, titolo: "Speciale GTA 6: notizie, guide e aggiornamenti",
    titoloSeo: "GTA 6: notizie, guide e aggiornamenti",
    descrizione: "Tutte le notizie e le guide di Soffia Cartuccia su GTA 6: lancio, vendite, curiosità e aggiornamenti, con fonti e distinzione tra conferme e rumor.",
    percorso, corpo, alternative: {},
  });
}

// Link in bio: ingresso rapido da Instagram verso regalo 2.500 follower, GTA 6 e ultime notizie.
// UTM marcano i link condivisi: senza analytics attivi NON implicano misurazione delle visite.
const PERCORSO_INSTAGRAM = "/instagram/";
function paginaInstagram(lista) {
  const l = PRINCIPALE;
  const utm = (u, campagna = "link-in-bio") =>
    `${u}?utm_source=instagram&amp;utm_medium=social&amp;utm_campaign=${encodeURIComponent(campagna)}`;
  const pubblici = lista.filter((a) => !a.bozza);
  const gta6 = pubblici.filter((a) => a.tag.some((tag) => String(tag).toLowerCase() === "gta-6")).slice(0, 3);
  // Gli approfondimenti GTA 6 evidenziati non si ripetono nell'elenco delle ultime.
  const inPrimoPiano = new Set(gta6.map((a) => a.id));
  const notizie = pubblici.filter((a) => !inPrimoPiano.has(a.id)).slice(0, 12);
  const [prima, ...altre] = notizie;
  const copertina = (a, grande) =>
    `<span class="bio-copertina${grande ? " bio-copertina-grande" : ""}" data-colore="${colore(a.categoria)}" data-arte="${varianteArte(a)}"><span class="copertina-nome" aria-hidden="true">${esc(nomeCat(l, a.categoria))}</span>${a.immagine ? img({src: a.immagine, riserva: a.immagineRiserva, alt:"", lazy: !grande, priorita: grande}) : ""}</span>`;
  const voce = (a) =>
    `<li><a class="bio-voce" href="${utm(a.url)}" data-colore="${colore(a.categoria)}">${copertina(a, false)}<span class="bio-voce-testo"><span class="meta">${etichettaCatSemplice(l, a.categoria)}<time datetime="${a.data.toISOString()}">${data(l, a.data, "breve")}</time></span><span class="bio-voce-titolo">${esc(a.titolo)}</span></span></a></li>`;
  const scorciatoie = [
    ...(gta6.length ? [[P.specialeGta6(), "🎮 Speciale GTA 6"]] : []),
    [P.quiz(l), `✦ ${QUIZ[l].nome}`],
    [P.sondaggio(l), R[l].poll.nome],
    [P.uscite(l), R[l].uscite.nome],
    ["#newsletter", "Newsletter"],
  ].map(([u, t]) => `<a class="bio-scorciatoia" href="${u.startsWith("#") ? u : utm(u)}">${esc(t)}</a>`).join("");
  const sfondiDisponibili = PAGINE_FISSE.some((p) => p.lingua === l && p.id === "sfondi");
  const premio = sfondiDisponibili ? `
    <section class="bio-premio" aria-labelledby="bio-premio-titolo">
      <div class="bio-premio-contenuto">
        <p class="bio-premio-eyebrow">🎮 MISSIONE 5K · LIVELLO 2.500 SBLOCCATO</p>
        <h2 id="bio-premio-titolo">Il regalo promesso è qui.</h2>
        <p>Tre wallpaper pixel art per il telefono. Gratis, senza registrazione: scegli il tuo preferito.</p>
        <a class="bio-premio-azione" href="${utm(P.pagina(l,"sfondi"),"missione-5k-2500")}">🎁 Scarica i 3 sfondi gratuiti <span aria-hidden="true">→</span></a>
      </div>
      <img src="/sfondi/soffiacartuccia-sfondo-01-cartuccia.png"
           width="1080" height="1920" alt="Wallpaper pixel art La cartuccia, uno dei tre regali della Missione 5K" loading="eager">
    </section>` : "";
  const sezioneGta = gta6.length ? `
    <section class="bio-tema" aria-labelledby="bio-gta6-titolo">
      <div class="bio-sezione-testa"><span class="eyebrow">SPECIALE GTA 6</span><h2 id="bio-gta6-titolo">Le notizie da non perdere</h2>
      <p>Uscita, guide e aggiornamenti verificati: scegli cosa approfondire.</p></div>
      <ol class="bio-lista">${gta6.map(voce).join("")}</ol>
    </section>` : "";
  const corpo = `
<section class="bio" aria-labelledby="t-bio">
  <header class="bio-testa">
    <span class="eyebrow">Benvenuto da Instagram</span>
    <h1 id="t-bio">Scegli il tuo prossimo livello.</h1>
    <p>Il premio della community, gli approfondimenti di GTA 6 e le ultime notizie gaming: tutto qui.</p>
  </header>
  ${premio}
  ${sezioneGta}
  <section class="bio-ultime" aria-labelledby="bio-ultime-titolo">
    <div class="bio-sezione-testa"><span class="eyebrow">ULTIME NOTIZIE</span><h2 id="bio-ultime-titolo">Leggi gli aggiornamenti</h2></div>
    ${prima ? `<a class="bio-apertura" href="${utm(prima.url)}" data-colore="${colore(prima.categoria)}">${copertina(prima, true)}<span class="bio-apertura-testo"><span class="meta">${etichettaCatSemplice(l, prima.categoria)}<time datetime="${prima.data.toISOString()}">${data(l, prima.data, "breve")}</time></span><span class="bio-apertura-titolo">${esc(prima.titolo)}</span><span class="tasto-start">${esc(T[l].leggi || "Leggi l'articolo")}</span></span></a>` : ""}
    <ol class="bio-lista">${altre.map(voce).join("")}</ol>
  </section>
  <nav class="bio-scorciatoie" aria-label="Altro da Soffia Cartuccia">${scorciatoie}</nav>
  <div id="newsletter">${boxNewsletter(l)}</div>
  <p class="bio-tutte"><a class="intro-link" href="${utm(P.archivio(l))}">Tutte le notizie ↗</a></p>
</section>`;
  return pagina({ l, titolo: "Da Instagram: notizie GTA 6 e sfondi gratuiti", descrizione: "Il regalo Missione 5K da 2.500 follower, GTA 6, le ultime notizie e le rubriche di Soffia Cartuccia.", percorso: PERCORSO_INSTAGRAM, corpo, robots: "noindex, follow", alternative: {} });
}

function introduzioneIndie(l) {
  const t = TESTI_PERCORSI[l];
  return `<section class="intro-indie" aria-labelledby="intro-indie-titolo">
    <h2 id="intro-indie-titolo">${esc(t.indieTitle)}</h2>
    <p>${esc(t.indieText)}</p>
    <nav aria-label="${esc(t.indieTitle)}">
      <a href="${P.archivio(l)}">${esc(U[l].viewArchive)} →</a>
      <a href="${urlPaginaFissa(l, "come-lavoriamo")}">${esc(U[l].verificationLink)} →</a>
      ${["it", "en"].includes(l) ? `<a href="${urlPaginaFissa(l, "sviluppatori")}">${l === "it" ? "Sei uno sviluppatore? Presentaci il tuo gioco" : "Are you a developer? Pitch your game"} →</a>` : ""}
    </nav>
  </section>`;
}

// Hub editoriale italiano: solo recensioni pubblicate, nessun voto dedotto o articolo duplicato.
function paginaRecensioni(lista) {
  const l = PRINCIPALE;
  const percorso = P.recensioni();
  const recensioni = selezionaRecensioni(lista);
  const descrizione = "Le recensioni di videogiochi di Soffia Cartuccia: esperienze di gioco, opinioni della redazione e approfondimenti su titoli indie e non solo.";
  const dati = {
    "@context": "https://schema.org", "@type": "CollectionPage",
    name: "Recensioni – Soffia Cartuccia", url: urlAssoluto(percorso),
    mainEntity: { "@type": "ItemList", itemListElement: recensioni.map((a, i) => ({
      "@type": "ListItem", position: i + 1, name: a.titolo, url: urlAssoluto(a.url)
    })) }
  };
  const corpo = `<header class="intestazione-elenco">
    <nav class="briciole" aria-label="Percorso"><a href="/">Home</a><span aria-hidden="true">/</span><span>Recensioni</span></nav>
    <span class="eyebrow">SOFFIA CARTUCCIA / DALLA REDAZIONE</span>
    <h1>Recensioni</h1><p>${esc(descrizione)}</p>
  </header>
  <section aria-labelledby="t-recensioni">
    <div class="blocco-heading"><div><span class="eyebrow">LE NOSTRE PROVE</span><h2 id="t-recensioni" class="titolo-sezione">Ultime recensioni</h2><p>${recensioni.length} ${recensioni.length === 1 ? "recensione pubblicata" : "recensioni pubblicate"}</p></div></div>
    <div class="redazione-griglia">${recensioni.map(a => `<article class="redazione-card" data-colore="${colore(a.categoria)}">
      <a class="redazione-copertina copertina" data-arte="${varianteArte(a)}" href="${esc(a.url)}" tabindex="-1" aria-hidden="true"><span class="copertina-nome">${esc(nomeCat(l,a.categoria))}</span>${a.immagine ? img({src:a.immagine,riserva:a.immagineRiserva,alt:""}) : ""}</a>
      <div class="redazione-corpo"><p class="redazione-formato">Recensione</p><p class="meta">${esc(nomeCat(l,a.categoria))} · <time datetime="${a.data.toISOString()}">${data(l,a.data,"breve")}</time></p><h3><a href="${esc(a.url)}">${esc(a.titolo)}</a></h3><p>${esc(a.sommario)}</p></div>
    </article>`).join("")}</div>
  </section>
  <p class="classifica-nota">Le recensioni sono distinte dalle notizie e dalle prime impressioni. Leggi ogni articolo per conoscere il contesto della prova e le informazioni sulle fonti o sulle copie fornite.</p>
  <script type="application/ld+json">${JSON.stringify(dati).replace(/</g, "\\u003c")}</script>`;
  return pagina({ l, titolo: "Recensioni", descrizione, percorso, corpo, alternative: { [l]: percorso } });
}

function paginaElenco({ l, titolo, descrizione, percorso, lista, categoria, alternative, introduzione = "" }) {
  const corpo = `
<header class="intestazione-elenco"${categoria ? ` data-colore="${colore(categoria)}"` : ""}>
  <h1>${esc(titolo)}</h1>
  ${descrizione ? `<p>${esc(descrizione)}</p>` : ""}
</header>
${introduzione}
${lista.length
    ? `<div class="griglia">${lista.map((a) => scheda(a)).join("")}</div>`
    : `<p class="vuoto-elenco">${esc(T[l].vuotoSezione)}</p>`}`;
  return pagina({ l, titolo, descrizione, percorso, corpo, alternative });
}

// Profilo autore: solo dati verificabili e articoli effettivamente pubblicati.
// La biografia esiste solo per l'autore predefinito; gli altri profili hanno testi neutri (TESTI_AUTORI).
function paginaAutore(l, lista, id = AUTORE_PREDEFINITO) {
  const u = U[l];
  const predefinito = id === AUTORE_PREDEFINITO;
  const nome = nomeAutore(id);
  const percorso = P.autore(l, id);
  const opere = lista.filter((a) => !a.bozza && a.autore === id);
  const lingue = CODICI.filter((x) => autoriConProfilo(perLingua[x]).includes(id));
  const datiStrutturati = {
    "@context": "https://schema.org", "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: nome,
      url: urlAssoluto(percorso),
      worksFor: { "@type": "Organization", name: config.nome, url: config.url },
    },
  };
  const corpo = `<section class="profilo-autore">
    <header class="intestazione-elenco profilo-autore-testa">
      <span class="eyebrow">${esc(u.authorTitle)} / ${esc(config.nome)}</span>
      <h1>${esc(nome)}</h1>
      <p>${esc(predefinito ? u.authorIntro : TESTI_AUTORI[l].intro(nome))}</p>${predefinito ? `
      <div class="profilo-autore-biografia">
        <p>${esc(u.authorBio1)}</p>
        <p>${esc(u.authorBio2)}</p>
      </div>` : ""}
      <a class="intro-link" href="${urlPaginaFissa(l, "chi-siamo")}">${esc(config.nome)} ↗</a>
    </header>
    <section aria-labelledby="t-autore-articoli">
      <h2 id="t-autore-articoli" class="titolo-sezione">${esc(u.authorAll)}</h2>
      <div class="griglia">${opere.map(scheda).join("")}</div>
    </section>
    <script type="application/ld+json">${JSON.stringify(datiStrutturati).replace(/</g, "\\u003c")}</script>
  </section>`;
  return pagina({ l, titolo: `${nome} — ${u.authorTitle}`, titoloSeo: predefinito ? TITOLI_AUTORE_SEO[l] || "" : "", descrizione: predefinito ? META_RUBRICHE[l].author : TESTI_AUTORI[l].meta(nome), percorso, corpo, alternative: Object.fromEntries(lingue.map((x) => [x, P.autore(x, id)])) });
}

// Segnaposto utilizzabili nelle pagine fisse
function sostituisci(testo, l, stessaLingua) {
  const conteggio = (k) => stessaLingua.filter((a) => a.categoria === k && !a.bozza).length;
  const tessere = `<div class="tessere-cat">${Object.keys(config.categorie).map((k) => `<a class="tessera" data-colore="${colore(k)}" href="${P.categoria(l, k)}"><span class="tessera-nome">${pallino(k)}${esc(nomeCat(l, k))}</span><span class="tessera-testo">${esc(T[l].categorie[k]?.descrizione || config.categorie[k].descrizione)}</span><span class="tessera-conto">${esc(T[l].nArticoli(conteggio(k)))}</span></a>`).join("")}</div>`;
  return testo
    .replaceAll("{{NOME_SITO}}", config.nome)
    .replaceAll("{{TITOLARE}}", config.titolare || "[titolare da completare in sito.config.mjs]")
    .replaceAll("{{EMAIL}}", config.emailContatto || "[email da completare in sito.config.mjs]")
    .replaceAll("{{AGGIORNATA}}", data(l, new Date(config.privacyAggiornata || Date.now()), "lunga"))
    .replaceAll("{{NL_FORNITORE}}", config.newsletter?.fornitore || "Netlify, Inc. (servizio Netlify Forms)")
    .replaceAll("{{NUMERO_ARTICOLI}}", String(stessaLingua.filter((a) => !a.bozza).length))
    .replaceAll("{{CATEGORIE}}", `\n\n${tessere}\n\n`)
    .replace(/\{\{LINK:([a-z-]+)\}\}/g, (_, id) => urlPaginaFissa(l, id));
}

function paginaFissa(p, stessaLingua) {
  const versioni = PAGINE_FISSE.filter((x) => x.id === p.id);
  const alternative = Object.fromEntries(versioni.map((v) => [v.lingua, v.url]));
  const corpo = `
<article class="articolo pagina-fissa">
  <header class="eroe-articolo eroe-pagina">
    ${p.sopratitolo ? `<p class="sopratitolo">${esc(sostituisci(p.sopratitolo, p.lingua, stessaLingua))}</p>` : ""}
    <h1>${esc(p.titolo)}</h1>
    ${p.occhiello ? `<p class="occhiello">${esc(sostituisci(p.occhiello, p.lingua, stessaLingua))}</p>` : ""}
  </header>
  <div class="testo">${sanificaHtml(marked.parse(sostituisci(p.corpo, p.lingua, stessaLingua)))}</div>
</article>`;
  return pagina({ l: p.lingua, titolo: p.titolo, descrizione: p.descrizione, percorso: p.url, corpo, alternative });
}

function rss(l, articoli) {
  const voci = articoli.filter((a) => !a.bozza).slice(0, 30).map((a) => `
  <item>
    <title>${esc(a.titolo)}</title>
    <link>${urlAssoluto(a.url)}</link>
    <guid>${urlAssoluto(a.url)}</guid>
    <pubDate>${a.data.toUTCString()}</pubDate>
    <category>${esc(nomeCat(l, a.categoria))}</category>
    <description>${esc(a.sommario)}</description>${a.immagine ? `\n    <media:content url="${esc(urlImmagine(a.immagine))}" medium="image"/>` : ""}
  </item>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel>
  <title>${esc(config.nome)}</title>
  <link>${urlAssoluto(P.home(l))}</link>
  <description>${esc(T[l].motto)}</description>
  <language>${LINGUE[l].intl.toLowerCase()}</language>${voci}
</channel></rss>`;
}

// Sitemap con le versioni nelle altre lingue (hreflang) per ogni pagina
function sitemap(gruppi) {
  const righe = gruppi.flatMap(({ versioni, lastmod, immagine }) =>
    versioni.map((v) => `<url><loc>${urlAssoluto(v.url)}</loc>${v.data || v.aggiornato
      ? `<lastmod>${(v.aggiornato || v.data).toISOString().slice(0, 10)}</lastmod>`
      : lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}${
      versioni.length > 1 ? versioni.map((x) => `<xhtml:link rel="alternate" hreflang="${LINGUE[x.lingua].hreflang}" href="${urlAssoluto(x.url)}"/>`).join("") : ""}${
      immagine ? `<image:image><image:loc>${esc(urlImmagine(immagine))}</image:loc></image:image>` : ""}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${righe.join("")}</urlset>`;
}

// ---------- font ospitati sul sito (nessuna connessione a Google Fonts) ----------
// I file arrivano dai pacchetti npm di Fontsource e vengono copiati in /font durante la build.
function preparaFont() {
  const regole = [];
  const precarica = [];
  const copia = (pacchetto, filtro) => {
    const cartella = path.join(ROOT, "node_modules", ...pacchetto.split("/"), "files");
    if (!fs.existsSync(cartella)) return [];
    const scelti = fs.readdirSync(cartella).filter((f) => f.endsWith(".woff2") && filtro(f));
    fs.mkdirSync(path.join(DIST, "font"), { recursive: true });
    for (const f of scelti) fs.copyFileSync(path.join(cartella, f), path.join(DIST, "font", f));
    return scelti;
  };
  const anybody = copia("@fontsource-variable/anybody", (f) => /-latin-(full|standard|wdth|wght)-(normal|italic)\.woff2$/.test(f));
  for (const stile of ["normal", "italic"]) {
    const f = ["full", "standard", "wdth", "wght"].map((a) => `anybody-latin-${a}-${stile}.woff2`).find((n) => anybody.includes(n));
    if (f) {
      regole.push(`@font-face{font-family:"Anybody";font-style:${stile};font-display:swap;font-weight:100 900;font-stretch:50% 150%;src:url(/font/${f}) format("woff2-variations"),url(/font/${f}) format("woff2");}`);
      if (stile === "italic") precarica.push(f);
    }
  }
  const atkinson = copia("@fontsource/atkinson-hyperlegible", (f) => /-latin-(400|700)-(normal|italic)\.woff2$/.test(f));
  for (const f of atkinson) {
    const [, peso, stile] = f.match(/-latin-(\d+)-(normal|italic)\.woff2$/);
    regole.push(`@font-face{font-family:"Atkinson Hyperlegible";font-style:${stile};font-display:swap;font-weight:${peso};src:url(/font/${f}) format("woff2");}`);
    if (peso === "400" && stile === "normal") precarica.push(f);
  }
  if (!regole.length) console.warn("Font non trovati (esegui npm install): il sito userà i caratteri di sistema.");
  return { css: regole.join("\n") + "\n", precarica };
}

// ---------- build ----------
const originali = leggiOriginali();
{
  const contatori = {};
  for (const a of [...originali].sort((x, y) => y.data - x.data || String(x.id).localeCompare(String(y.id)))) {
    contatori[a.categoria] = (contatori[a.categoria] || 0) + 1;
    ARTE_VARIANTI.set(a.id, ((contatori[a.categoria] - 1) % 3) + 1);
  }
}
const traduzioni = leggiTraduzioni(originali);
const visibile = (a) => CON_BOZZE || !a.bozza;
const tutti = [...originali, ...traduzioni].filter(visibile);
const perLingua = tuttePerLingua((l) => ordina(tutti.filter((a) => a.lingua === l)));
const versioniDi = (id) => CODICI.map((l) => perLingua[l].find((a) => a.id === id)).filter(Boolean);
// Il link è localizzabile solo se entrambe le pagine sono già pubblicate.
// La nota trasparente che rinvia all’originale italiano resta invariata.
const idDaUrlItaliano = new Map(perLingua[PRINCIPALE].filter((a) => !a.bozza).map((a) => [a.url, a.id]));
const linkTradottiPerLingua = tuttePerLingua((l) => new Map(perLingua[l].filter((a) => !a.bozza).map((a) => [a.id, a.url])));
PAGINE_FISSE = leggiPagine();
MENU_SPECIALE_GTA6 = raccogliSpecialeGta6(perLingua[PRINCIPALE].filter((a) => !a.bozza)).totale > 0;
MENU_RECENSIONI = selezionaRecensioni(perLingua[PRINCIPALE]).length > 0;
ANCORE_HOME = tuttePerLingua((l) => ancoreHome(pianoHome(perLingua[l], { oggi: OGGI }), { newsletter: l === PRINCIPALE }));

fs.rmSync(DIST, { recursive: true, force: true });
copiaCartella(PUBBLICO, DIST);
fs.copyFileSync(path.join(ROOT, "src", "stile.css"), path.join(DIST, "stile.css"));
fs.copyFileSync(path.join(ROOT, "src", "novita.css"), path.join(DIST, "novita.css"));
fs.copyFileSync(path.join(ROOT, "src", "quiz.css"), path.join(DIST, "quiz.css"));
fs.copyFileSync(path.join(ROOT, "src", "rubriche.css"), path.join(DIST, "rubriche.css"));
fs.copyFileSync(path.join(ROOT, "src", "video.js"), path.join(DIST, "video.js"));
fs.copyFileSync(path.join(ROOT, "src", "navigazione.css"), path.join(DIST, "navigazione.css"));
const FONT = preparaFont();
fs.writeFileSync(path.join(DIST, "font.css"), FONT.css);
var FONT_PRECARICA = FONT.precarica.map((f) => `<link rel="preload" href="/font/${f}" as="font" type="font/woff2" crossorigin>\n`).join("");

const gruppiSitemap = [];
const pubblicati = (lista) => lista.filter((a) => !a.bozza);
const redirect404 = [];

for (const l of CODICI) {
  const t = T[l];
  const lista = perLingua[l];
  scriviPagina(P.home(l), home(l, lista));
  scriviPagina(P.quiz(l), paginaQuiz(l));
  scriviPagina(P.uscite(l), paginaUscite(l, lista));
  scriviPagina(P.sondaggio(l), paginaSondaggio(l));
  for (const id of autoriConProfilo(lista)) scriviPagina(P.autore(l, id), paginaAutore(l, lista, id));
  scriviPagina(P.indie(l), paginaElenco({ l, titolo: U[l].indieTitle, descrizione: META_RUBRICHE[l].indie, percorso: P.indie(l), lista: pubblicati(lista).filter(a => a.tag.some(x => String(x).toLowerCase() === "indie")), introduzione: introduzioneIndie(l), alternative: tuttePerLingua(P.indie) }));
  scrivi(`indice-${l}.json`, JSON.stringify(pubblicati(lista).map((a)=>({id:a.id,url:a.url,titolo:a.titolo,sommario:a.sommario,categoria:nomeCat(l,a.categoria),tag:a.tag,data:a.data.toISOString(),dataBreve:data(l,a.data,"breve")}))));
  for (const a of lista) scriviPagina(a.url, paginaArticolo(a, lista, versioniDi(a.id)));
  for (const k of Object.keys(config.categorie)) {
    scriviPagina(P.categoria(l, k), paginaElenco({
      l, titolo: nomeCat(l, k), descrizione: t.categorie[k]?.descrizione || config.categorie[k].descrizione,
      percorso: P.categoria(l, k), categoria: k, lista: lista.filter((a) => a.categoria === k),
      alternative: tuttePerLingua((x) => P.categoria(x, k)),
    }));
  }
  scriviPagina(P.archivio(l), paginaElenco({ l, titolo: t.archivio, descrizione: t.archivioDesc, percorso: P.archivio(l), lista, alternative: tuttePerLingua(P.archivio) }));
  for (const p of pagineDi(l)) scriviPagina(p.url, paginaFissa(p, lista));
  const percorso404 = l === PRINCIPALE ? "/404.html" : `${pre(l)}/404.html`;
  scrivi(percorso404.slice(1), pagina({
    l, titolo: t.nonTrovato, percorso: percorso404, alternative: {}, errore: true,
    corpo: `<section class="schermata-titolo"><p class="schermata-sopra">${esc(t.errore)}</p><h1 class="schermata-logo"><span>Game</span><span>Over</span></h1><p class="schermata-sotto">${esc(t.nonTrovatoTesto)}</p><p><a class="tasto-start" href="${P.home(l)}">${esc(t.tornaHome)}</a></p></section>`,
  }));
  if (l !== PRINCIPALE) redirect404.push(`${pre(l)}/*  ${pre(l)}/404.html  404`);
  scrivi(P.rss(l).slice(1), rss(l, lista));
}

// Identificativo pubblico dell'ultimo artefatto: distingue build e deploy reale.
// Netlify imposta COMMIT_REF; GitHub Actions usa GITHUB_SHA. Nessun segreto incluso.
// Il manifest serve unicamente al collaudo HTTP della versione effettivamente distribuita.
const revisioneDeploy = process.env.COMMIT_REF || process.env.GITHUB_SHA || "local";
const articoliDeploy = pubblicati(perLingua[PRINCIPALE]).slice(0, 3).map((a) => a.url);
scrivi("stato-deploy.json", JSON.stringify({
  revisione: /^[0-9a-f]{40}$/i.test(revisioneDeploy) ? revisioneDeploy.toLowerCase() : "local",
  generatoIl: new Date().toISOString(),
  ultimiArticoli: articoliDeploy,
  specialeGta6: raccogliSpecialeGta6(pubblicati(perLingua[PRINCIPALE])).totale > 0,
}) + "\n");

// Gruppi per la sitemap (solo contenuti pubblici)
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.home(l) })) });
const hubGta6 = raccogliSpecialeGta6(pubblicati(perLingua[PRINCIPALE]));
if (hubGta6.totale) {
  scriviPagina(P.specialeGta6(), paginaSpecialeGta6(perLingua[PRINCIPALE]));
  gruppiSitemap.push({ versioni: [{ lingua: PRINCIPALE, url: P.specialeGta6() }],
    lastmod: hubGta6.ultimoAggiornamento.toISOString().slice(0, 10) });
}
if (MENU_RECENSIONI) {
  const recensioni = selezionaRecensioni(perLingua[PRINCIPALE]);
  scriviPagina(P.recensioni(), paginaRecensioni(recensioni));
  gruppiSitemap.push({ versioni: [{ lingua: PRINCIPALE, url: P.recensioni() }],
    lastmod: new Date(Math.max(...recensioni.map(a => (a.aggiornato || a.data).getTime()))).toISOString().slice(0, 10) });
}
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.quiz(l) })) });
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.uscite(l) })) });
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.sondaggio(l) })) });
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.indie(l) })) });
for (const id of Object.keys(config.autori)) {
  const versioni = CODICI.filter((l) => autoriConProfilo(pubblicati(perLingua[l])).includes(id)).map((l) => ({ lingua: l, url: P.autore(l, id) }));
  if (versioni.length) gruppiSitemap.push({ versioni });
}
scriviPagina(P.newsletterGrazie, paginaGrazie());
scriviPagina(PERCORSO_INSTAGRAM, paginaInstagram(perLingua[PRINCIPALE]));
scriviPagina(P.newsletterConfermata, paginaConfermata());
gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.archivio(l) })) });
for (const k of Object.keys(config.categorie)) gruppiSitemap.push({ versioni: CODICI.map((l) => ({ lingua: l, url: P.categoria(l, k) })) });
for (const id of new Set(PAGINE_FISSE.map((p) => p.id))) gruppiSitemap.push({ versioni: PAGINE_FISSE.filter((p) => p.id === id) });
for (const a of pubblicati(perLingua[PRINCIPALE])) {
  gruppiSitemap.push({ versioni: versioniDi(a.id).filter((v) => !v.bozza), lastmod: (a.aggiornato || a.data).toISOString().slice(0, 10), immagine: a.immagine });
}
scrivi("sitemap.xml", sitemap(gruppiSitemap));
// Una sitemap dedicata alle notizie recenti integra, non sostituisce, quella completa.
scrivi("sitemap-news.xml", generaSitemapNews({
  articoli: tutti.filter(a => !a.bozza),
  oggi: OGGI,
  nomePubblicazione: config.nome,
  baseUrl: config.url,
  lingue: Object.fromEntries(CODICI.map(l => [l, LINGUE[l].hreflang])),
}));
scrivi("_redirects", redirect404.join("\n") + "\n");

// Elenco degli articoli pubblicati per la funzione dei "Mi piace" (accetta voti solo per questi)
fs.mkdirSync(path.join(ROOT, "netlify", "dati"), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, "netlify", "dati", "articoli.mjs"),
  `// File generato da build.mjs: non modificarlo a mano.\nexport default ${JSON.stringify(originali.filter((a) => !a.bozza).map((a) => a.id))};\n`
);
// Articoli pubblicati per l'invio automatico della newsletter della domenica (netlify/functions/newsletter-domenica.mjs)
fs.writeFileSync(
  path.join(ROOT, "netlify", "dati", "newsletter.mjs"),
  `// File generato da build.mjs: non modificarlo a mano.\nexport default ${JSON.stringify(originali.filter((a) => !a.bozza).map((a) => ({ titolo: a.titolo, titolo_seo: a.titoloSeo, sommario: a.sommario, slug: a.slug, giorno: a.data.toISOString().slice(0, 10), viralita: a.viralita, newsletter: a.newsletter, bozza: false })))};\n`
);
scrivi("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${urlAssoluto("/sitemap.xml")}\nSitemap: ${urlAssoluto("/sitemap-news.xml")}\n`);

const ultimoSondaggio = SONDAGGI.at(-1).dal;
if (ultimoSondaggio <= new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)) console.warn(`Avviso: l'ultimo sondaggio parte il ${ultimoSondaggio}: aggiungine di nuovi in rubriche.mjs.`);
if (!config.titolare || !config.emailContatto) console.warn("Avviso: completa titolare ed emailContatto in sito.config.mjs per la pagina privacy.");
const nBozze = perLingua[PRINCIPALE].filter((a) => a.bozza).length;
const riepilogoLingue = CODICI.filter((l) => l !== PRINCIPALE).map((l) => `${l} ${pubblicati(perLingua[l]).length}`).join(", ");
console.log(`Fatto: ${perLingua[PRINCIPALE].length - nBozze} articoli pubblicati${CON_BOZZE ? ` + ${nBozze} bozze in anteprima` : ""}; traduzioni: ${riepilogoLingue} → dist/`);
