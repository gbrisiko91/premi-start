// SC-ANALYTICS-01: consenso e Google Analytics 4.
// Nessuna richiesta a Google e nessun cookie prima di «Accetta». Il tag parte solo sul dominio di produzione:
// anteprime Netlify e copie locali mostrano il riquadro ma non inviano nulla.
(() => {
  "use strict";
  const { ga4: ID, host: HOST, campagne = "", errore } = document.currentScript.dataset;
  const CAMPAGNE = new Set(campagne.split(",").filter(Boolean));
  const PAGINA_ERRORE = errore !== undefined;
  const CHIAVE = "sc-consenso";
  const VERSIONE = 1; // da aumentare solo se cambiano finalità o fornitori: il consenso va richiesto di nuovo
  const MESI = 6; // Linee guida del Garante 10/6/2021: non riproporre la richiesta prima di 6 mesi
  const DURATA_COOKIE = 180 * 24 * 60 * 60;
  const riquadro = document.querySelector("[data-consenso]");
  const apri = document.querySelector("[data-consenso-apri]");
  if (!riquadro || !apri || !ID) return;
  const chiudi = riquadro.querySelector("[data-consenso-chiudi]");
  const stato = riquadro.querySelector("[data-consenso-stato]");
  let memoria = null; // scelta valida per questa pagina se localStorage non è disponibile
  let caricato = false;

  function leggi() {
    let voce = memoria;
    try { voce = JSON.parse(localStorage.getItem(CHIAVE)) || memoria; } catch { /* memoria non disponibile o dato non valido */ }
    if (!voce || voce.v !== VERSIONE || typeof voce.statistiche !== "boolean") return null;
    const data = new Date(voce.data);
    const scadenza = new Date(data);
    scadenza.setMonth(scadenza.getMonth() + MESI);
    return data <= new Date() && new Date() < scadenza ? voce.statistiche : null;
  }
  // Prova della scelta (art. 7.1 GDPR): quando, con quale pulsante e davanti a quale testo. Resta solo in questo
  // browser: nessun registro sul server, che richiederebbe un nuovo identificativo del lettore.
  function scrivi(statistiche, azione) {
    memoria = { v: VERSIONE, statistiche, data: new Date().toISOString(), azione, testo: riquadro.dataset.versione };
    try { localStorage.setItem(CHIAVE, JSON.stringify(memoria)); } catch { /* vale solo per questa pagina */ }
  }

  function cancellaCookie() {
    for (const voce of document.cookie.split(";")) {
      const nome = voce.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(nome)) continue;
      for (const dominio of ["", `; domain=${location.hostname}`, `; domain=.${location.hostname}`])
        document.cookie = `${nome}=; Max-Age=0; path=/${dominio}`;
    }
  }

  // Minimizzazione: passano solo valori presenti in elenchi chiusi. Un controllo sul formato non basterebbe,
  // perché «mario-rossi» è fatto come «link-in-bio». utm_term, utm_id e ogni altro parametro non passano mai.
  const FONTI = new Set(["instagram", "facebook", "threads", "youtube", "tiktok", "x", "telegram", "whatsapp", "reddit", "discord",
    "linkedin", "google", "bing", "newsletter", "brevo", "chatgpt.com", "perplexity", "collaudo"]);
  const SINONIMI = { ig: "instagram", fb: "facebook", twitter: "x" };
  const MEZZI = new Set(["social", "email", "referral", "organic", "video", "qr", "test"]);
  const FORMATI = /(?:^|_)(storia|story|carosello|reel|post|bio|newsletter)$/;
  function campagna() {
    const p = new URLSearchParams(location.search);
    const leggiUtm = (nome) => (p.get(`utm_${nome}`) || "").trim().toLowerCase();
    const puliti = new URLSearchParams();
    const letta = leggiUtm("source");
    const fonte = Object.hasOwn(SINONIMI, letta) ? SINONIMI[letta] : letta;
    if (!FONTI.has(fonte)) return ""; // fonte sconosciuta: l'attribuzione resta affidata al dominio di provenienza
    puliti.set("utm_source", fonte);
    if (MEZZI.has(leggiUtm("medium"))) puliti.set("utm_medium", leggiUtm("medium"));
    if (CAMPAGNE.has(leggiUtm("campaign"))) puliti.set("utm_campaign", leggiUtm("campaign"));
    const formato = FORMATI.exec(leggiUtm("content"));
    if (formato) puliti.set("utm_content", formato[1]); // «kcg_storia» diventa «storia»
    return `?${puliti}`;
  }
  const indirizzo = () => (PAGINA_ERRORE ? `${location.origin}/404/` : location.origin + location.pathname + campagna());
  // Solo il dominio: basta a riconoscere Google, Instagram e gli altri siti. Niente percorso, query, credenziali o porta.
  function provenienza() {
    try {
      const { protocol, hostname } = new URL(document.referrer);
      return /^(https?|android-app):$/.test(protocol) && /^(?=.*[a-z])[a-z0-9_-]+(\.[a-z0-9_-]+)+$/i.test(hostname) ? `${protocol}//${hostname}/` : "";
    } catch { return ""; }
  }

  function attiva() {
    window[`ga-disable-${ID}`] = false;
    if (caricato || location.hostname !== HOST) return;
    caricato = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    // Tutti i parametri passano da «set»: il tag Google di questa proprietà avvia da sé la misurazione e ignora
    // i parametri di un «config» scritto nella pagina (verificato sul tag reale il 30/12/2026).
    window.gtag("set", {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: indirizzo(), page_referrer: provenienza(),
      cookie_expires: DURATA_COOKIE, cookie_update: false,
    });
    window.gtag("js", new Date());
    window.gtag("config", ID); // un solo page_view per caricamento, nessun contenitore GTM
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
    document.head.append(tag);
  }
  function disattiva() {
    window[`ga-disable-${ID}`] = true; // prima il blocco, poi la pulizia: il tag non può riscrivere i cookie
    cancellaCookie();
  }

  function mostra(daPreferenze) {
    const scelta = leggi();
    const etichetta = scelta === null ? chiudi.dataset.prima : chiudi.dataset.poi;
    chiudi.setAttribute("aria-label", etichetta);
    stato.hidden = scelta === null;
    if (scelta !== null) stato.textContent = scelta ? stato.dataset.si : stato.dataset.no;
    riquadro.hidden = false;
    if (daPreferenze) riquadro.focus();
  }
  function nascondi() {
    const fuoco = riquadro.contains(document.activeElement);
    riquadro.hidden = true;
    if (fuoco) apri.focus({ preventScroll: true });
  }
  function applica() {
    const scelta = leggi();
    if (scelta === true) attiva(); else disattiva();
    return scelta;
  }
  function scegli(statistiche, azione) {
    scrivi(statistiche, azione);
    applica();
    nascondi();
  }

  for (const b of riquadro.querySelectorAll("[data-consenso-scelta]"))
    b.addEventListener("click", () => (b.dataset.consensoScelta === "si" ? scegli(true, "accetta") : scegli(false, "rifiuta")));
  // La X mantiene l'impostazione predefinita (nessun cookie statistico) o, se si riapre il riquadro, la scelta già fatta.
  chiudi.addEventListener("click", () => { if (leggi() === null) scegli(false, "chiudi"); else nascondi(); });
  apri.hidden = false;
  apri.addEventListener("click", () => mostra(true));

  // Una revoca vale subito anche nelle altre schede e nelle pagine riprese con «Indietro».
  const allinea = () => { if (applica() === null) mostra(false); else if (!riquadro.contains(document.activeElement)) riquadro.hidden = true; };
  window.addEventListener("storage", (e) => { if (e.key === CHIAVE || e.key === null) { memoria = null; allinea(); } });
  window.addEventListener("pageshow", (e) => { if (e.persisted) allinea(); });
  allinea();
})();
