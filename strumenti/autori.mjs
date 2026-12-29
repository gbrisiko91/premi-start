// SC-PDX-TECH-01 · Autori degli articoli.
// L'elenco dei nomi sta in sito.config.mjs (autori). Nel front matter dell'originale italiano:
//   autore: agostino-di-carlo         facoltativo; senza questo campo la firma è config.autore
//   supervisione: gianmarco-buono     facoltativo; distinto dall'autore, non ne cambia la firma
// Le traduzioni ereditano entrambi i campi dall'originale.

export function idPredefinito(config) {
  const id = Object.keys(config.autori || {}).find((k) => config.autori[k].nome === config.autore);
  if (!id) throw new Error(`sito.config.mjs: "${config.autore}" non è presente in "autori"`);
  return id;
}

// Un identificativo sconosciuto è un errore: mai ripiegare in silenzio sulla firma di un'altra persona.
export function risolviFirma(d, config) {
  const errori = [];
  const noti = Object.keys(config.autori);
  const leggi = (campo) => {
    const v = d?.[campo];
    if (v === undefined || v === null) return null;
    if (typeof v === "string" && Object.hasOwn(config.autori, v)) return v;
    errori.push(`${campo} "${v}" non riconosciuto (usa: ${noti.join(", ")})`);
    return null;
  };
  const autore = leggi("autore") || idPredefinito(config);
  const supervisione = leggi("supervisione");
  if (supervisione && supervisione === autore) errori.push("supervisione: deve essere una persona diversa dall'autore");
  return { autore, supervisione, errori };
}

// Una traduzione può omettere i campi, ma non attribuire il testo a una persona diversa.
export function erroreFirmaTraduzione(d, base) {
  for (const campo of ["autore", "supervisione"]) {
    if (d?.[campo] !== undefined && d[campo] !== base[campo]) return `${campo} diverso dall'originale italiano`;
  }
  return "";
}

// Testi generici del profilo: solo nome e testata, nessuna informazione biografica dedotta.
export const TESTI_AUTORI = Object.freeze({
  it: {
    supervisione: "Supervisione editoriale:",
    intro: (n) => `Articoli di ${n} pubblicati su Soffia Cartuccia.`,
    meta: (n) => `Leggi tutti gli articoli firmati da ${n} e pubblicati su Soffia Cartuccia, la testata dedicata ai videogiochi, agli indie e al retrogaming.`,
  },
  en: {
    supervisione: "Editorial supervision:",
    intro: (n) => `Articles by ${n}, published on Soffia Cartuccia.`,
    meta: (n) => `Read every article written by ${n} and published on Soffia Cartuccia, the site dedicated to video games, indie titles and retro gaming.`,
  },
  de: {
    supervisione: "Redaktionelle Betreuung:",
    intro: (n) => `Artikel von ${n} auf Soffia Cartuccia.`,
    meta: (n) => `Lies alle Artikel von ${n} auf Soffia Cartuccia, dem Magazin für Videospiele, Indie-Games und Retrogaming.`,
  },
  es: {
    supervisione: "Supervisión editorial:",
    intro: (n) => `Artículos de ${n} publicados en Soffia Cartuccia.`,
    meta: (n) => `Lee todos los artículos de ${n} publicados en Soffia Cartuccia, el medio dedicado a los videojuegos, los indies y lo retro.`,
  },
  no: {
    supervisione: "Redaksjonelt ansvar:",
    intro: (n) => `Artikler av ${n} publisert på Soffia Cartuccia.`,
    meta: (n) => `Les alle artiklene ${n} har skrevet for Soffia Cartuccia, nettstedet om dataspill, indiespill og retrospill.`,
  },
  sv: {
    supervisione: "Redaktionellt ansvar:",
    intro: (n) => `Artiklar av ${n} på Soffia Cartuccia.`,
    meta: (n) => `Läs alla artiklar som ${n} har skrivit för Soffia Cartuccia, sajten om datorspel, indiespel och retrospel.`,
  },
  fi: {
    supervisione: "Toimituksellinen valvonta:",
    intro: (n) => `Soffia Cartuccia -sivuston artikkelit, kirjoittaja ${n}.`,
    meta: (n) => `Lue kaikki Soffia Cartuccia -sivustolla julkaistut artikkelit, joiden kirjoittaja on ${n}: videopelejä, indiepelejä ja retropelejä.`,
  },
  ja: {
    supervisione: "編集監修：",
    intro: (n) => `Soffia Cartucciaに掲載された${n}の記事。`,
    meta: (n) => `${n}がSoffia Cartucciaで執筆した記事の一覧です。ビデオゲーム、インディーゲーム、レトロゲームに関する公開済みの記事をまとめて読むことができます。`,
  },
  ru: {
    supervisione: "Редакционный контроль:",
    intro: (n) => `Статьи на Soffia Cartuccia. Автор: ${n}.`,
    meta: (n) => `Все опубликованные статьи на Soffia Cartuccia, сайте о видеоиграх, инди-проектах и ретроиграх. Автор материалов: ${n}.`,
  },
});
