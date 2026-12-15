// SC-PANT-TECH-03 · Struttura speciale delle interviste originali.
// Si attiva solo con `formato: intervista` nel front matter del file (originale e ogni traduzione).
// Senza quel campo l'HTML resta identico, carattere per carattere.
//
// Lavora sull'HTML già sanificato. Aggiunge soltanto:
// - un id stabile ai sottotitoli `##` (sezione-1, sezione-2, …);
// - le domande `**NN. …**` come titoli <h3 id="qNN">, numerazione conservata;
// - l'indice prima della prima parte con domande, con le etichette brevi del front matter;
// - «Torna all'indice» alla fine di ogni risposta;
// - le citazioni in evidenza del front matter, controllate alla lettera contro la risposta;
// - la classe immagine-documento alle figure, per mostrarle intere;
// - una classe sull'eventuale citazione finale isolata («…», “…”, „…“, ”…”, 「…」).
// Ogni testo inserito passa da esc(). Nessuna parola dell'intervista viene cambiata.

const ETICHETTE = {
  it: { indice: "Indice dell’intervista", torna: "Torna all’indice", risposta: "risposta", q: ["«", "»"] },
  en: { indice: "Interview contents", torna: "Back to contents", risposta: "answer", q: ["“", "”"] },
  de: { indice: "Inhalt des Interviews", torna: "Zurück zum Inhalt", risposta: "Antwort", q: ["„", "“"] },
  es: { indice: "Índice de la entrevista", torna: "Volver al índice", risposta: "respuesta", q: ["«", "»"] },
  no: { indice: "Innhold i intervjuet", torna: "Tilbake til innholdet", risposta: "svar", q: ["«", "»"] },
  sv: { indice: "Intervjuns innehåll", torna: "Tillbaka till innehållet", risposta: "svar", q: ["”", "”"] },
  fi: { indice: "Haastattelun sisällys", torna: "Takaisin sisällykseen", risposta: "vastaus", q: ["”", "”"] },
  ja: { indice: "インタビューの目次", torna: "目次に戻る", risposta: "回答", q: ["「", "」"] },
  ru: { indice: "Содержание интервью", torna: "К содержанию", risposta: "ответ", q: ["«", "»"] },
};

const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Testo leggibile di un frammento HTML, per confrontare le citazioni con le risposte.
const testo = (html) => String(html)
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&quot;/g, "\"").replace(/&#39;|&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();

const RE_H2 = /<h2>([\s\S]*?)<\/h2>/g;
const RE_DOMANDA = /<p><strong>(\d{2})\. ([\s\S]*?)<\/strong><\/p>/g;

/**
 * @param {string} html  HTML sanificato dell'articolo.
 * @param {object} fm    Front matter del file (originale o traduzione).
 * @param {object} opz   { lingua, file } per le etichette e i messaggi di errore.
 * @returns {string}
 */
export function strutturaIntervista(html, fm = {}, { lingua = "it", file = "" } = {}) {
  if (!fm || fm.formato !== "intervista") return html;
  const dove = file ? `${lingua}/${file}` : lingua;
  const errore = (m) => { throw new Error(`Intervista ${dove}: ${m}`); };
  const et = ETICHETTE[lingua] || ETICHETTE.it;
  const cfg = fm.intervista || {};
  const intervistato = String(cfg.intervistato || "").trim();
  const indice = Array.isArray(cfg.indice) ? cfg.indice.map(String) : [];
  const citazioni = Array.isArray(cfg.citazioni) ? cfg.citazioni : [];

  // 1. Segmenti: testo libero, sottotitoli e domande, nell'ordine in cui compaiono.
  const marcatori = [];
  for (const m of html.matchAll(RE_H2)) marcatori.push({ tipo: "h2", i: m.index, fine: m.index + m[0].length, corpo: m[1] });
  for (const m of html.matchAll(RE_DOMANDA)) marcatori.push({ tipo: "q", i: m.index, fine: m.index + m[0].length, n: Number(m[1]), corpo: m[2] });
  marcatori.sort((a, b) => a.i - b.i);

  const domande = marcatori.filter((m) => m.tipo === "q");
  if (!domande.length) errore("nessuna domanda nel formato **NN. …**");
  domande.forEach((d, k) => { if (d.n !== k + 1) errore(`domande non consecutive (attesa ${k + 1}, trovata ${d.n})`); });
  if (indice.length && indice.length !== domande.length) errore(`l'indice ha ${indice.length} voci per ${domande.length} domande`);

  // Sezioni: a quale sottotitolo appartiene ogni domanda.
  let nSez = 0, sezCorrente = null;
  const sezioni = [];
  for (const m of marcatori) {
    if (m.tipo === "h2") { nSez += 1; sezCorrente = { id: `sezione-${nSez}`, titolo: m.corpo, domande: [] }; sezioni.push(sezCorrente); m.id = sezCorrente.id; }
    else if (sezCorrente) sezCorrente.domande.push(m.n);
  }
  const primaParte = sezioni.findIndex((s) => s.domande.length);
  const ultimaParte = sezioni.length - 1 - [...sezioni].reverse().findIndex((s) => s.domande.length);

  // 2. Fine di ogni risposta: il marcatore successivo, oppure la fine dell'HTML.
  domande.forEach((d) => {
    const dopo = marcatori.find((m) => m.i > d.i);
    d.fineRisposta = dopo ? dopo.i : html.length;
    d.testoRisposta = testo(html.slice(d.fine, d.fineRisposta));
  });

  // 3. Citazioni in evidenza: devono comparire alla lettera nella risposta indicata.
  const perRisposta = new Map();
  for (const c of citazioni) {
    const n = Number(c?.risposta);
    const t = String(c?.testo || "").trim();
    const d = domande.find((x) => x.n === n);
    if (!d) errore(`citazione riferita alla risposta ${c?.risposta}, che non esiste`);
    if (!t) errore(`citazione vuota per la risposta ${n}`);
    if (!d.testoRisposta.includes(t)) errore(`la citazione «${t}» non compare alla lettera nella risposta ${String(n).padStart(2, "0")}`);
    if (!intervistato) errore("manca intervista.intervistato per firmare le citazioni");
    perRisposta.set(n, t);
  }

  // 4. Indice.
  const voce = (n) => `<li><a href="#q${String(n).padStart(2, "0")}"><span class="intervista-indice-num">${String(n).padStart(2, "0")}</span> ${esc(indice[n - 1] || testo(domande[n - 1].corpo))}</a></li>`;
  const righeIndice = sezioni.map((s, k) => {
    if (k < primaParte) return "";
    if (s.domande.length) return `<li><a class="intervista-indice-parte" href="#${s.id}">${s.titolo}</a><ol>${s.domande.map(voce).join("")}</ol></li>`;
    return k > ultimaParte ? `<li><a class="intervista-indice-parte" href="#${s.id}">${s.titolo}</a></li>` : "";
  }).join("");
  const htmlIndice = `<nav class="intervista-indice" id="intervista-indice" aria-label="${esc(et.indice)}"><p class="intervista-indice-titolo">${esc(et.indice)}</p><ol>${righeIndice}</ol></nav>`;
  const torna = `<p class="intervista-torna"><a href="#intervista-indice">${esc(et.torna)}</a></p>`;
  const citazione = (n) => perRisposta.has(n)
    ? `<figure class="intervista-citazione"><blockquote><p>${et.q[0]}${esc(perRisposta.get(n))}${et.q[1]}</p></blockquote><figcaption>${esc(intervistato)}, ${esc(et.risposta)} ${String(n).padStart(2, "0")}</figcaption></figure>`
    : "";

  // 5. Ricostruzione, dalla fine all'inizio per non spostare gli indici.
  const inserti = [];
  marcatori.forEach((m) => {
    if (m.tipo === "h2") {
      const k = sezioni.findIndex((s) => s.id === m.id);
      const prima = k === primaParte ? htmlIndice : "";
      inserti.push({ da: m.i, a: m.fine, con: `${prima}<h2 id="${m.id}">${m.corpo}</h2>` });
    } else {
      const nn = String(m.n).padStart(2, "0");
      inserti.push({ da: m.i, a: m.fine, con: `<h3 class="intervista-domanda" id="q${nn}"><span class="intervista-num">${nn}.</span> ${m.corpo}</h3>` });
      inserti.push({ da: m.fineRisposta, a: m.fineRisposta, con: `${torna}${citazione(m.n)}`, dopo: true });
    }
  });
  // A parità di posizione si sostituisce prima il titolo e poi si inserisce «Torna all'indice»,
  // che così resta davanti al sottotitolo o alla domanda successiva.
  inserti.sort((a, b) => b.da - a.da || (a.dopo ? 1 : -1));
  let out = html;
  for (const x of inserti) out = out.slice(0, x.da) + x.con + out.slice(x.a);

  // 6. Immagini nel corpo: proporzioni originali, nessun ritaglio (GUIDA §5, eccezione documentale, condizione 9).
  out = out.replace(/<figure class="immagine-testo">/g, '<figure class="immagine-testo immagine-documento">');

  // 7. Citazione finale isolata, se l'articolo chiude con un paragrafo «…».
  out = out.replace(/<p>((?:«[^<»]*»|“[^<”]*”|„[^<“]*“|”[^<”]*”|「[^<」]*」)[.。]?)<\/p>(\s*)$/, '<p class="intervista-chiusura">$1</p>$2');
  return out;
}

export { ETICHETTE as ETICHETTE_INTERVISTA };
