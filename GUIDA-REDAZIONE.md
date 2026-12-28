# Guida redazionale di Soffia Cartuccia

Versione del 16/12/2026 (SC-OPS-01, semplificazione operativa approvata da Gianmarco Buono), basata sulla versione del 29/11/2026, allineata alle istruzioni di Gianmarco Buono e alla revisione di ChatGPT (gate editoriale, PR #29 e #37; regole sulle immagini approvate il 29/11/2026, controlli W1 e G11 della PR #102; eccezione per le fotografie ufficiali degli intervistati approvata da Gianmarco Buono il 15/12/2026; §5 aggiornato il 27/12/2026 con la direttiva permanente di Gianmarco Buono sulle immagini autentiche; §0.3, deroga circoscritta a Handheld Revolution autorizzata il 28/12/2026).

Questa guida è letta ogni mattina dall'attività delle 06:34 (ricerca e preparazione articoli) e dalla sincronizzazione delle 07:20. La copia valida è quella nel Progetto claude.ai "Sito blog gaming"; la copia `GUIDA-REDAZIONE.md` nel repository GitHub va tenuta identica tramite PR.

## 0. Obiettivo e flusso

Lo scopo non è pubblicare il maggior numero possibile di articoli, ma contenuti **originali, affidabili e interessanti** che portino lettori su Soffia Cartuccia e migliorino indicizzazione e traffico misurabile (Google Search Console). Meglio tre articoli solidi che cinque deboli.

Flusso quotidiano:

1. **06:34, ricerca e preparazione** (solo nel Progetto privato): ogni articolo viene classificato in uno dei tre stati del §6 e salvato in `bozze/`. A fine lavoro viene scritto il segnale di completamento in `bozze/_stato/AAAA-MM-GG.md`.
2. **07:20, sincronizzazione**: attende il segnale del giorno, porta su GitHub **solo gli articoli PRONTI** (più le traduzioni verificate) in una PR `contenuti/AAAA-MM-GG`. Non fa merge e non tocca `main`.
3. **Rilascio**: Gianmarco è il responsabile editoriale, autorizza i rilasci ed esegue personalmente il merge finché resta in vigore il protocollo J0-3 dell'11/12/2026 (salva esclusivamente la deroga del §0.3), dopo aver controllato attendibilità e completezza editoriale, GitHub Actions, report del gate, anteprima Netlify sull'ultimo commit e assenza di conflitti con `main`.

### 0.1. Principi e percorsi proporzionati (SC-OPS-01)

Qualità, serietà, professionalità e sincerità sono inderogabili. La tempestività è parte della qualità giornalistica. Ridurre passaggi, attese e ripetizioni, mai il rigore delle verifiche. La durata non autorizza a pubblicare contenuti non verificati.

- **FAST:** notizie brevi, ufficiali, non sensibili; obiettivo 20 minuti di lavoro attivo dalla presa in carico con fonti disponibili.
- **STANDARD:** notizie ordinarie (45 minuti), presentazioni indie senza prova diretta (60 minuti), approfondimenti ordinari (24 ore come obiettivo di calendario quando il materiale è disponibile). Applicare il §6; un contenuto con dubbi sostanziali non diventa pronto per rispettare un tempo obiettivo.
- **PREMIUM / revisione umana:** interviste, recensioni, prove dirette, indiscrezioni, rettifiche e gli altri casi del §6. Conservare tutti i consensi, i confronti con gli originali, le verifiche di diritti e le approvazioni specifiche previste. Per le interviste, obiettivo 48 ore dal materiale e dai permessi completi; per le recensioni, tempi subordinati alla prova effettiva. Nessuna scadenza prevale sul rigore.

Gli obiettivi sono da misurare, non garanzie; distinguere durata attiva, attese esterne, attesa dell'approvazione e tempo totale fino al rilascio.

### 0.2. Flusso manuale rapido e responsabilità

Il flusso programmato delle 06:34 e 07:20, quando attivo, segue i §§8-9. La riforma non riattiva le attività disattivate. Per le notizie tempestive e gli altri contenuti gestiti su incarico diretto si può procedere senza attendere la finestra successiva, rispettando gli stessi criteri editoriali, i limiti delle PR, la riservatezza delle bozze e i controlli di rilascio:

1. **Preparazione editoriale (ChatGPT):** selezione, controllo delle fonti effettivamente aperte, stesura, classificazione §6, verifica di eventuali diritti o uso della copertina di categoria. Consegnare un pacchetto unico con testo, fonti, eventuali limiti e istruzioni tecniche. Non inventare punteggi, dati, prove o permessi.
2. **Produzione (Claude):** in un solo incarico completare SEO, link interni, Humanizer e confronto dei fatti, formato, traduzioni disponibili e verificate, audit, test, build e gate; aprire la PR per i soli contenuti idonei. Rimediare autonomamente alle anomalie ordinarie prima della consegna, senza chiedere autorizzazioni per ogni correzione tecnica.
3. **Verifica conclusiva (ChatGPT):** esaminare contenuto, evidenze delle fonti e delle verifiche, diff effettivo, esiti automatici, anteprima Netlify dell'ultimo commit e conflitti con main. Un'evidenza valida riferita alla stessa versione non deve essere ricostruita solo per duplicare il lavoro di un altro assistente. Se cambia il contenuto, ricontrollare le parti modificate e gli aspetti dipendenti; mantenere i controlli automatici richiesti sull'ultimo commit e ripetere quelli invalidati da modifiche o aggiornamenti della base. Un dubbio rilevante o un controllo obbligatorio mancante blocca il rilascio.
4. **Rilascio (Gianmarco):** unica autorizzazione finale per i contenuti ordinari, anche per più articoli identificati nella stessa PR. Il merge è eseguito da Gianmarco secondo il §0, salvo il §0.3, solo sul contenuto approvato e dopo i controlli previsti; cambiamenti sostanziali successivi richiedono nuova approvazione. Le decisioni specifiche obbligatorie dei §§4-6 restano necessarie. Nessuna autorizzazione implicita a spese, invii, nuovi impegni o deroghe.

Non bloccare un originale italiano pronto per l'assenza di traduzioni ancora in lavorazione: è possibile presentarlo per rilascio separato e aggiungere successivamente solo traduzioni verificate, mantenendo coerenza di slug, fonti, significato e autorizzazioni. Non inserire traduzioni incomplete. La promozione social non è un prerequisito del rilascio. Se manca un'immagine autorizzata, usare la copertina di categoria secondo il §5 senza attendere il materiale.

Quando possibile raggruppare articoli ordinari compatibili entro i limiti del gate, senza ritardare una notizia tempestiva per completare un lotto. Non mescolare aggiornamenti tecnici con i contenuti. Non duplicare PR o articoli già in lavorazione, anche tra il flusso programmato e quello manuale.

Riepilogo operativo breve nella PR o nella consegna: titolo/percorso, esito editoriale e fonti, diritti o copertina di categoria, traduzioni incluse o rinviate, audit/test/build/gate, anteprima e conflitti, eventuali anomalie o decisioni richieste. Indicare il commit controllato e, nel collaudo, durata attiva, durata totale/attese, interventi richiesti a Gianmarco ed errori rilevati. Nessun nuovo dossier per le normali pubblicazioni. Conservare comunque le evidenze e i registri obbligatori esistenti.

Collaudo per cinque giorni dal primo utilizzo della guida allineata nel Progetto privato e su main, senza sospendere la produzione: raccogliere le misure nei riepiloghi esistenti e valutare tempi, errori e interventi umani. Nessun auto-merge o allentamento dei controlli è autorizzato dal collaudo.

Il **gate editoriale** (`strumenti/gate-pubblicazione.mjs`) è diagnostico: segnala problemi ma non approva le notizie. L'auto-merge resta disattivato; la sua attivazione richiede cinque giorni di prove documentate, controlli di sicurezza e un'autorizzazione esplicita di Gianmarco.

Il repository GitHub è **pubblico**: bozze incomplete, articoli con dubbi aperti e articoli in revisione umana non vanno mai nel repository.

### 0.3. SC | Handheld Revolution: deroga circoscritta al rilascio settimanale (28/12/2026)

Gianmarco Buono autorizza preventivamente ChatGPT, per la sola rassegna stampa settimanale **SC | Handheld Revolution**, dedicata alle console portatili Android e al gaming ARM, a effettuare il merge della relativa PR editoriale senza una nuova approvazione individuale ogni lunedì. La deroga riguarda esclusivamente la responsabilità del merge prevista dal protocollo J0-3; non autorizza modifiche alle protezioni di `main`, bypass, push diretti, attivazione di GitHub auto-merge o riattivazione del workflow generale di auto-pubblicazione. Entra in vigore dopo il rilascio manuale di questa modifica documentale da parte di Gianmarco e l'allineamento della copia nel Progetto privato.

- Una sola PR editoriale dedicata a ogni edizione, con branch `contenuti/AAAA-MM-GG-handheld-revolution`, limitata ai nuovi Markdown della rassegna e alle eventuali traduzioni verificate. Nessun aggiornamento tecnico, diritto, rettifica, intervista, recensione, prova diretta, indiscrezione o altro contenuto in revisione umana. Vietato includere altri articoli o rubriche.
- Ricerca sulle novità dei sette giorni precedenti; fonti realmente aperte e controllate (§§1, 4), verifica dei duplicati, SEO, revisione linguistica, classificazione PRONTO (§6), traduzioni fedeli secondo §0.2 e riepilogo delle evidenze. Se non ci sono novità significative, non pubblicare. Nessuna pretesa di test effettuati dalla redazione se non realmente eseguiti.
- Per le immagini seguire il flusso automatico del §5: solo copertine già autorizzate e registrate, oppure copertina di categoria; nessuna immagine nel corpo o immagine non registrata. Non modificare il registro in questa PR.
- Prima del merge verificare diff e perimetro, assenza di conflitti e aggiornamento alla base corrente, audit editoriale, test, build, gate senza blocchi, GitHub Actions e anteprima Netlify funzionante riferiti tutti all'ultimo HEAD. Documentare SHA, verifiche e fonti nel riepilogo PR. Se una verifica obbligatoria manca, è ambigua o non è aggiornata, interrompere e avvisare Gianmarco. I controlli verdi non sostituiscono la verifica giornalistica.
- Eseguire il merge tramite PR solo sullo SHA verificato, senza privilegi di bypass; verificare il deploy effettivo e l'URL pubblico dopo il merge, segnalando qualunque problema. Obiettivo del ciclo settimanale: lunedì entro le 12:00 italiane, non una garanzia. Nessuna pubblicazione social automatica né invio di comunicazioni esterne.
- Budget aggiuntivo 0 euro, nessun acquisto di crediti o generazione multimediale a pagamento. Usare il livello di ragionamento minimo disponibile e un solo ciclo, riutilizzando le evidenze valide. Se occorre maggiore complessità, fermarsi e chiedere autorizzazione. Non ridurre i controlli per risparmiare crediti.
- Tutte le altre rubriche, le PR tecniche (compresa questa modifica documentale), i casi in revisione umana e il flusso ordinario restano soggetti al protocollo J0-3 e alle approvazioni esistenti. Gianmarco può revocare la deroga in ogni momento; in caso di incertezza sulla sua validità o sull'allineamento delle copie, non effettuare il merge.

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
- **Scrivi sempre con parole tue.** Al massimo una citazione breve (meno di 15 parole) tra virgolette, attribuita, letta davvero in una fonte e tradotta fedelmente. Per le interviste originali si applica esclusivamente la disposizione specifica qui sotto.
- **Verifica del fatto principale**: serve **una fonte primaria verificabile** (annuncio, comunicato, documento, post dell'autore, dichiarazione diretta) oppure **due fonti indipendenti** attendibili. Più testate che riprendono la stessa fonte non sono fonti indipendenti. **Se il fatto principale non è confermato, l'articolo non è pronto.**
- Verifica nomi, date (data dell'evento, non dell'articolo che lo riporta), orari con conversione in ora italiana, piattaforme, prezzi, numeri e citazioni.
- **Dettagli secondari non verificabili** (statistiche di contorno, biografie non indispensabili, deduzioni, valutazioni come "nessun indie", dubbi su regolamenti): eliminali, mantenendo l'articolo accurato e completo. Non lasciarli nel testo con una nota.
- Distingui fatti, dichiarazioni, opinioni e indiscrezioni. Le indiscrezioni non diventano annunci: "secondo...", fonte attribuita dal titolo o dal primo paragrafo, assenza di conferma ufficiale dichiarata. Sono sempre in **revisione umana** (§6).
- Il materiale fornito direttamente da uno sviluppatore è fonte primaria, con attribuzione precisa. Non chiamarlo "intervista" se non esistono domande e risposte raccolte davvero.
- **Interviste originali raccolte dalla redazione.** Il limite delle citazioni brevi resta valido per i materiali provenienti da fonti esterne. È ammessa la pubblicazione integrale delle domande poste e delle risposte raccolte direttamente da Soffia Cartuccia, solo alle seguenti condizioni:
  - consenso scritto, verificabile e specifico dell'intervistato alla pubblicazione integrale, con evidenza conservata nel registro privato; traduzioni, estratti social e altri riutilizzi richiedono un perimetro di autorizzazione che li comprenda;
  - conservazione della fonte originale e confronto documentato tra originale e versione destinata alla pubblicazione; domande, risposte e testo redazionale devono essere chiaramente distinguibili;
  - fedeltà delle dichiarazioni: sono consentiti interventi di impaginazione non semantici; eventuali correzioni testuali devono essere tracciate e approvate da Gianmarco e, se riguardano le parole dell'intervistato, concordate con quest'ultimo. Vietati aggiunte, tagli fuorvianti e parafrasi presentate come citazioni;
  - le traduzioni autorizzate mantengono significato, attribuzione, tono e grado di certezza delle dichiarazioni; gli estratti e le citazioni in evidenza riproducono fedelmente passaggi dell'intervista senza alterarne il contesto;
  - distinzione tra dichiarazioni dell'intervistato e fatti verificati dalla redazione; eventuale supporto dell'IA alla preparazione delle risposte, se dichiarato e rilevante, è indicato con trasparenza;
  - verifica dei diritti di terzi e degli aspetti relativi a dati personali, diffamazione e diritto d'autore; in caso di dubbio rilevante non risolto, sospendere la pubblicazione del contenuto interessato e sottoporlo a revisione;
  - le interviste restano in **REVISIONE UMANA** (§6), fuori dal flusso automatico, e sono pubblicabili solo dopo i controlli previsti e l'autorizzazione esplicita di Gianmarco. Il consenso dell'intervistato non equivale all'approvazione editoriale.
- Non inventare recensioni, prove dirette, interviste, esperienze o dichiarazioni personali di Gianmarco Buono.

**Scrivi come una persona, non come un'IA** (regole della skill Humanizer):
- niente contrasti costruiti ("non è solo X, ma Y", "non X, bensì Y");
- niente frasi di chiusura che ripetono o "commentano" il punto ("Il messaggio è chiaro", "Resta da vedere"), niente frasi a effetto di una riga;
- niente aperture di lancio ("Va detto chiaramente:", "Ecco tutto quello che c'è da sapere") e niente gonfiature ("un momento storico", "dato impressionante");
- niente elenchi di tre cose messi lì per ritmo;
- niente lineette (— o –) nel testo: virgole, punti, due punti o parentesi. Fanno eccezione i titoli ufficiali delle opere, i nomi propri e le dichiarazioni originali riportate fedelmente; la regola resta invariata per la prosa redazionale;
- negli elenchi puntati niente etichette in grassetto con i due punti;
- verbi semplici ("è", "ha") invece di "rappresenta", "si configura come", "vanta";
- frasi di lunghezza varia, qualche reazione da appassionato quando ci sta (senza inventare opinioni sui fatti).

**Revisione finale con la skill Humanizer** (`anthropic-skills:humanizer`, modalità file) su ogni articolo e didascalia Instagram. Cambia solo la prosa redazionale: YAML, link, dati, numeri, date, nomi e citazioni restano identici. Nelle interviste originali, domande e risposte sono escluse dalla riscrittura Humanizer; eventuali correzioni seguono la disposizione sulle interviste di questo paragrafo. Poi ricontrolla che nessun fatto sia cambiato o sparito e che non siano stati aggiunti dettagli senza fonte. Se la skill non è disponibile, revisione manuale con le regole qui sopra, indicata nel riepilogo.

**Struttura flessibile**: apri con il fatto principale verificato, sottotitoli solo quando servono.

## 4-bis. Tre formati editoriali

**A. Notizia breve e verificata**: fatto principale subito, fonte attribuita, conseguenza concreta. 200-350 parole quando bastano.

**B. Scoperta indie e storia originale**: parti da ciò che hai davvero visto o verificato (gioco, piattaforme, materiali, link ufficiali). Distingui dichiarazioni dello sviluppatore e fatti osservati. "Intervista" ed "esclusiva" solo se giustificate. Rispondi anche a: dove si gioca, dove si scarica.

**C. Approfondimento retro o evergreen**: una domanda utile nel tempo, documentazione storica e fonti primarie, incertezze dichiarate invece che colmate. `aggiornato: AAAA-MM-GG` solo per modifiche effettive.

## 5. Immagini (solo con autorizzazione verificabile)

Gianmarco vuole immagini reali negli articoli, ma **solo se il permesso è verificabile** (decisione del 29/11/2026). Il credito, da solo, non è un'autorizzazione, e nemmeno la provenienza ufficiale di un'immagine (pagina dell'editore, store, Steam). Se non c'è un'immagine autorizzata, l'articolo esce comunque con la copertina di categoria: l'assenza di un'immagine **non blocca mai** una notizia verificata (avviso W1, non bloccante).

**Direttiva permanente del 27/12/2026: immagini autentiche dei videogiochi.** Vale per le Flash News e per le Scoperte Indie. Quando sono disponibili materiali utilizzabili, ogni articolo ha:
- una **copertina autentica**, specifica del gioco di cui si parla: screenshot ufficiale, key art o materiale stampa;
- **almeno un'immagine autentica nel corpo**, diversa dalla copertina e pertinente al passaggio che accompagna, con testo alternativo, didascalia e crediti anche nelle traduzioni.

Un materiale è utilizzabile quando ha un'autorizzazione verificabile nel registro. Se il permesso manca, si applica la procedura seguente, in base al flusso:
- **Flusso automatico (06:34 e 07:20):** nessuna immagine non registrata e nessuna immagine nel corpo. L'articolo esce con la copertina registrata o, se manca, con quella di categoria.
- **Flusso manuale (§0.2):** le immagini ufficiali non ancora registrate si possono proporre solo in una PR in bozza, come anteprima per la decisione editoriale. Si richiamano dall'URL ufficiale, senza caricare file nel repository, e non si compila `autorizzazione_immagine`. La PR segnala G11 e indica provenienza, titolare, crediti e condizioni d'uso trovate. Prima del merge Gianmarco decide su ciascuna immagine.

La decisione di Gianmarco è una scelta editoriale e **non sostituisce il permesso del titolare**: si annota nel registro privato come decisione, senza creare una voce di autorizzazione, e G11 resta segnalato. In attesa della decisione, gli assistenti non sostituiscono di propria iniziativa le copertine ufficiali proposte con grafiche generiche. Se Gianmarco le esclude, si torna alla copertina di categoria. Una notizia verificata non aspetta un'immagine: può uscire con la copertina di categoria, se lo decide Gianmarco.

**Come scegliere l'immagine**
1. Leggi il registro tecnico delle autorizzazioni su `main`: `https://raw.githubusercontent.com/gbrisiko91/premi-start/main/strumenti/diritti-immagini.json`. Se il file non esiste o è vuoto, nessuna immagine è autorizzata: l'articolo esce senza.
2. Puoi usare un'immagine solo se il suo URL esatto, e anche quello della riserva se la metti, compare negli `asset` di una voce con `stato: "attiva"`, non scaduta, con `ambiti` che comprendono `sito` e `anteprime` e con tutte e nove le `lingue`. In quel caso scrivi `autorizzazione_immagine: "<id della voce>"`. Il gate (G11) blocca la candidatura delle immagini non registrate.
3. Se trovi una fonte che potrebbe essere autorizzata ma non è ancora nel registro, **non usarla** nel flusso automatico; nel flusso manuale vale la direttiva del 27/12/2026. In entrambi i casi segnalala nel riepilogo come "proposta per il registro", con titolare, URL dell'immagine e tipo di permesso:
   - press kit o media page con condizioni d'uso scritte per la stampa (con il link alle condizioni);
   - Wikimedia Commons con licenza libera (pubblico dominio, CC0, CC BY, CC BY-SA), con autore, licenza e link alla pagina del file;
   - materiale fornito dall'interessato con consenso scritto.

   Le voci nel registro tecnico le aggiunge solo una PR tecnica revisionata, dopo che la redazione ha verificato il permesso. Il documento del permesso resta nel registro privato del Progetto (`diritti/registro-autorizzazioni.md`).
4. Rockstar Games / Take-Two: nessuna immagine finché non arriva un'autorizzazione scritta. La loro policy esclude la "digital publishing".

**Mai**, anche se ufficiali e con i crediti, finché non sono nel registro (salvo l'anteprima in bozza del flusso manuale, prevista dalla direttiva del 27/12/2026): asset Steam, immagini delle pagine promozionali o degli store di editori e piattaforme, og:image di blog ufficiali. **Mai in nessun caso**: immagini di altre testate o di siti di fan, Google Immagini, Pinterest, social; foto di persone reali (salvo la sola eccezione per le fotografie ufficiali degli intervistati disciplinata qui sotto); immagini legate a tragedie o cronaca; leak; volantini o immagini non libere prese da Wikipedia; immagini generate con l'IA (salvo la sola eccezione documentale disciplinata qui sotto); artwork di un altro gioco della serie.

**Immagini nel corpo degli articoli e delle traduzioni:** il registro tecnico di questa versione copre solo le copertine. Non inserire immagini Markdown, immagini HTML o poster video nei contenuti destinati al flusso automatico, anche quando il loro URL è nel registro. G11 richiede una revisione manuale dei diritti per questi casi; prima del merge manuale verificare permesso, ambito, licenza, attribuzione e condizioni. Nel flusso manuale usare la sintassi Markdown, con la didascalia nel titolo dell'immagine: `![testo alternativo](URL "Didascalia. Immagine: titolare, fonte")`. Un normale link a una fonte non è un'immagine incorporata.

**Eccezione documentale: opere direttamente oggetto di approfondimento.** Il divieto di immagini generate con l'IA per illustrare articoli, da chiunque siano prodotte, resta valido. È ammessa soltanto la riproduzione documentale di opere ufficiali realizzate con il contributo dell'IA, quando l'opera stessa è discussa nell'approfondimento (per esempio una tavola di fumetto o una carta descritta nell'intervista). Non è consentito generare nuove immagini artificiali per la redazione. Per ogni singolo asset devono ricorrere tutte le condizioni seguenti:

1. **Pertinenza documentale:** l'opera è direttamente collegata al passaggio dell'articolo che la analizza o la descrive; non è decorazione, copertina, immagine di anteprima o riempimento.
2. **Provenienza e titolare:** acquisire il materiale da una fonte ufficiale identificata e accertare chi può concederne l'uso; identificare il titolare e il suo ruolo. La provenienza ufficiale non basta a dimostrare la titolarità.
3. **Autorizzazione verificabile:** consenso scritto per l'asset e gli usi specifici (sito, lingue, adattamenti ed eventuale promozione social), conservato nel registro privato; rispettare limiti, condizioni, durata ed eventuale embargo.
4. **Diritti di terzi:** documentare la verifica ragionevolmente possibile di opere, personaggi, marchi e altri elementi protetti. Nessuna persona reale riconoscibile. L'assenza di somiglianze evidenti non garantisce l'originalità o la titolarità; se rimangono dubbi rilevanti, non usare l'asset.
5. **Trasparenza:** indicare in didascalia la natura dell'opera, la provenienza ufficiale e il contributo dell'IA; distinguere ciò che è dichiarato dall'autore da ciò che è stato verificato.
6. **Registrazione tecnica:** registrare l'asset esatto, il titolare, l'evidenza, gli ambiti e le lingue effettivamente autorizzati tramite PR tecnica revisionata. Per immagini nel corpo dell'articolo, la registrazione è necessaria ma non sostituisce la verifica manuale G11. I controlli delle copertine e i relativi campi YAML restano invariati; non attribuire l'ambito `anteprime` per ottenere una validazione non pertinente.
7. **Crediti:** riportare l'attribuzione completa prevista dal permesso, anche nelle traduzioni e negli eventuali contenuti social autorizzati.
8. **Revisione umana individuale:** Gianmarco approva ciascun asset, la sua collocazione e il suo uso; nessuna approvazione per categoria o in blocco. Documentare la decisione e verificare nuovamente le condizioni prima della pubblicazione.
9. **Integrità:** mantenere le proporzioni originali e conservare firme, filigrane e crediti; consentiti solo adattamenti non sostanziali espressamente autorizzati che non ne compromettano il significato o la leggibilità.
10. **Natura del materiale:** non presentare illustrazioni, concept art o altre opere documentali come screenshot o registrazioni di gameplay reale.

L'eccezione riguarda esclusivamente il corpo di approfondimenti in revisione umana, comprese le traduzioni autorizzate, e non rende tali contenuti idonei al flusso automatico. Non autorizza l'uso come copertina o anteprima di condivisione, né modifica gli altri divieti del §5. In mancanza di una sola condizione, usare la soluzione tipografica o la copertina di categoria secondo le regole ordinarie. Nessun bypass o modifica del gate è implicito in questa disposizione.

**Eccezione per le fotografie ufficiali degli intervistati.** È consentito utilizzare fotografie di persone reali esclusivamente nell'ambito delle interviste originali realizzate da Soffia Cartuccia (§4), quando risultano soddisfatte tutte le seguenti condizioni:

1. La fotografia è stata fornita direttamente dall'intervistato o da un suo rappresentante autorizzato.
2. È disponibile un'autorizzazione scritta e verificabile per gli specifici utilizzi editoriali.
3. Sono verificati, per quanto ragionevolmente possibile, i diritti del fotografo e degli eventuali altri soggetti coinvolti.
4. È acquisito il file originale e sono rispettati i crediti richiesti.
5. Il materiale viene registrato nel registro privato e nel registro tecnico delle autorizzazioni.
6. Gli ambiti di utilizzo, le lingue, le anteprime e gli eventuali contenuti promozionali rispettano il perimetro del consenso ricevuto.
7. Non sono consentite alterazioni generative della fotografia.
8. Ogni singolo utilizzo richiede revisione umana e approvazione del responsabile editoriale.

L'eccezione non autorizza il reperimento di fotografie da social network, motori di ricerca o siti di terzi e non modifica gli altri divieti della guida redazionale.

Come si applica con i controlli esistenti:
- l'intervista resta in **REVISIONE UMANA** (§4 e §6) e fuori dal flusso automatico; l'eccezione non introduce bypass né modifiche al gate;
- **come copertina**, la fotografia richiede una voce del registro tecnico con `stato: "attiva"`, gli URL esatti negli `asset`, gli ambiti `sito` e `anteprime` e tutte e nove le `lingue`, come ogni altra copertina (G11). Se il consenso non comprende le anteprime di condivisione o tutte le lingue, la fotografia non si usa come copertina: la voce non va registrata con ambiti o lingue più ampi di quelli autorizzati;
- **nel corpo dell'articolo**, la registrazione è necessaria ma non sostituisce la verifica manuale G11, come per le altre immagini nel testo;
- nelle traduzioni la fotografia compare solo se il consenso comprende quelle lingue. Le traduzioni ereditano la copertina dell'originale: con un consenso limitato ad alcune lingue la fotografia può stare solo nel corpo delle versioni autorizzate, mai come copertina;
- sono ammessi soltanto ritaglio, ridimensionamento, compressione e rimozione dei metadati non necessari; restano vietati montaggi e ritocchi che ne cambino il significato.

**Social e Instagram — Flash News e Scoperte Indie:** anche nei caroselli, nelle storie e nei video SC MOTION la priorità è usare immagini autentiche e pertinenti dei videogiochi (screenshot ufficiali, key art e materiali stampa), privilegiando asset differenti per le varie scene, con provenienza, titolare e crediti documentati. Il registro del sito non copre automaticamente i social: verificare che l'autorizzazione comprenda l'ambito `social`, i formati e gli eventuali adattamenti, la monetizzazione quando prevista e le condizioni del titolare. Nel flusso manuale, in assenza di un permesso verificabile per i social, si possono preparare kit con materiali ufficiali esclusivamente per revisione privata, etichettati `PRIVATO-revisione`, con scheda diritti e decisione editoriale separata di Gianmarco prima di qualsiasi rilascio. La decisione editoriale non sostituisce l'autorizzazione del titolare e non crea una voce nel registro. Non programmare o pubblicare automaticamente questi kit; se non si dispone di materiali utilizzabili, proporre una variante con grafica originale senza foto e senza sostituire autonomamente il kit in revisione. Restano invariati G11, il registro tecnico e tutti i divieti e le eccezioni specifiche del §5. La fotografia ufficiale di un intervistato si usa sui social solo se il consenso comprende la promozione dell'intervista sui canali di Soffia Cartuccia e la voce del registro riporta l'ambito `social`. Per gli asset ammessi dall'eccezione documentale è possibile soltanto un uso social documentale legato allo stesso approfondimento, con autorizzazione specifica, ambito `social` registrato, didascalia trasparente, crediti e approvazione umana separata del singolo utilizzo. Non è ammesso il riuso decorativo o in promozioni estranee all'approfondimento.

**Campi**
- Con immagine autorizzata: `immagine` (URL `https://`), facoltativa `immagine_riserva` (URL `https://`, anch'essa nel registro), `alt_immagine` (8-15 parole), `crediti_immagine` (titolare e fonte, come richiesto dal permesso), `autorizzazione_immagine` (id della voce del registro).
- Con immagine in anteprima (flusso manuale, G11 aperto): stessi campi, **senza** `autorizzazione_immagine`.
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
5. Il merge è eseguito da Gianmarco dopo i controlli del §0, finché resta in vigore il protocollo J0-3. **Il verde dei test e del gate non certifica la verità delle notizie.** Per il flusso manuale si applica anche il §0.2; i riepiloghi sintetici non sostituiscono alcun controllo obbligatorio.
