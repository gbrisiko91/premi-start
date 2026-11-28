// Navigation Update: menu laterale in quattro gruppi (Esplora, Categorie, Rubriche, Community).
// Modulo puro e testabile: nessun accesso a file, rete o orologio. Gli URL arrivano già calcolati da build.mjs,
// così il menu può contenere soltanto percorsi che il build genera davvero (o ancore di sezioni della homepage).
//
// Rubriche senza pagina dedicata (Recensioni, Premi Start): NON compaiono nel menu, per non inventare collegamenti.
// Le recensioni, le prime impressioni e le interviste già pubblicate entrano nella homepage («Dalla redazione»)
// tramite i tag editoriali esistenti. Proposta per un hub futuro in COLLABORAZIONE.md (Navigation Update).

export const ID_MENU = "menu-sito";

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

// voce: { id, etichetta, href, simbolo?, colore? }. Le voci senza href (rubrica non disponibile in quella lingua) vengono scartate.
export function gruppiNavigazione(gruppi) {
  return gruppi
    .map((g) => ({ ...g, voci: g.voci.filter((v) => v && v.etichetta && hrefInterno(v.href)) }))
    .filter((g) => g.voci.length);
}

// La voce corrente è quella il cui percorso coincide con la pagina (le ancore della homepage non sono mai "correnti").
export const voceCorrente = (href, percorso) => !href.includes("#") && href === percorso;

export function renderNavigazione({ l, percorso, gruppi }) {
  const k = TESTI_NAV[l] || TESTI_NAV.it;
  const blocchi = gruppiNavigazione(gruppi).map((g) => {
    const idTitolo = `menu-gruppo-${g.id}`;
    const voci = g.voci.map((v) => {
      const simbolo = v.colore
        ? `<span class="pallino" data-colore="${esc(v.colore)}" aria-hidden="true"></span>`
        : `<span class="menu-simbolo" aria-hidden="true">${esc(v.simbolo || "•")}</span>`;
      return `<li><a class="menu-voce" href="${esc(v.href)}"${v.colore ? ` data-colore="${esc(v.colore)}"` : ""}${voceCorrente(v.href, percorso) ? ' aria-current="page"' : ""} title="${esc(v.etichetta)}">${simbolo}<span class="menu-etichetta">${esc(v.etichetta)}</span></a></li>`;
    }).join("");
    return `<div class="menu-gruppo"><p class="menu-gruppo-titolo" id="${idTitolo}">${esc(g.titolo)}</p><ul aria-labelledby="${idTitolo}">${voci}</ul></div>`;
  }).join("");
  // Senza JavaScript: su desktop il menu è sempre visibile; su telefono si apre con l'ancora #menu-sito (:target)
  // e si chiude con l'ancora interna. Con JavaScript le ancore lasciano il posto a veri pulsanti (navigazione.js).
  return `<aside class="menu-laterale" id="${ID_MENU}" data-menu aria-label="${esc(k.menu)}" data-apri="${esc(k.apri)}" data-chiudi="${esc(k.chiudi)}" data-comprimi="${esc(k.comprimi)}" data-espandi="${esc(k.espandi)}">
  <div class="menu-testa"><p class="menu-titolo" aria-hidden="true">${esc(k.menu)}</p><a class="menu-chiudi" href="#menu-chiuso" data-menu-chiudi-ancora>${esc(k.chiudi)} <span aria-hidden="true">✕</span></a><button type="button" class="menu-chiudi" data-menu-chiudi hidden>${esc(k.chiudi)} <span aria-hidden="true">✕</span></button></div>
  <nav class="menu-nav" aria-label="${esc(k.nav)}">${blocchi}</nav>
</aside>`;
}

// Pulsante della testata: un'ancora che funziona senza JS e un pulsante attivato da navigazione.js.
export function tastoMenu(l) {
  const k = TESTI_NAV[l] || TESTI_NAV.it;
  const icona = `<span class="menu-hamburger" aria-hidden="true"><i></i><i></i><i></i></span>`;
  return `<a class="menu-tasto" href="#${ID_MENU}" data-menu-ancora>${icona}<span class="vh">${esc(k.apri)}</span></a><button type="button" class="menu-tasto" data-menu-tasto aria-controls="${ID_MENU}" aria-expanded="false" aria-label="${esc(k.apri)}" hidden>${icona}</button>`;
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
