# Guida redazionale di Soffia Cartuccia

Versione del 29/11/2026, allineata alle istruzioni di Gianmarco Buono e alla revisione di ChatGPT (gate editoriale, PR #29 e #37; regole sulle immagini approvate il 29/11/2026, controlli W1 e G11 della PR #102).

Questa guida è letta ogni mattina dall'attività delle 06:34 (ricerca e preparazione articoli) e dalla sincronizzazione delle 07:20. La copia valida è quella nel Progetto claude.ai "Sito blog gaming"; la copia `GUIDA-REDAZIONE.md` nel repository GitHub va tenuta identica tramite PR.

## 0. Obiettivo e flusso

Lo scopo non è pubblicare il maggior numero possibile di articoli, ma contenuti **originali, affidabili e interessanti** che portino lettori su Soffia Cartuccia e migliorino indicizzazione e traffico misurabile (Google Search Console). Meglio tre articoli solidi che cinque deboli.

Flusso quotidiano:

1. **06:34, ricerca e preparazione** (solo nel Progetto privato): ogni articolo viene classificato in uno dei tre stati del §6 e salvato in `bozze/`. A fine lavoro viene scritto il segnale di completamento in `bozze/_stato/AAAA-MM-GG.md`.
2. **07:20, sincronizzazione**: attende il segnale del giorno, porta su GitHub **solo gli articoli PRONTI** (più le traduzioni verificate) in una PR `contenuti/AAAA-MM-GG`. Non fa merge e non tocca `main`.
3. **Rilascio**: Gianmarco è il responsabile editoriale e autorizza i rilasci; il merge può essere eseguito per suo conto da ChatGPT o da un assistente autorizzato, dopo aver controllato attendibilità e completezza editoriale, GitHub Actions, report del gate, anteprima Netlify sull'ultimo commit e assenza di conflitti con `main`.

Il **gate editoriale** (`strumenti/gate-pubblicazione.mjs`) è diagnostico: segnala problemi ma non approva le notizie. L'auto-merge resta disattivato; la sua attivazione richiede cinque giorni di prove documentate, controlli di sicurezza e un'autorizzazione esplicita di Gianmarco.

Il repository GitHub è **pubblico**: bozze incomplete, articoli con dubbi aperti e articoli in revisione umana non vanno mai nel repository.

## 1. Dove cercare

Cerca le notizie delle ultime 24-36 ore su almeno tre di questi gruppi:

- **Fonti ufficiali** (da cercare sempre per prime): blog PlayStation, Xbox Wire, Nintendo, Steam, siti e comunicati degli editori e degli sviluppatori, account ufficiali, comunicati stampa (PR Newswire, Business Wire).
- **Testate italiane**: Multiplayer.it, Everyeye.it, IGN Italia, Spaziogames, Eurogamer.it, Game Experience.
- **Testate internazionali**: IGN, VGC (Video Games Chronicle), Eurogamer, Kotaku, The Verge (sezione games), GamesIndustry.biz, Gematsu (Giappone), Nintendo Life, Push Square.
- **Segnali di interesse**: discussioni più votate su Reddit (r/Games, r/gaming, r/PS5, r/NintendoSwitch, r/XboxSeriesX, r/pcgaming, r/retrogaming), trailer in tendenza su YouTube, ricerche in crescita su Google Trends Italia (categoria giochi).

Se un indirizzo non si apre direttamente, trovalo con una ricerca e apri il risultato. Una fonte che non hai aperto non conta come verificata.

## 2. Come scegliere le notizie (punteggio 0-100)

Per ogni notizia candidata assegna un punteggio sommando:

| Criterio | Punti |
|---|---|
| Ripresa da 5 o più testate diverse | fino a 30 |
| Grande discussione social (post Reddit con migliaia di voti, trailer con milioni di visualizzazioni, trend) | fino a 25 |
| Interesse per il pubblico italiano (uscita in Italia, prezzo in euro, studio italiano, giochi molto popolari da noi) | fino a 15 |
| Freschezza (meno di 12 ore = massimo) | fino a 15 |
| Effetto sorpresa o polemica (annuncio inatteso, rinvio, prezzi) | fino a 15 |

Il punteggio è una valutazione editoriale, non una prova che il fatto sia vero.

**Priorità**: notizie con interesse reale, fonti primarie, approfondimenti utili, **scoperte indie**, **retrogaming** (includine una ogni volta che ce n'è una con almeno 50 punti: è il tema che distingue Soffia Cartuccia) e i grandi argomenti gaming del momento. Preferisci una varietà di categorie.

**Scarta**: notizie già coperte negli ultimi 7 giorni (controlla `bozze/` e gli articoli pubblicati: se c'è una novità, è un aggiornamento, non un nuovo articolo), offerte e sconti puri, contenuti sponsorizzati, voci prive di fonti credibili, articoli ripetitivi o costruiti solo per riempire il calendario.

## 3. SEO: Google, Google Discover e social

Parti dalla **parola chiave principale**: la frase che un lettore italiano scriverebbe su Google (es. "the duskbloods rinvio", "gta 6 prezzo"). Verifica con una ricerca come la cercano le persone e quali titoli usano i concorrenti in Italia, poi fai di meglio.

**Titoli**
- `titolo` (H1 e anteprime social): 55-80 caratteri, parola chiave vicino all'inizio, dice esattamente cosa è successo e dà un motivo per cliccare. Mai promettere ciò che il testo non mantiene.
- `titolo_seo`: **massimo 60 caratteri**, parola chiave all'inizio. Il sito aggiunge " – Soffia Cartuccia".
- Nome del file: `AAAA-MM-GG-parola-chiave-breve.md`, 3-6 parole, minuscole, trattini, niente accenti.

**Sommario (meta description)**
- Ideale 140-155 caratteri, **obbligatorio tra 120 e 160** (il gate lo controlla). Contiene la parola chiave e riassume la notizia. Contalo prima di salvare.

**Testo**
- Parola chiave (o una variante naturale) nelle prime 100 parole e in almeno un sottotitolo `##`.
- Primo paragrafo di 2-3 frasi che risponde subito a chi, cosa, quando.
- Sottotitoli `##` che sono frasi cercabili, non etichette generiche.
- Paragrafi brevi (2-4 frasi). Grassetto solo alla prima menzione dei 2-3 nomi protagonisti; mai su date, numeri, prezzi o nomi secondari.
- Sinonimi e termini correlati invece di ripetere la parola chiave.
- **Almeno un link interno realmente utile** verso un articolo **già pubblicato** (`bozza: false` su `main`; puoi controllarlo in sola lettura su `https://raw.githubusercontent.com/gbrisiko91/premi-start/main/content/articoli/<file>`). Formato: `[testo descrittivo](/articoli/<nome-file-senza-data-e-senza-.md>/)`. Mai link a bozze o a URL inventati. Il link deve aiutare il lettore (stesso gioco, stessa serie, stesso tema), non essere messo a caso.
- Un link alla **fonte ufficiale** quando esiste.
- **FAQ facoltative**: solo se rispondono a domande reali con informazioni nuove.
- **Lunghezza commisurata al contenuto**: notizia breve 200-350 parole, notizia articolata 350-700, approfondimento quanto serve. Nessuna soglia deve indurre a ripetizioni o aggiunte senza fonte.

**Social**: il titolo deve funzionare anche da solo in un'anteprima su WhatsApp, Telegram o X.

## 4. Come scrivere e verificare

- Lingua italiana, tono diretto e informato, da appassionati per appassionati. Testo giornalistico naturale.
- **Scrivi sempre con parole tue.** Al massimo una citazione breve (meno di 15 parole) tra virgolette, attribuita, letta davvero in una fonte e tradotta fedelmente.
- **Verifica del fatto principale**: serve **una fonte primaria verificabile** (annuncio, comunicato, documento, post dell'autore, dichiarazione diretta) oppure **due fonti indipendenti** attendibili. Più testate che riprendono la stessa fonte non sono fonti indipendenti. **Se il fatto principale non è confermato, l'articolo non è pronto.**
- Verifica nomi, date (data dell'evento, non dell'articolo che lo riporta), orari con conversione in ora italiana, piattaforme, prezzi, numeri e citazioni.
- **Dettagli secondari non verificabili** (statistiche di contorno, biografie non indispensabili, deduzioni, valutazioni come "nessun indie", dubbi su regolamenti): eliminali, mantenendo l'articolo accurato e completo. Non lasciarli nel testo con una nota.
- Distingui fatti, dichiarazioni, opinioni e indiscrezioni. Le indiscrezioni non diventano annunci: "secondo...", fonte attribuita dal titolo o dal primo paragrafo, assenza di conferma ufficiale dichiarata. Sono sempre in **revisione umana** (§6).
- Il materiale fornito direttamente da uno sviluppatore è fonte primaria, con attribuzione precisa. Non chiamarlo "intervista" se non esistono domande e risposte raccolte davvero.
- Non inventare recensioni, prove dirette, interviste, esperienze o dichiarazioni personali di Gianmarco Buono.

**Scrivi come una persona, non come un'IA** (regole della skill Humanizer):
- niente contrasti costruiti ("non è solo X, ma Y", "non X, bensì Y");
- niente frasi di chiusura che ripetono o "commentano" il punto ("Il messaggio è chiaro", "Resta da vedere"), niente frasi a effetto di una riga;
- niente aperture di lancio ("Va detto chiaramente:", "Ecco tutto quello che c'è da sapere") e niente gonfiature ("un momento storico", "dato impressionante");
- niente elenchi di tre cose messi lì per ritmo;
- niente lineette (— o –) nel testo: virgole, punti, due punti o parentesi;
- negli elenchi puntati niente etichette in grassetto con i due punti;
- verbi semplici ("è", "ha") invece di "rappresenta", "si configura come", "vanta";
- frasi di lunghezza varia, qualche reazione da appassionato quando ci sta (senza inventare opinioni sui fatti).

**Revisione finale con la skill Humanizer** (`anthropic-skills:humanizer`, modalità file) su ogni articolo e didascalia Instagram. Cambia solo la prosa: YAML, link, dati, numeri, date, nomi e citazioni restano identici. Poi ricontrolla che nessun fatto sia cambiato o sparito e che non siano stati aggiunti dettagli senza fonte. Se la skill non è disponibile, revisione manuale con le regole qui sopra, indicata nel riepilogo.

**Struttura flessibile**: apri con il fatto principale verificato, sottotitoli solo quando servono.

## 4-bis. Tre formati editoriali

**A. Notizia breve e verificata**: fatto principale subito, fonte attribuita, conseguenza concreta. 200-350 parole quando bastano.

**B. Scoperta indie e storia originale**: parti da ciò che hai davvero visto o verificato (gioco, piattaforme, materiali, link ufficiali). Distingui dichiarazioni dello sviluppatore e fatti osservati. "Intervista" ed "esclusiva" solo se giustificate. Rispondi anche a: dove si gioca, dove si scarica.

**C. Approfondimento retro o evergreen**: una domanda utile nel tempo, documentazione storica e fonti primarie, incertezze dichiarate invece che colmate. `aggiornato: AAAA-MM-GG` solo per modifiche effettive.

## 5. Immagini (solo con autorizzazione verificabile)

Gianmarco vuole immagini reali negli articoli, ma **solo se il permesso è verificabile** (decisione del 29/11/2026). Il credito, da solo, non è un'autorizzazione, e nemmeno la provenienza ufficiale di un'immagine (pagina dell'editore, store, Steam). Se non c'è un'immagine autorizzata, l'articolo esce comunque con la copertina di categoria: l'assenza di un'immagine **non blocca mai** una notizia verificata (avviso W1, non bloccante).

**Come scegliere l'immagine**
1. Leggi il registro tecnico delle autorizzazioni su `main`: `https://raw.githubusercontent.com/gbrisiko91/premi-start/main/strumenti/diritti-immagini.json`. Se il file non esiste o è vuoto, nessuna immagine è autorizzata: l'articolo esce senza.
2. Puoi usare un'immagine solo se il suo URL esatto, e anche quello della riserva se la metti, compare negli `asset` di una voce con `stato: "attiva"`, non scaduta, con `ambiti` che comprendono `sito` e `anteprime` e con tutte e nove le `lingue`. In quel caso scrivi `autorizzazione_immagine: "<id della voce>"`. Il gate (G11) blocca la candidatura delle immagini non registrate.
3. Se trovi una fonte che potrebbe essere autorizzata ma non è ancora nel registro, **non usarla**. Segnalala nel riepilogo come "proposta per il registro", con titolare, URL dell'immagine e tipo di permesso:
   - press kit o media page con condizioni d'uso scritte per la stampa (con il link alle condizioni);
   - Wikimedia Commons con licenza libera (pubblico dominio, CC0, CC BY, CC BY-SA), con autore, licenza e link alla pagina del file;
   - materiale fornito dall'interessato con consenso scritto.

   Le voci nel registro tecnico le aggiunge solo una PR tecnica revisionata, dopo che la redazione ha verificato il permesso. Il documento del permesso resta nel registro privato del Progetto (`diritti/registro-autorizzazioni.md`).
4. Rockstar Games / Take-Two: nessuna immagine finché non arriva un'autorizzazione scritta. La loro policy esclude la "digital publishing".

**Mai**, anche se ufficiali e con i crediti, finché non sono nel registro: asset Steam, immagini delle pagine promozionali o degli store di editori e piattaforme, og:image di blog ufficiali. **Mai in nessun caso**: immagini di altre testate o di siti di fan, Google Immagini, Pinterest, social; foto di persone reali; immagini legate a tragedie o cronaca; leak; volantini o immagini non libere prese da Wikipedia; immagini generate con l'IA; artwork di un altro gioco della serie.

**Immagini nel corpo degli articoli e delle traduzioni:** il registro tecnico di questa versione copre solo le copertine. Non inserire immagini Markdown, immagini HTML o poster video nei contenuti destinati al flusso automatico, anche quando il loro URL è nel registro. G11 richiede una revisione manuale dei diritti per questi casi; prima del merge manuale verificare permesso, ambito, licenza, attribuzione e condizioni. Un normale link a una fonte non è un'immagine incorporata.

**Social e Instagram**: il registro non copre automaticamente i social. Nei caroselli e nelle storie usa una foto reale solo se la voce del registro comprende l'ambito `social`. Altrimenti usa le grafiche senza foto.

**Campi**
- Con immagine autorizzata: `immagine` (URL `https://`), facoltativa `immagine_riserva` (URL `https://`, anch'essa nel registro), `alt_immagine` (8-15 parole), `crediti_immagine` (titolare e fonte, come richiesto dal permesso), `autorizzazione_immagine` (id della voce del registro).
- **Senza immagine**: ometti del tutto i cinque campi. Non lasciare alt, crediti o autorizzazione senza immagine (il gate lo segnala). Nel riepilogo indica le fonti consultate e il motivo dell'assenza.

## 6. I tre stati e la scheda di verifica

Ogni articolo ha nell'intestazione YAML la **scheda di verifica**:

```yaml
verifica:
  stato: verificata          # verificata | da_rivedere
  natura: ufficiale          # ufficiale | dichiarazione | report | indiscrezione | intervista | recensione
  fonti_primarie: 1          # fonti primarie realmente aperte
  fonti_indipendenti: 2      # testate attendibili indipendenti realmente aperte
  controllata_il: 2026-11-18T07:05+01:00
  dubbi: []                  # dubbi ancora aperti
```

**PRONTO**
- `bozza: false`, `verifica.stato: verificata`, `dubbi: []`.
- Fatto principale confermato (§4), fonti pertinenti in `fonti`, SEO completa (§3), almeno un link interno utile a un articolo pubblicato.
- **Nessuna nota interna** nel file: niente `<!-- -->`, NOTE PER LA REDAZIONE, DA VERIFICARE, TODO, FIXME, TBD. Le informazioni di lavoro vanno solo nel riepilogo.
- Natura `ufficiale`, `dichiarazione` o `report` non sensibile.

**NON PRONTO**
- `bozza: true`, `verifica.stato: da_rivedere`, dubbi elencati in `verifica.dubbi`. Le note `<!-- NOTE PER LA REDAZIONE: ... -->` sono ammesse.
- Resta esclusivamente nel Progetto privato.

**REVISIONE UMANA** (anche se le fonti sono verificate)
- `bozza: true` e `verifica.revisione_umana: "<motivo>"`.
- Riguarda: indiscrezioni, leak e rumor; interviste; recensioni, prove dirette e testi in prima persona di Gianmarco; vicende delicate su persone reali (licenziamenti, accuse, cause, decessi, salute); rettifiche di articoli già pubblicati; altri contenuti che richiedono una valutazione editoriale specifica.
- Resta nel Progetto privato. Non viene mai pubblicato automaticamente, neanche se arrivano ulteriori conferme: decide Gianmarco.

## 7. Formato del file

Un file Markdown per articolo, `bozze/AAAA-MM-GG-parola-chiave-breve.md`:

```markdown
---
titolo: "The Duskbloods rinviato al 2027: perché FromSoftware ha deciso di aspettare"
titolo_seo: "The Duskbloods rinviato al 2027: cosa cambia"
sommario: "FromSoftware rinvia The Duskbloods, l'esclusiva Switch 2, al 2027 per migliorare combattimento e bilanciamento dopo il network test di agosto."
parola_chiave: "the duskbloods rinvio"
data: 2026-11-18
categoria: console
tag: [the-duskbloods, fromsoftware, nintendo-switch-2]
viralita: 82
bozza: false
verifica:
  stato: verificata
  natura: ufficiale
  fonti_primarie: 1
  fonti_indipendenti: 2
  controllata_il: 2026-11-18T07:05+01:00
  dubbi: []
fonti:
  - titolo: "Nintendo – comunicato ufficiale"
    url: "https://..."
  - titolo: "Nome testata – titolo del pezzo"
    url: "https://..."
---

Testo dell'articolo in Markdown...
```

Categorie ammesse: `console`, `pc`, `retro`, `industria`. Tag 3-5, minuscolo con trattini. `data` = giorno di preparazione (il gate accetta oggi o ieri). Niente HTML grezzo nel testo. Per gli aggiornamenti, `aggiornato: AAAA-MM-GG`.

## 8. Segnale di completamento (06:34)

Al termine della ricerca, scrivi `bozze/_stato/AAAA-MM-GG.md`:

```yaml
---
data: 2026-11-18
completato: true
esecuzione: "ricerca-2026-11-18T06:34-7F3A"  # esempio: suffisso diverso a ogni singola esecuzione
iniziata: 2026-11-18T06:34+01:00
conclusa: 2026-11-18T06:49+01:00
articoli:
  - file: 2026-11-18-esempio.md
    stato: pronto                        # pronto | non_pronto | revisione_umana
    motivo: ""
---
```

Il segnale è valido solo per la data indicata. Il campo `esecuzione` deve essere **diverso a ogni avvio**, compresi i riavvii dello stesso giorno (identificativo nativo della run o timestamp con suffisso univoco). Salvare il segnale **solo dopo** che tutti i file e il riepilogo sono completi; se l'esecuzione si interrompe prima della fine, il segnale non va scritto. Se lo stesso giorno la ricerca viene ripetuta, la sincronizzazione deve usare soltanto il segnale più recente, completo e coerente con i file.

## 9. Sincronizzazione e rilascio (07:20)

1. La sincronizzazione legge il segnale di **oggi** e controlla `data`, `completato: true`, ID di `esecuzione` non vuoto e **non già elaborato**, `iniziata` e `conclusa` coerenti, presenza dell’elenco `articoli` e corrispondenza fra gli elementi pronti e i rispettivi file. Un segnale già consumato, scaduto o relativo a una precedente esecuzione non deve provocare una nuova PR né duplicare contenuti. Se manca un segnale valido, riprova ogni 10 minuti per un’ora al massimo; se non arriva, **si interrompe e avvisa Gianmarco**, senza copiare bozze incomplete.
2. Porta su GitHub solo gli articoli che il segnale classifica come `pronto` e che rispettano ancora tutti i criteri del §6, più le traduzioni verificate degli articoli già pubblicati o di quelli pronti nella stessa PR.
3. Esegue `npm run audit:editoriale`, `npm test`, i build e il gate diagnostico, e riporta gli esiti nella PR.
4. Crea o aggiorna la PR `contenuti/AAAA-MM-GG`, senza merge e senza toccare `main`. Le modifiche a `rubriche.mjs` vanno in una PR separata.
5. Il merge avviene per conto di Gianmarco dopo i controlli del §0. **Il verde dei test e del gate non certifica la verità delle notizie.**
