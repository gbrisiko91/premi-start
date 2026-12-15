// Navigation Update: menu laterale in quattro gruppi (Esplora, Categorie, Rubriche, Community).
// Modulo puro e testabile: nessun accesso a file, rete o orologio. Gli URL arrivano già calcolati da build.mjs,
// così il menu può contenere soltanto percorsi che il build genera davvero (o ancore di sezioni della homepage).
//
// Premi Start (riattivata il 15/12) compare nel gruppo Rubriche solo dove esiste la pagina della rubrica (oggi solo in italiano).
// Recensioni ha un hub italiano condizionale.
// Le recensioni, le prime impressioni e le interviste già pubblicate entrano nella homepage («Dalla redazione»)
// tramite i tag editoriali esistenti. Proposta per un hub futuro in COLLABORAZIONE.md (Navigation Update).

import { selezionaCarosello, giornoRoma } from "./carosello-home.mjs";

export const ID_MENU = "menu-sito";
// Ancora del pulsante della testata: senza JavaScript il collegamento «Chiudi» del pannello punta qui,
// così il pannello si chiude e il fuoco torna su chi lo ha aperto.
export const ID_APRI = "menu-apri";

// Icone SVG leggere (tratto, 24×24) per la modalità compressa: un unico sprite per pagina, colorato con var(--c),
// quindi le categorie restano nei loro colori di sito.config.mjs.
export const ICONE_MENU = Object.freeze({
  home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
  ultime: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3",
  archivio: "M3 5h18v4H3zM5 9v10h14V9M10 13h4",
  console: "M7 8h10a4 4 0 0 1 4 4l1 4a2 2 0 0 1-3.5 1.6L16 15H8l-2.5 2.6A2 2 0 0 1 2 16l1-4a4 4 0 0 1 4-4zM8 10v4M6 12h4M15 11h.01M17 13h.01",
  pc: "M3 4h18v12H3zM8 20h8M12 16v4",
  retro: "M6 3h12v11l-2 2v5H8v-5l-2-2zM9 6h6v5H9zM10 18v3M14 18v3",
  industria: "M3 21h18M5 21V8l5 3V8l5 3V4h4v17M8 15h2M13 15h2",
  recensioni: "M5 3h14v18H5zM8 7h8M8 11h8M8 15h4M14 18l2 2 4-4",
  indie: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  gta6: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  digest: "M12 9v4l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16",
  uscite: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h2M14 14h2",
  quiz: "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  sondaggio: "M3 21h18M6 17v-6M11 17V5M16 17V9",
  checkpoint: "M5 21V4M5 4h11l-2 4 2 4H5",
  sfondi: "M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15 8h.01",
  premistart: "M3 6h18v12H3zM10 9v6l5-3z",
  newsletter: "M3 6h18v12H3zM3 7l9 7 9-7",
});

// Etichette nuove, nelle nove lingue del sito. Le voci che esistevano già (Home, Archivio, categorie, quiz,
// sondaggio, uscite, indie, Checkpoint, In 60 secondi) continuano a usare i testi di lingue.mjs, novita.mjs, rubriche.mjs e quiz.mjs.
export const TESTI_NAV = Object.freeze({
  it: { menu: "Menu", apri: "Apri il menu", chiudi: "Chiudi il menu", comprimi: "Comprimi il menu", espandi: "Espandi il menu", nav: "Navigazione principale",
    gruppi: { esplora: "Esplora", categorie: "Categorie", rubriche: "Rubriche", community: "Community" },
    redazione: "Dalla redazione", redazioneLead: "Le scelte della redazione: approfondimenti, scoperte e contenuti originali.",
    formati: { recensione: "Recensione", "prime-impressioni": "Prime impressioni", intervista: "Intervista" },
    community: "Gioca con noi", communityLead: "Quiz, sondaggi, prossime uscite e il tuo Checkpoint.", entra: "Apri" },
  en: { menu: "Menu", apri: "Open menu", chiudi: "Close menu", comprimi: "Collapse menu", espandi: "Expand menu", nav: "Main navigation",
    gruppi: { esplora: "Explore", categorie: "Categories", rubriche: "Features", community: "Community" },
    redazione: "From the editors", redazioneLead: "Our editors' picks: in-depth pieces, discoveries and original content.",
    formati: { recensione: "Review", "prime-impressioni": "First impressions", intervista: "Interview" },
    community: "Play with us", communityLead: "Quizzes, polls, upcoming releases and your Checkpoint.", entra: "Open" },
  de: { menu: "Menü", apri: "Menü öffnen", chiudi: "Menü schließen", comprimi: "Menü einklappen", espandi: "Menü ausklappen", nav: "Hauptnavigation",
    gruppi: { esplora: "Entdecken", categorie: "Kategorien", rubriche: "Rubriken", community: "Community" },
    redazione: "Aus der Redaktion", redazioneLead: "Die Auswahl der Redaktion: Hintergründe, Entdeckungen und eigene Inhalte.",
    formati: { recensione: "Test", "prime-impressioni": "Erster Eindruck", intervista: "Interview" },
    community: "Spiel mit uns", communityLead: "Quiz, Umfragen, kommende Releases und dein Checkpoint.", entra: "Öffnen" },
  es: { menu: "Menú", apri: "Abrir menú", chiudi: "Cerrar menú", comprimi: "Contraer menú", espandi: "Expandir menú", nav: "Navegación principal",
    gruppi: { esplora: "Explorar", categorie: "Categorías", rubriche: "Secciones", community: "Comunidad" },
    redazione: "De la redacción", redazioneLead: "La selección de la redacción: análisis, descubrimientos y contenido original.",
    formati: { recensione: "Análisis", "prime-impressioni": "Primeras impresiones", intervista: "Entrevista" },
    community: "Juega con nosotros", communityLead: "Quiz, encuestas, próximos lanzamientos y tu Checkpoint.", entra: "Abrir" },
  no: { menu: "Meny", apri: "Åpne menyen", chiudi: "Lukk menyen", comprimi: "Slå sammen menyen", espandi: "Utvid menyen", nav: "Hovednavigasjon",
    gruppi: { esplora: "Utforsk", categorie: "Kategorier", rubriche: "Spalter", community: "Fellesskap" },
    redazione: "Fra redaksjonen", redazioneLead: "Redaksjonens utvalg: fordypning, oppdagelser og eget innhold.",
    formati: { recensione: "Anmeldelse", "prime-impressioni": "Førsteinntrykk", intervista: "Intervju" },
    community: "Spill med oss", communityLead: "Quiz, avstemninger, kommende lanseringer og ditt Checkpoint.", entra: "Åpne" },
  sv: { menu: "Meny", apri: "Öppna menyn", chiudi: "Stäng menyn", comprimi: "Fäll ihop menyn", espandi: "Fäll ut menyn", nav: "Huvudnavigering",
    gruppi: { esplora: "Utforska", categorie: "Kategorier", rubriche: "Avdelningar", community: "Community" },
    redazione: "Från redaktionen", redazioneLead: "Redaktionens urval: fördjupningar, upptäckter och eget innehåll.",
    formati: { recensione: "Recension", "prime-impressioni": "Första intryck", intervista: "Intervju" },
    community: "Spela med oss", communityLead: "Quiz, omröstningar, kommande släpp och din Checkpoint.", entra: "Öppna" },
  fi: { menu: "Valikko", apri: "Avaa valikko", chiudi: "Sulje valikko", comprimi: "Pienennä valikko", espandi: "Laajenna valikko", nav: "Päänavigaatio",
    gruppi: { esplora: "Tutustu", categorie: "Kategoriat", rubriche: "Palstat", community: "Yhteisö" },
    redazione: "Toimitukselta", redazioneLead: "Toimituksen valinnat: syventäviä juttuja, löytöjä ja omaa sisältöä.",
    formati: { recensione: "Arvostelu", "prime-impressioni": "Ensivaikutelma", intervista: "Haastattelu" },
    community: "Pelaa kanssamme", communityLead: "Visat, äänestykset, tulevat julkaisut ja oma Checkpoint.", entra: "Avaa" },
  ja: { menu: "メニュー", apri: "メニューを開く", chiudi: "メニューを閉じる", comprimi: "メニューを折りたたむ", espandi: "メニューを展開", nav: "メインナビゲーション",
    gruppi: { esplora: "探す", categorie: "カテゴリー", rubriche: "連載", community: "コミュニティ" },
    redazione: "編集部から", redazioneLead: "編集部のおすすめ：解説、発見、オリジナル記事。",
    formati: { recensione: "レビュー", "prime-impressioni": "ファーストインプレッション", intervista: "インタビュー" },
    community: "一緒に遊ぼう", communityLead: "クイズ、投票、発売予定、マイ・チェックポイント。", entra: "開く" },
  ru: { menu: "Меню", apri: "Открыть меню", chiudi: "Закрыть меню", comprimi: "Свернуть меню", espandi: "Развернуть меню", nav: "Основная навигация",
    gruppi: { esplora: "Главное", categorie: "Категории", rubriche: "Рубрики", community: "Сообщество" },
    redazione: "От редакции", redazioneLead: "Выбор редакции: подробные материалы, открытия и оригинальный контент.",
    formati: { recensione: "Рецензия", "prime-impressioni": "Первые впечатления", intervista: "Интервью" },
    community: "Играйте с нами", communityLead: "Викторины, опросы, ближайшие релизы и ваш Checkpoint.", entra: "Открыть" },
});

// Tag editoriali già in uso per i contenuti originali della redazione, in ordine di presentazione.
export const FORMATI_ORIGINALI = Object.freeze(["recensione", "prime-impressioni", "intervista"]);

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Solo percorsi interni assoluti ("/..."), con eventuale ancora; niente protocolli, "//host" o backslash.
export function hrefInterno(href) {
  return typeof href === "string" && /^\/(?![\/\\])[^\s"'<>\\]*$/.test(href);
}

// voce: { id, etichetta, href, icona?, colore? }. Le voci senza href (rubrica non disponibile in quella lingua) vengono scartate.
export function gruppiNavigazione(gruppi) {
  return gruppi
    .map((g) => ({ ...g, voci: g.voci.filter((v) => v && v.etichetta && hrefInterno(v.href)) }))
    .filter((g) => g.voci.length);
}

// La voce corrente è quella il cui percorso coincide con la pagina (le ancore della homepage non sono mai "correnti").
export const voceCorrente = (href, percorso) => !href.includes("#") && href === percorso;

export function renderNavigazione({ l, percorso, gruppi }) {
  const k = TESTI_NAV[l] || TESTI_NAV.it;
  const usate = new Set();
  const blocchi = gruppiNavigazione(gruppi).map((g) => {
    const idTitolo = `menu-gruppo-${g.id}`;
    const voci = g.voci.map((v) => {
      const icona = ICONE_MENU[v.icona] ? v.icona : "home";
      usate.add(icona);
      return `<li><a class="menu-voce" href="${esc(v.href)}"${v.colore ? ` data-colore="${esc(v.colore)}"` : ""}${voceCorrente(v.href, percorso) ? ' aria-current="page"' : ""}><svg class="menu-icona" aria-hidden="true" focusable="false"><use href="#mi-${icona}"></use></svg><span class="menu-etichetta">${esc(v.etichetta)}</span></a></li>`;
    }).join("");
    return `<div class="menu-gruppo"><p class="menu-gruppo-titolo" id="${idTitolo}">${esc(g.titolo)}</p><ul aria-labelledby="${idTitolo}">${voci}</ul></div>`;
  }).join("");
  // Senza JavaScript: su desktop il menu è sempre visibile; su telefono si apre con l'ancora #menu-sito (:target)
  // e si chiude con l'ancora interna. Con JavaScript le ancore lasciano il posto a veri pulsanti (navigazione.js).
  return `<aside class="menu-laterale" id="${ID_MENU}" data-menu aria-label="${esc(k.menu)}" data-apri="${esc(k.apri)}" data-chiudi="${esc(k.chiudi)}" data-comprimi="${esc(k.comprimi)}" data-espandi="${esc(k.espandi)}">
  <svg class="menu-sprite" aria-hidden="true" focusable="false">${[...usate].map((n) => `<symbol id="mi-${n}" viewBox="0 0 24 24"><path d="${ICONE_MENU[n]}"/></symbol>`).join("")}</svg>
  <div class="menu-testa"><p class="menu-titolo" aria-hidden="true">Cartuccia Hub</p><a class="menu-chiudi" href="#${ID_APRI}" data-menu-chiudi-ancora aria-label="${esc(k.chiudi)}"><span aria-hidden="true">✕</span></a><button type="button" class="menu-chiudi" data-menu-chiudi hidden aria-label="${esc(k.chiudi)}"><span aria-hidden="true">✕</span></button></div>
  <nav class="menu-nav" aria-label="${esc(k.nav)}">${blocchi}</nav>
</aside>`;
}

// Pulsante della testata: un'ancora che funziona senza JS e un pulsante attivato da navigazione.js.
export function tastoMenu(l) {
  const k = TESTI_NAV[l] || TESTI_NAV.it;
  const icona = `<span class="menu-hamburger" aria-hidden="true"><i></i><i></i><i></i></span>`;
  return `<a class="menu-tasto" id="${ID_APRI}" href="#${ID_MENU}" data-menu-ancora>${icona}<span class="vh">${esc(k.apri)}</span></a><button type="button" class="menu-tasto" data-menu-tasto aria-controls="${ID_MENU}" aria-expanded="false" aria-label="${esc(k.apri)}" hidden>${icona}</button>`;
}

// Contenuti originali della homepage: per ogni formato, il più recente pubblicato non già mostrato più in alto.
export function selezionaOriginali(articoli, esclusi = new Set()) {
  const scelti = [];
  for (const formato of FORMATI_ORIGINALI) {
    const a = articoli.find((x) => !x.bozza && !esclusi.has(x.id) && !scelti.some((s) => s.a.id === x.id)
      && (x.tag || []).some((t) => String(t).toLowerCase() === formato));
    if (a) scelti.push({ formato, a });
  }
  return scelti;
}

// Richiamo stabile all'ultima recensione: resta visibile anche quando la prova è nel carosello.
// L'elenco arriva già nell'ordine del sito. Una bozza o una data futura non può diventare un richiamo pubblico.
export function selezionaRecensioneHome(articoli, { oggi }) {
  return selezionaRecensioni(articoli).find((a) => {
    const giorno = giornoRoma(a.data);
    return giorno && giorno <= oggi;
  }) || null;
}

// Piano della homepage, condiviso fra home() e il menu: decide quali sezioni (e quindi quali ancore) esistono.
// articoli: della sola lingua, nell'ordine del sito. Nessun accesso all'orologio: 'oggi' arriva dal build.
export function pianoHome(articoli, { oggi }) {
  const carosello = articoli.length ? selezionaCarosello(articoli, { oggi }) : { voci: [] };
  if (!carosello.voci.length) return { vuota: true, carosello, resto: [], ultime: [], digest: [], mostrati: new Set() };
  const inCarosello = new Set(carosello.voci.map((x) => x.a.id));
  const resto = articoli.filter((a) => !inCarosello.has(a.id));
  const ultime = resto.slice(0, 6);
  const mostrati = new Set([...inCarosello, ...ultime.map((a) => a.id)]);
  // «In 60 secondi»: tre notizie successive alle ultime sei, senza ripetizioni (vive dentro la sezione delle ultime).
  const digest = ultime.length ? resto.filter((a) => !mostrati.has(a.id)).slice(0, 3) : [];
  for (const a of digest) mostrati.add(a.id);
  return { vuota: false, carosello, resto, ultime, digest, mostrati };
}

// Ancore della homepage effettivamente generate per quel piano.
export function ancoreHome(piano, { newsletter = false } = {}) {
  const ancore = new Set();
  if (piano.vuota) return ancore;
  ancore.add("checkpoint");
  if (piano.ultime.length) ancore.add("t-ultime");
  if (piano.ultime.length && piano.digest.length) ancore.add("t-digest");
  if (newsletter) ancore.add("t-newsletter");
  return ancore;
}

// Toglie le voci che puntano a un'ancora della homepage non generata (lingue con pochi o nessun articolo).
export function filtraAncore(gruppi, home, ancore) {
  return gruppi.map((g) => ({ ...g, voci: g.voci.filter((v) => {
    if (!v || !v.href.startsWith(`${home}#`)) return true;
    return ancore.has(v.href.slice(home.length + 1));
  }) }));
}

// Le prime impressioni non sono recensioni: selezione per tag esatto, niente bozze.
export function selezionaRecensioni(lista) {
  return lista.filter(a => !a.bozza && (a.tag || []).some(t => String(t).trim().toLowerCase() === "recensione"));
}
