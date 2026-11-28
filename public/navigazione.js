// Navigation Update: menu laterale comprimibile su desktop, pannello modale su telefono e tablet.
// Senza JavaScript il menu resta utilizzabile: su desktop è sempre aperto, su schermi stretti si apre con l'ancora #menu-sito
// e si chiude con l'ancora #menu-apri (il pulsante della testata).
// Nessun dato salvato nel browser: lo stato compatto vale per la pagina corrente.
(() => {
  "use strict";
  const menu = document.querySelector("[data-menu]");
  const tasto = document.querySelector("[data-menu-tasto]");
  const ancora = document.querySelector("[data-menu-ancora]");
  const chiudi = menu && menu.querySelector("[data-menu-chiudi]");
  const chiudiAncora = menu && menu.querySelector("[data-menu-chiudi-ancora]");
  const velo = document.querySelector("[data-menu-velo]");
  const impianto = document.querySelector("[data-impianto]");
  const radice = document.documentElement;
  const testata = document.querySelector(".testata");
  if (!menu || !tasto || !chiudi) return;

  const desktop = window.matchMedia("(min-width: 1100px)");
  const riduciMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  const testi = menu.dataset;
  let aperto = false;
  let resiInerti = [];
  // true se il fuoco ha lasciato il menu senza andare altrove (es. «Chiudi» nascosto dal cambio di larghezza:
  // il browser può togliere il fuoco prima che arrivi l'evento del breakpoint).
  let fuocoPerso = false;

  // Le ancore servono solo senza JavaScript: da qui in avanti agiscono i pulsanti veri.
  // Classe e variabile sul solo menu: modificare la radice obbligherebbe a ricalcolare lo stile di tutta la pagina.
  menu.classList.add("menu-js");
  if (ancora) ancora.hidden = true;
  if (chiudiAncora) chiudiAncora.hidden = true;
  tasto.hidden = false;
  chiudi.hidden = false;
  // Se la pagina è stata aperta con #menu-sito, il pannello passa al controllo dello script.
  if (location.hash === "#menu-sito") history.replaceState(null, "", location.pathname + location.search);

  const visibile = (el) => !!el && !el.hidden && el.getClientRects().length > 0;
  const focusabili = () => [...menu.querySelectorAll("a[href], button")].filter(visibile);

  // Semantica modale: con il pannello aperto il resto della pagina è inerte anche per i lettori di schermo.
  function fuoriDalMenu() {
    const esterni = [...document.body.children].filter((el) => !el.contains(menu) && el !== velo && !["SCRIPT", "TEMPLATE"].includes(el.tagName));
    const vicini = impianto ? [...impianto.children].filter((el) => el !== menu) : [];
    return [...esterni, ...vicini];
  }
  function bloccaPagina() {
    resiInerti = fuoriDalMenu().filter((el) => !el.inert);
    for (const el of resiInerti) el.inert = true;
  }
  function sbloccaPagina() {
    for (const el of resiInerti) el.inert = false;
    resiInerti = [];
  }

  function impostaEtichetta() {
    if (desktop.matches) {
      const compatto = radice.dataset.menu === "compatto";
      tasto.setAttribute("aria-expanded", String(!compatto));
      tasto.setAttribute("aria-label", compatto ? testi.espandi : testi.comprimi);
    } else {
      tasto.setAttribute("aria-expanded", String(aperto));
      tasto.setAttribute("aria-label", aperto ? testi.chiudi : testi.apri);
    }
  }

  function apri() {
    aperto = true;
    menu.inert = false;
    menu.setAttribute("role", "dialog");
    menu.setAttribute("aria-modal", "true");
    menu.classList.add("aperto");
    if (velo) velo.hidden = false;
    radice.classList.add("menu-aperto");
    bloccaPagina();
    impostaEtichetta();
    chiudi.focus();
  }

  // restituisciFocus true: il fuoco torna al pulsante della testata; false: lo gestisce chi chiama.
  function chiudiMenu(restituisciFocus = true) {
    if (!aperto) return;
    aperto = false;
    sbloccaPagina();
    menu.classList.remove("aperto");
    menu.removeAttribute("role");
    menu.removeAttribute("aria-modal");
    if (velo) velo.hidden = true;
    radice.classList.remove("menu-aperto");
    if (!desktop.matches) menu.inert = true;
    impostaEtichetta();
    if (restituisciFocus) tasto.focus();
  }

  // Ancora della stessa pagina (es. /#checkpoint dalla homepage): fuoco e scorrimento sulla sezione, mai su un link nascosto.
  function vaiAllaSezione(bersaglio, hash) {
    history.pushState(null, "", hash);
    if (!bersaglio.matches("a[href], button, input, select, textarea, [tabindex]")) bersaglio.setAttribute("tabindex", "-1");
    bersaglio.focus({ preventScroll: true });
    bersaglio.scrollIntoView({ behavior: riduciMovimento.matches ? "auto" : "smooth", block: "start" });
  }

  // Suggerimento delle voci nella modalità compressa: compare con il mouse e con la tastiera, si chiude con Escape.
  const suggerimento = document.createElement("div");
  suggerimento.className = "menu-suggerimento";
  suggerimento.setAttribute("aria-hidden", "true"); // il nome della voce è già nell'etichetta accessibile
  suggerimento.hidden = true;
  document.body.appendChild(suggerimento);
  const compatto = () => desktop.matches && radice.dataset.menu === "compatto";
  function mostraSuggerimento(voce) {
    if (!compatto()) return;
    const r = voce.getBoundingClientRect();
    suggerimento.textContent = voce.querySelector(".menu-etichetta")?.textContent || "";
    suggerimento.style.left = `${Math.round(r.right + 10)}px`;
    suggerimento.style.top = `${Math.round(r.top + r.height / 2)}px`;
    suggerimento.hidden = false;
  }
  function nascondiSuggerimento() { suggerimento.hidden = true; }

  function sincronizza() {
    const fuocoNelMenu = menu.contains(document.activeElement) || (fuocoPerso && (!document.activeElement || document.activeElement === document.body));
    chiudiMenu(false);
    // Su desktop il menu è sempre nel flusso della pagina; su schermi stretti è un pannello chiuso.
    menu.inert = !desktop.matches;
    nascondiSuggerimento();
    impostaEtichetta();
    // Attraversando il breakpoint il fuoco non va perso: se l'elemento non è più raggiungibile torna al pulsante.
    if (fuocoNelMenu && (menu.inert || !visibile(document.activeElement) || !menu.contains(document.activeElement))) tasto.focus();
  }

  tasto.addEventListener("click", () => {
    if (desktop.matches) {
      if (radice.dataset.menu === "compatto") delete radice.dataset.menu;
      else radice.dataset.menu = "compatto";
      nascondiSuggerimento();
      impostaEtichetta();
    } else if (aperto) chiudiMenu();
    else apri();
  });
  chiudi.addEventListener("click", () => chiudiMenu());
  if (velo) velo.addEventListener("click", () => chiudiMenu());

  menu.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(link.href, location.href);
    const stessaPagina = url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
    const bersaglio = stessaPagina && url.hash.length > 1 ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
    if (bersaglio) {
      e.preventDefault();
      chiudiMenu(false);
      nascondiSuggerimento();
      vaiAllaSezione(bersaglio, url.hash);
    } else if (aperto) chiudiMenu(false); // si va su un'altra pagina: il fuoco segue la navigazione
  });

  menu.addEventListener("pointerover", (e) => { const v = e.target.closest(".menu-voce"); if (v) mostraSuggerimento(v); });
  menu.addEventListener("pointerout", (e) => { if (!e.relatedTarget || !menu.contains(e.relatedTarget)) nascondiSuggerimento(); });
  menu.addEventListener("focusin", (e) => { const v = e.target.closest(".menu-voce"); if (v && v.matches(":focus-visible")) mostraSuggerimento(v); });
  menu.addEventListener("focusout", (e) => { nascondiSuggerimento(); fuocoPerso = !e.relatedTarget; });
  document.addEventListener("focusin", () => { fuocoPerso = false; });
  menu.addEventListener("scroll", nascondiSuggerimento, { passive: true });
  window.addEventListener("scroll", nascondiSuggerimento, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !suggerimento.hidden) {
      nascondiSuggerimento();
      if (!aperto) return;
    }
    if (!aperto) return;
    if (e.key === "Escape") {
      e.preventDefault();
      chiudiMenu();
      return;
    }
    if (e.key !== "Tab") return;
    const elementi = focusabili();
    if (!elementi.length) return;
    const primo = elementi[0];
    const ultimo = elementi[elementi.length - 1];
    if (e.shiftKey && document.activeElement === primo) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
    else if (!menu.contains(document.activeElement)) { e.preventDefault(); primo.focus(); }
  });

  // Il menu laterale resta sotto la testata (che su desktop è fissa e cambia altezza con il nastro delle notizie).
  if (testata && "ResizeObserver" in window) {
    let altezza = 0;
    new ResizeObserver((voci) => {
      const nuova = Math.round(voci[0].borderBoxSize?.[0]?.blockSize ?? testata.offsetHeight);
      if (nuova !== altezza) menu.style.setProperty("--altezza-testata", `${(altezza = nuova)}px`);
    }).observe(testata);
  }

  if (desktop.addEventListener) desktop.addEventListener("change", sincronizza);
  else desktop.addListener(sincronizza);
  sincronizza();
})();
