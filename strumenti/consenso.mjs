import { createHash } from "node:crypto";

// SC-ANALYTICS-01: riquadro del consenso e aggancio di Google Analytics 4 (nove lingue).
// Il tag di Google non compare mai nell'HTML: lo carica public/consenso.js, solo dopo un consenso esplicito.
// «eta»: 14 anni in italiano (art. 2-quinquies Codice privacy); 16 nelle altre lingue, cioè la soglia più alta
// ammessa dall'art. 8 GDPR, perché quei lettori possono trovarsi in Paesi diversi. Nessuna età viene raccolta.
export const CONSENSO = {
  it: {
    titolo: "Statistiche, solo se vuoi",
    testo: "Il sito usa solo memorie tecniche. Se accetti, Google Analytics userà cookie statistici per dirci quali pagine vengono lette e da dove arrivano i lettori. Nessuna pubblicità. Se rifiuti o chiudi con la X, navighi senza questi cookie.",
    eta: "Puoi accettare se hai almeno 14 anni; altrimenti scegli «Rifiuta».",
    privacy: "Informativa privacy", accetta: "Accetta", rifiuta: "Rifiuta",
    chiudiRifiuta: "Chiudi senza accettare", chiudi: "Chiudi", preferenze: "Rivedi le scelte sui cookie",
    statoSi: "Scelta attuale: statistiche accettate.", statoNo: "Scelta attuale: statistiche rifiutate.",
  },
  en: {
    titolo: "Statistics, only if you want",
    testo: "This site only uses technical storage. If you accept, Google Analytics will use statistics cookies to tell us which pages are read and where readers come from. No advertising. If you decline or close with the X, you browse without these cookies.",
    eta: "Accept only if you are at least 16; otherwise choose “Decline”.",
    privacy: "Privacy policy", accetta: "Accept", rifiuta: "Decline",
    chiudiRifiuta: "Close without accepting", chiudi: "Close", preferenze: "Review your cookie choices",
    statoSi: "Current choice: statistics accepted.", statoNo: "Current choice: statistics declined.",
  },
  de: {
    titolo: "Statistik, nur wenn du willst",
    testo: "Diese Seite nutzt nur technisch notwendige Speicher. Wenn du zustimmst, verwendet Google Analytics Statistik-Cookies und zeigt uns, welche Seiten gelesen werden und woher die Leser kommen. Keine Werbung. Wenn du ablehnst oder mit dem X schließt, surfst du ohne diese Cookies.",
    eta: "Akzeptiere nur, wenn du mindestens 16 bist; sonst wähle „Ablehnen“.",
    privacy: "Datenschutzerklärung", accetta: "Akzeptieren", rifiuta: "Ablehnen",
    chiudiRifiuta: "Schließen, ohne zuzustimmen", chiudi: "Schließen", preferenze: "Cookie-Auswahl überprüfen",
    statoSi: "Aktuelle Auswahl: Statistik akzeptiert.", statoNo: "Aktuelle Auswahl: Statistik abgelehnt.",
  },
  es: {
    titolo: "Estadísticas, solo si quieres",
    testo: "Este sitio solo usa almacenamiento técnico. Si aceptas, Google Analytics usará cookies estadísticas para indicarnos qué páginas se leen y de dónde llegan los lectores. Sin publicidad. Si rechazas o cierras con la X, navegas sin estas cookies.",
    eta: "Acepta solo si tienes al menos 16 años; si no, elige «Rechazar».",
    privacy: "Política de privacidad", accetta: "Aceptar", rifiuta: "Rechazar",
    chiudiRifiuta: "Cerrar sin aceptar", chiudi: "Cerrar", preferenze: "Revisar tus opciones de cookies",
    statoSi: "Opción actual: estadísticas aceptadas.", statoNo: "Opción actual: estadísticas rechazadas.",
  },
  no: {
    titolo: "Statistikk, bare hvis du vil",
    testo: "Nettstedet bruker bare teknisk lagring. Hvis du godtar, bruker Google Analytics statistikkinformasjonskapsler for å vise oss hvilke sider som leses og hvor leserne kommer fra. Ingen reklame. Hvis du avslår eller lukker med X, surfer du uten disse informasjonskapslene.",
    eta: "Godta bare hvis du er minst 16 år; ellers velger du «Avslå».",
    privacy: "Personvernerklæring", accetta: "Godta", rifiuta: "Avslå",
    chiudiRifiuta: "Lukk uten å godta", chiudi: "Lukk", preferenze: "Se over valgene dine for informasjonskapsler",
    statoSi: "Nåværende valg: statistikk godtatt.", statoNo: "Nåværende valg: statistikk avslått.",
  },
  sv: {
    titolo: "Statistik, bara om du vill",
    testo: "Sajten använder bara teknisk lagring. Om du godkänner använder Google Analytics statistikkakor för att visa oss vilka sidor som läses och varifrån läsarna kommer. Ingen reklam. Om du nekar eller stänger med X surfar du utan dessa kakor.",
    eta: "Godkänn bara om du är minst 16 år; välj annars ”Neka”.",
    privacy: "Integritetspolicy", accetta: "Godkänn", rifiuta: "Neka",
    chiudiRifiuta: "Stäng utan att godkänna", chiudi: "Stäng", preferenze: "Se över dina val för kakor",
    statoSi: "Nuvarande val: statistik godkänd.", statoNo: "Nuvarande val: statistik nekad.",
  },
  fi: {
    titolo: "Tilastot, vain jos haluat",
    testo: "Sivusto käyttää vain teknistä tallennusta. Jos hyväksyt, Google Analytics käyttää tilastoevästeitä, joista näemme, mitä sivuja luetaan ja mistä lukijat tulevat. Ei mainontaa. Jos hylkäät tai suljet X-painikkeella, selaat ilman näitä evästeitä.",
    eta: "Hyväksy vain, jos olet vähintään 16-vuotias; valitse muuten ”Hylkää”.",
    privacy: "Tietosuojaseloste", accetta: "Hyväksy", rifiuta: "Hylkää",
    chiudiRifiuta: "Sulje hyväksymättä", chiudi: "Sulje", preferenze: "Tarkista evästevalintasi",
    statoSi: "Nykyinen valinta: tilastot hyväksytty.", statoNo: "Nykyinen valinta: tilastot hylätty.",
  },
  ja: {
    titolo: "統計は、同意いただいた場合のみ",
    testo: "当サイトが使用するのは技術的に必要な保存領域のみです。同意いただくと、Google Analyticsが統計用Cookieを使用し、読まれているページや読者の流入元を把握します。広告には使用しません。拒否するか「×」で閉じると、これらのCookieなしで閲覧できます。",
    eta: "同意できるのは16歳以上の方のみです。16歳未満の方は「拒否する」を選んでください。",
    privacy: "プライバシーポリシー", accetta: "同意する", rifiuta: "拒否する",
    chiudiRifiuta: "同意せずに閉じる", chiudi: "閉じる", preferenze: "Cookieの選択を見直す",
    statoSi: "現在の選択：統計に同意しています。", statoNo: "現在の選択：統計を拒否しています。",
  },
  ru: {
    titolo: "Статистика — только с вашего согласия",
    testo: "Сайт использует только техническое хранение данных. С вашего согласия Google Analytics с помощью статистических cookie покажет нам, какие страницы читают и откуда приходят читатели. Без рекламы. Если отказаться или закрыть окно крестиком, этих cookie не будет.",
    eta: "Принимайте, только если вам уже есть 16 лет; иначе нажмите «Отклонить».",
    privacy: "Политика конфиденциальности", accetta: "Принять", rifiuta: "Отклонить",
    chiudiRifiuta: "Закрыть без согласия", chiudi: "Закрыть", preferenze: "Изменить выбор cookie",
    statoSi: "Текущий выбор: статистика разрешена.", statoNo: "Текущий выбор: статистика отклонена.",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const idGa4Valido = (id) => /^G-[A-Z0-9]{6,12}$/.test(id || "");

// Nascosto finché lo script non lo apre: senza JavaScript non c'è tracciamento e quindi nessuna richiesta.
// Versione del testo mostrato: lingua, data dell'informativa e impronta del riquadro. Il testo completo di ogni
// versione si ricostruisce dalla cronologia Git di questo file e delle informative.
export const versioneConsenso = (l, informativa) =>
  `${l}-${informativa}-${createHash("sha256").update(JSON.stringify(CONSENSO[l])).digest("hex").slice(0, 10)}`;

export function renderConsenso(l, urlPrivacy, informativa) {
  const t = CONSENSO[l];
  return `<section class="consenso" data-consenso data-versione="${esc(versioneConsenso(l, informativa))}" data-nosnippet aria-labelledby="consenso-titolo" tabindex="-1" hidden>
  <button type="button" class="consenso-x" data-consenso-chiudi aria-label="${esc(t.chiudiRifiuta)}" data-prima="${esc(t.chiudiRifiuta)}" data-poi="${esc(t.chiudi)}"><span aria-hidden="true">×</span></button>
  <p class="consenso-titolo" id="consenso-titolo">${esc(t.titolo)}</p>
  <p>${esc(t.testo)} <strong>${esc(t.eta)}</strong> <a href="${esc(urlPrivacy)}">${esc(t.privacy)}</a></p>
  <p class="consenso-stato" data-consenso-stato data-si="${esc(t.statoSi)}" data-no="${esc(t.statoNo)}" hidden></p>
  <div class="consenso-azioni"><button type="button" data-consenso-scelta="no">${esc(t.rifiuta)}</button><button type="button" data-consenso-scelta="si">${esc(t.accetta)}</button></div>
</section>`;
}

export const renderPreferenze = (l) => `<button type="button" data-consenso-apri hidden>${esc(CONSENSO[l].preferenze)}</button>`;

export const renderScriptConsenso = ({ id, url, campagne = [], errore = false }) =>
  `<script src="/consenso.js" defer data-ga4="${esc(id)}" data-host="${esc(new URL(url).hostname)}" data-campagne="${esc(campagne.join(","))}"${errore ? " data-errore" : ""}></script>`;
