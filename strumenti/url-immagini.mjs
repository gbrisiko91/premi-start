// Percorso di caricamento delle immagini del sito (SC-VH-01).
// La GUIDA-REDAZIONE §5 chiede `immagine` e `immagine_riserva` come URL https://.
// Quando l'URL punta al dominio del sito, la pagina carica il file dal percorso locale:
// così la copertina si vede anche nelle anteprime Netlify, prima che il file sia in produzione.
// og:image, twitter:image e JSON-LD continuano a usare l'URL assoluto. Gate e registro invariati.
export function srcLocale(url, origineSito) {
  if (typeof url !== "string" || !url) return url;
  const origine = String(origineSito || "").replace(/\/+$/, "");
  if (!/^https:\/\/[^/]+$/i.test(origine)) return url;
  return url.startsWith(origine + "/") ? url.slice(origine.length) : url;
}
