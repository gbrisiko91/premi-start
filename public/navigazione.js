// Navigation Update: menu laterale comprimibile su desktop, pannello apribile su telefono e tablet.
// Senza JavaScript il menu resta utilizzabile: su desktop è sempre aperto, su schermi stretti si apre con l'ancora #menu-sito.
// Nessun dato salvato nel browser: lo stato compatto vale per la pagina corrente.
(() => {
  "use strict";
  const menu = document.querySelector("[data-menu]");
  const tasto = document.querySelector("[data-menu-tasto]");
  const ancora = document.querySelector("[data-menu-ancora]");
  const chiudi = menu && menu.querySelector("[data-menu-chiudi]");
  const chiudiAncora = menu && menu.querySelector("[data-menu-chiudi-ancora]");
  const velo = document.querySelector("[data-menu-velo]");
  const radice = document.documentElement;
  const testata = document.querySelector(".testata");
  if (!menu || !tasto || !chiudi) return;

  const desktop = window.matchMedia("(min-width: 1100px)");
  const testi = menu.dataset;
  let aperto = false;

  // Le ancore servono solo senza JavaScript: da qui in avanti agiscono i pulsanti veri.
  // Classe e variabile sul solo menu: modificare la radice obbligherebbe a ricalcolare lo stile di tutta la pagina.
  menu.classList.add("menu-js");
  if (ancora) ancora.hidden = true;
  if (chiudiAncora) chiudiAncora.hidden = true;
  tasto.hidden = false;
  chiudi.hidden = false;
  // Se la pagina è stata aperta con #menu-sito, il pannello passa al controllo dello script.
  if (location.hash === "#menu-sito") history.replaceState(null, "", location.pathname + location.search);

  const focusabili = () => [...menu.querySelectorAll("a[href], button:not([hidden])")]
    .filter((el) => !el.hidden && el.offsetParent !== null);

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
    menu.classList.add("aperto");
    if (velo) velo.hidden = false;
    radice.classList.add("menu-aperto");
    impostaEtichetta();
    chiudi.focus();
  }

  function chiudiMenu(restituisciFocus = true) {
    if (!aperto) return;
    aperto = false;
    menu.classList.remove("aperto");
    if (velo) velo.hidden = true;
    radice.classList.remove("menu-aperto");
    if (!desktop.matches) menu.inert = true;
    impostaEtichetta();
    if (restituisciFocus) tasto.focus();
  }

  function sincronizza() {
    chiudiMenu(false);
    // Su desktop il menu è sempre nel flusso della pagina; su schermi stretti è un pannello chiuso.
    menu.inert = !desktop.matches;
    impostaEtichetta();
  }

  tasto.addEventListener("click", () => {
    if (desktop.matches) {
      if (radice.dataset.menu === "compatto") delete radice.dataset.menu;
      else radice.dataset.menu = "compatto";
      impostaEtichetta();
    } else if (aperto) chiudiMenu();
    else apri();
  });
  chiudi.addEventListener("click", () => chiudiMenu());
  if (velo) velo.addEventListener("click", () => chiudiMenu());

  // Un collegamento scelto nel pannello lo chiude (anche le ancore della homepage, come #checkpoint).
  menu.addEventListener("click", (e) => {
    if (!desktop.matches && aperto && e.target.closest("a[href]")) chiudiMenu(false);
  });

  document.addEventListener("keydown", (e) => {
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
