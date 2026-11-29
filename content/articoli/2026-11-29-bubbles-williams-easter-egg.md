---
titolo: "Bubbles di Williams nascondeva un easter egg: scoperto dopo 43 anni"
titolo_seo: "Bubbles Williams, easter egg scoperto dopo 43 anni"
sommario: "Il coder Dan Gibson ha trovato un easter egg nell'arcade Bubbles di Williams: una combinazione di tasti mostra una schermata nascosta, forse un anti-bootleg."
parola_chiave: "bubbles williams easter egg"
data: 2026-11-29
categoria: retro
tag: [bubbles, williams-electronics, arcade, easter-egg]
viralita: 64
bozza: false
verifica:
  stato: verificata
  natura: dichiarazione
  fonti_primarie: 1
  fonti_indipendenti: 2
  controllata_il: 2026-11-29T06:45+01:00
  dubbi: []
fonti:
  - titolo: "Dan Gibson su Bluesky – post del 23 novembre 2026"
    url: "https://bsky.app/profile/condact.xyz/post/3n2yn33ozrs2q"
  - titolo: "Dan Gibson su Bluesky – la sequenza di comandi"
    url: "https://bsky.app/profile/condact.xyz/post/3n2yn7pblu22f"
  - titolo: "Time Extension – Easter Egg Discovered In Williams Arcade Classic Bubbles Over 40 Years After Release"
    url: "https://www.timeextension.com/news/2026/11/easter-egg-discovered-in-williams-arcade-classic-bubbles-over-40-years-after-release"
  - titolo: "Arcade Punks – Williams' Bubbles hides a secret licence screen found after 43 years"
    url: "https://www.arcadepunks.com/williams-bubbles-hides-a-secret-licence-screen-found-after-43-years/"
---

**Bubbles**, il classico da sala giochi di **Williams Electronics**, aveva ancora un segreto. Lo ha trovato il programmatore **Dan Gibson**, che il 23 novembre su Bluesky ha mostrato un easter egg rimasto senza documentazione per 43 anni. Time Extension e Arcade Punks hanno ripreso la scoperta il 28 novembre.

Gibson ci è arrivato quasi per caso. Stava lavorando a un piccolo progetto per confrontare il blitter del nuovo ZX Spectrum Next con i chip grafici dei primi anni Ottanta, e analizzando Bubbles ha trovato una parte di codice che nessuno aveva mai segnalato.

## Come attivare l'easter egg di Bubbles

La sequenza va inserita durante la partita, tenendo premuti a turno il joystick e i tasti di avvio:

1. su-sinistra con il tasto 2 Players Start;
2. giù con 1 Player Start e 2 Players Start insieme;
3. giù-sinistra con 1 Player Start;
4. destra con 2 Players Start.

Secondo Gibson ogni combinazione va tenuta per almeno 62 tick del gioco (poco più di un secondo, calcola Arcade Punks) e qualsiasi altro comando azzera la sequenza. Finché si tiene l'ultima combinazione compare una schermata con i dati di licenza di Williams e la scritta "This is Bubbles". Quando si rilascia, la macchina si riavvia. Gibson ha registrato tutto in MAME, l'emulatore arcade.

## Un sistema contro i cabinati pirata?

Gibson ha spiegato che il testo della schermata è offuscato nel codice, con un sistema diverso per la riga del copyright. Secondo lui potrebbe trattarsi di una "trappola anti-bootleg nascosta e offuscata": un ispettore di Williams avrebbe potuto inserire la sequenza su un cabinato sospetto e dimostrare sul posto che girava codice copiato. Nella stessa discussione lo storico SynaMax ha notato che la routine somiglia agli easter egg di Robotron e Blaster, altri giochi Williams, attivati con combinazioni diverse.

Bubbles è uscito nelle sale giochi nordamericane nel 1983 (alcune schede lo datano 1982). Se vi piacciono gli arcade d'epoca, abbiamo raccontato anche il ritorno su console del rally Namco [Dirt Dash con Arcade Archives](/articoli/dirt-dash-arcade-archives/).
