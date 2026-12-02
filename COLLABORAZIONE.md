# Soffia Cartuccia 2.0 — Collaborazione, stato e decisioni

> **Documento centrale e unico registro operativo** per Gianmarco, Claude e ChatGPT. Prima di qualsiasi intervento, leggere qui, controllare GitHub/CI/Netlify e aggiornare i fatti che sono cambiati. `STATO-PROGETTO.md` è soltanto la sintesi di passaggio fra chat: non mantiene un secondo registro autonomo.
>
> **Snapshot del 18 novembre 2026 (Europe/Rome)**. Stato verificato su GitHub: `main` a `7ef4128d419453fc8641d8cb8b9c3b0ca247b36d` dopo il merge autorizzato della **PR #46**, GitHub Actions `44386380609` conclusa con successo, **0 PR aperte** al controllo. Il presente aggiornamento documentale produrrà un commit successivo; rileggere sempre GitHub prima di agire.

## 1. Missione e riferimenti

- Sito pubblico: https://soffiacartuccia.it · codice: https://github.com/gbrisiko91/premi-start
- Obiettivo: testata gaming italiana e multilingue (9 lingue), orientata a notizie **verificabili**, GTA 6 e grandi eventi, scoperte indie, retrogaming, guida al lettore e crescita organica misurabile; la qualità prevale sulla quantità.
- Regole redazionali: [GUIDA-REDAZIONE.md](GUIDA-REDAZIONE.md). La **copia del Progetto privato Claude** è quella letta dalle automazioni; Claude deve mantenerla coerente con GitHub (la sincronizzazione dei due documenti non è automatica).
- Pubblicazione automatica controllata per sole nuove notizie verificate (decisione 25/11, PR #85): [AUTO-PUBBLICAZIONE-EDITORIALE.md](AUTO-PUBBLICAZIONE-EDITORIALE.md). Disegno storico: [PROPOSTA-PUBBLICAZIONE-AUTOMATICA.md](PROPOSTA-PUBBLICAZIONE-AUTOMATICA.md).
- Continuità fra conversazioni: [STATO-PROGETTO.md](STATO-PROGETTO.md); rilievi SEO: [SEO-INDICIZZAZIONE-AUDIT.md](SEO-INDICIZZAZIONE-AUDIT.md).

## 2. Ruoli, autorizzazioni e aree del repository

| Responsabile | Ambito e limiti |
|---|---|
| **Gianmarco** | Decide priorità, strategia, approvazione editoriale e autorizzazione dei rilasci. **Non deve operare manualmente su GitHub**. |
| **Claude** | Notizie, verifica fonti, articoli, traduzioni, guida editoriale nel Progetto, kit social, newsletter e sincronizzazione PR. Non esegue push diretto su `main` né merge non autorizzati. |
| **ChatGPT** | Architettura, sicurezza, SEO tecnico, indicizzazione, audit, test, revisione delle PR, verifiche e **merge autorizzati**. |

Aree: `content/articoli/`, `content/traduzioni/`, `content/pagine/` e `GUIDA-REDAZIONE.md` prevalentemente Claude. `tests/`, `.github/workflows/`, `netlify/`, strumenti SEO e sicurezza prevalentemente ChatGPT. `build.mjs`, `src/`, `rubriche.mjs`, `sito.config.mjs`, `lingue.mjs`, `novita.mjs` sono **condivisi/delicati**: segnalare la modifica prima di una PR. Non modificare il medesimo file in due PR concorrenti. Non eliminare i branch storici senza nuova decisione di Gianmarco.

**Rilascio:** per le sole PR editoriali giornaliere verificate e ammesse dal controllo della PR #85 vale l'autorizzazione permanente del 25/11/2026. Tutte le altre PR richiedono un'approvazione specifica del proprietario dopo controlli di fatti, diff, SHA, CI, gate e preview Netlify. Non modificare segreti, produzione, newsletter/Brevo, protezione branch o automazioni senza autorizzazione appropriata.

## 3. Flusso giornaliero: programma del 18 novembre

Le attività sono configurate **nel Progetto privato Claude**, non in GitHub. Il **primo ciclo del 18/11 è riuscito a produrre la PR #46**: segnale dichiarato `ricerca-2026-11-18T06:34-ali9`, 2 articoli pronti, 40 traduzioni in otto lingue, test/gate/preview verdi, approvazione esplicita del proprietario e merge effettuato da ChatGPT. **Restano non collaudati in prova ripetuta** il riuso dei segnali e le condizioni di guasto delle automazioni private; non proclamare collaudo completo o auto-merge.

| Ora Europe/Rome | Comportamento previsto | Criterio di successo |
|---|---|---|
| **06:34** | Ricerca privata, verifica del fatto principale, fonti e diritti immagini; classifica ogni articolo `pronto`, `non_pronto`, `revisione_umana`. Scrive segnale `bozze/_stato/AAAA-MM-GG.md` alla fine. | Data del giorno, identificativo univoco **per singola esecuzione** (anche ripetuta), `completato: true`, inizio/fine coerenti, elenco articoli/stati, fonti e motivi. Nessuna bozza su GitHub. |
| **07:20** | Attende il segnale valido; ritenta ogni 10 minuti fino a 60 minuti; se manca interrompe e avvisa. Crea/aggiorna `contenuti/AAAA-MM-GG` e una sola PR con **solo articoli pronti e traduzioni verificate**. | Verifica che l'ID non sia già elaborato, che ogni file pronto sia integro, test/preview; nessuna modifica diretta di `main`, nessun merge autonomo. |
| **07:47** | Vecchia attività separata di traduzioni in Progetto. Risulta ancora attiva, ma senza esecuzioni utili segnalate dal 6/11. | **Non disattivarla ancora**: verificare prima che le 07:20 producano correttamente anche le traduzioni degli articoli nuovi, senza duplicazioni. |
| **Domenica 10:00** | Newsletter tramite Netlify/Brevo (come da configurazione preesistente). | Controllo separato; la variabile `NEWSLETTER_AUTOMATICA=no` è documentata come interruttore. Nessun cambiamento senza approvazione. |

Per il primo giro del **18/11/2026** chiedere: ID e orari, conferma segnale, titolo e fonti per ciascun pronto, numero e ragioni dei non pronti e dei revisioni umane, traduzioni/languages, URL della PR, esiti CI/gate/Netlify e problemi di accesso o traduzione. Se la ricerca non riesce a leggere GitHub, la 07:20 ricontrolla i link sul repository; nessun link interno inventato.

**Stati:** `pronto` = `bozza: false`, fatto principale verificato, scheda `verifica` con `dubbi: []`; `non_pronto` = bozza privata con dubbi aperti; `revisione_umana` = bozza privata anche se fonti confermate. Il mero punteggio di fonti non certifica i fatti. Contenuti delicati su persone reali, interviste, recensioni, indiscrezioni, leak, rettifiche e prove soggettive non entrano nel flusso automatico.

**Immagini:** facoltative; con immagine, URL HTTPS, alt, crediti e verifica effettiva dei diritti. Senza diritti chiari, niente immagine (copertina di categoria). **Link interni:** solo pertinenti e verso pagine già pubblicate. Il repository pubblico non deve ricevere bozze private incompiute.

## 4. Controllo delle PR e sicurezza (stato reale)

Il **gate editoriale è solo diagnostico**: un job GitHub verde non significa che la notizia sia vera o sia pronta per il merge. Controllare il **report** per G1–G10 e la natura dei contenuti, non solo la conclusione del job. Le PR tecniche hanno test GitHub + preview Netlify sull'ultimo HEAD SHA, poi merge autorizzato e nuova CI su `main`.

Le protezioni integrate comprendono: sanitizer HTML dopo `marked` (PR #31), gate dry-run (PR #29), immagini opzionali e controllo su natura sensibile (PR #37), controllo del flag esplicito `verifica.revisione_umana` anche su notizie `ufficiale` (PR #40), test SEO per canonical/robots/sitemap (PR #33). La PR #41 ripristina layout immagini usando classi CSS; la PR #43 recupera i video Pirates con `controls` e `video.src` consentito soltanto per protocolli sicuri; la PR #44, su autorizzazione di Gianmarco, ripristina **autoplay soltanto con `muted`**, mantenendo `controls` e bloccando i protocolli non sicuri. Gli altri controlli XSS restano attivi. Il gate non verifica diritti immagini, la verità delle fonti né il segnale salvato nel Progetto privato.

**Aggiornamento auto-merge del 25/11/2026:** Gianmarco ha richiesto espressamente di pubblicare automaticamente le notizie *già pronte* per evitare ritardi come la PR #84 (The Witcher 4). La PR tecnica #85 introduce un workflow privilegiato su `main` che ricontrolla autonomamente ogni nuova PR `contenuti/AAAA-MM-GG` con gate sicuro, soli file Markdown nuovi, build, gate e Netlify Preview verdi sulla stessa SHA, e verifica della pubblicazione reale dopo il merge. **Finché #85 non è integrata, questa funzione NON è attiva.** Una volta integrata, riguarda esclusivamente le PR idonee: qualsiasi codice, bozza, intervista, indiscrezione, rettifica e progetto speciale resta a merge manuale. Kill switch `AUTO_PUBBLICAZIONE=off` nelle variabili Actions. [Procedura e limiti](AUTO-PUBBLICAZIONE-EDITORIALE.md). I requisiti di bot indipendente/protezione `main` restano miglioramenti di sicurezza da completare prima di estendere i casi automatici.

## 5. Registro PR — snapshot GitHub 17/11

**PR aperte: 0** al controllo successivo al merge #46. Ultimo `main` verificato `7ef4128`, CI `44386380609` verde. Il presente aggiornamento documentale genera un commit successivo.

| PR | Intervento verificato | Stato |
|---|---|---|
| #19 | Pagina `/sfondi/` e 3 PNG pixel art | Integrata |
| #20–#26 | Notizie, guida GTA 6, fix CI, sitemap Google News, registro | Integrate |
| #27 | Protocollo di collaborazione e proposta auto-pubblicazione **non attiva** | Integrata |
| #28 | **Solo 48 traduzioni** di 6 articoli già online; 4 bozze escluse prima del merge | Integrata |
| #29–#30 | Gate dry-run e aggiornamento registro | Integrate |
| #31 | Sanitizzazione HTML Markdown | Integrata |
| #32 | 3 articoli: Grammy 2027, Miyamoto Legend Award, DualStation | Integrata |
| #33 | SEO: titoli duplicati, meta-description homepage 9 lingue, test indicizzabilità | Integrata |
| #34–#35 | Percorsi GTA 6/Indie; guide Quiz/Sondaggi 9 lingue | Integrate |
| #36 | Rettifica GTA 6 orario Xbox, 9 lingue, basata sulla fonte ufficiale | Integrata |
| #37 | Gate immagini opzionali/revisione umana | Integrata |
| #38 | Guida redazionale allineata; ID segnale non riutilizzabile e controlli di sincronizzazione | Integrata |
| #39 | Netlify Edge Function filtro in tempo reale degli URL scaduti nella sitemap Google News | Integrata |
| #40 | Gate G3: `verifica.revisione_umana` esplicito non ignorato | Integrata |
| #41 | Hotfix media: ripristino foto Dragone7/IFreddo e screenshot Pirates con CSS senza stili inline, nove lingue | Integrata; verifica visiva live non confermata |
| #43 | Video Pirates: `controls` e sorgente `src` sicura nel sanitizer, test nove lingue e anti-XSS | Integrata; CI `44181472714` verde, prova browser live non confermata |
| #42 | Consolidamento di `COLLABORAZIONE.md` e `STATO-PROGETTO.md` | Integrata |
| #44 | Autoplay muto dei video Pirates con controlli manuali e sanitizzazione sicura, autorizzato espressamente da Gianmarco | Integrata; test GitHub/Netlify Preview verdi; prova browser live pendente |
| #45 | Stato di progetto aggiornato al termine del 17 novembre | Integrata |
| #47 | Articolo GTA 5 The Last Ride, evento fan | Integrata il 18/11, controllo fonti effettuato |
| #48 | Revisione del Last Ride: orari, raduno PS5, fonti e dettagli di partecipazione | Integrata il 18/11 |
| #49 | GTA 6: recensioni e uscita in Nuova Zelanda, articolo urgente | Integrata il 18/11 |
| #46 | 2 articoli (Sony PlayStation Store, Xbox Game Pass) e 40 traduzioni | **Integrata con approvazione di Gianmarco il 18/11**; commit `7ef4128`, CI success, deploy produzione da verificare |

**Conservare la distinzione storica:** nella PR #28 quattro bozze del 17/11 erano presenti nel ramo pubblico e poi rimosse dal diff prima del merge. In seguito **tre** di quelle notizie sono uscite con la #32; **Craig Houston** resta in revisione umana e non va pubblicato automaticamente. La cronologia pubblica della #28 potrebbe ancora esporre i vecchi contenuti: non ripetere l'errore con bozze future.

## 6. SEO, rilascio e misurazione

- **Search Console (18/10–14/11, dati verificati):** 60 clic e 3.492 impressioni, CTR circa 1,72%. Alcune lingue estere portano clic, specie Fortnite. Google ha scansionato ma **non indicizzato** vari articoli campionati; homepage indicizzata. Calo delle impressioni dal 12/11 da approfondire; **non è dimostrata alcuna penalizzazione**.
- **Audit OpenSEO 15/11, campione 50 pagine:** 4 titoli duplicati, 27 segnalazioni di pagine leggere, 37 meta-description brevi. Le correzioni mirate ai template e agli hub sono state integrate; non garantiscono indicizzazione.
- **Nuovo audit OpenSEO 18/11, campione 50 pagine:** 0 titoli duplicati, 8 pagine brevi, 28 meta-description brevi; 817 URL non scansionate per limite del crawl. Non confrontare campioni come se fossero l'intero sito. I dati GSC delle impressioni restano anomali dal 12/11, senza causa dimostrata. Dettagli in `SEO-INDICIZZAZIONE-AUDIT.md`.
- **News sitemap:** PR #25 generazione statica, PR #39 Edge Function che filtra le voci scadute anche senza rebuild. Test GitHub e anteprima Netlify verdi, **ma il comportamento live della funzione Edge e gli header di produzione non sono stati verificati** (ambiente di controllo non raggiunge il dominio). Non inventare una conferma di deploy pubblico.
- **Priorità:** verifica pubblica Netlify/sitemap e **resa reale della pagina Dragone7/Pirates**; primo ciclo 18/11 riuscito fino alla PR #46 e al merge autorizzato (40 traduzioni); verificare il comportamento delle automazioni in casi ripetuti e dopo dati GSC consolidati. Migliorare qualità, originalità, link interni e intenti dei lettori senza aumentare gli articoli indiscriminatamente.

## 7. Regole operative permanenti

1. Prima di ogni lavoro: leggere questo documento, `STATO-PROGETTO.md` e l'eventuale guida specifica; poi **controllare live** branch `main`, PR, commit, CI e preview. I documenti sono snapshot, non una prova di aggiornamento del repository.
2. Nessun push diretto su `main`. PR piccole, un solo obiettivo, e file condivisi annunciati. Se un altro assistente ha modificato `main`, sincronizzare e ripetere i test sull'HEAD corrente. Non forzare branch altrui.
3. Le approvazioni riguardano il contenuto e l'ambito dichiarati. Gianmarco non fa merge manuali. Nessun invio newsletter, modifica segreti, deploy alternativo, aumento costi o abilitazione auto-merge senza consenso.
4. Notizie urgenti e rettifiche: PR separata con verifica fonti e revisione umana; tempi rapidi non eliminano i controlli.
5. A fine sessione aggiornare **questo registro centrale** (PR, decisioni, blocchi, prossima azione). Tenere `STATO-PROGETTO.md` come **breve handoff**, senza copia del registro o informazioni contraddittorie; non eliminare vecchi branch.
6. La produzione Netlify va verificata separatamente dalla CI e dalla Deploy Preview: un merge riuscito non prova da solo che l'articolo sia servito dal dominio.

## 8. Decisioni registrate e prossima sessione

| Data | Decisione approvata | Stato |
|---|---|---|
| 25/11 | Autorizzata auto-pubblicazione delle sole notizie giornaliere verificate, con gate attendibile, build+preview verdi e kill switch (PR #85) | In attesa del merge della PR #85 |
| 16/11 | GitHub fonte persistente del progetto, PR per ogni cambiamento; `COLLABORAZIONE.md` documento principale, `STATO-PROGETTO.md` handoff | In vigore |
| 16/11 | Claude contenuti, ChatGPT SEO/tecnica/audit, Gianmarco responsabile approvazioni; assistenti possono eseguire merge autorizzati | In vigore |
| 16/11 | Una PR editoriale giornaliera; niente bozze private incomplete nel repository pubblico | In vigore |
| 16/11 | Conservare i branch storici fino a successiva decisione | In vigore |
| 17/11 | Avvio controllo editoriale diagnostico, **non auto-merge**. Automatizzare pubblicazione solo dopo requisiti di sicurezza, dry-run e ulteriore approvazione | Proposta non attiva |
| 17/11 | Claude dichiara aggiornato flusso 06:34 → 07:20; 07:47 da disattivare **solo dopo verifica** delle traduzioni nel primo ciclo | Configurato secondo Claude, **collaudo 18/11 pendente** |
| 17/11 | **Gianmarco autorizza l’avvio automatico dei video solo se muti**, con controlli manuali disponibili; nessuna deroga a XSS o avvio con audio | Approvato e integrato in PR #44; CI e preview verdi, browser live da verificare |

**Prossima azione:** il 18 novembre verificare evidenze del ciclo 06:34 → 07:20, classi editoriali, segnale unico, test/preview e traduzioni; poi valutare eventuale PR giornaliera con autorizzazione editoriale di Gianmarco. In parallelo controllare dal vivo sitemap News, risposte HTTP e indicizzazione con strumenti che possano accedere al dominio.

**Ripresa in una nuova chat:** «Riprendiamo Soffia Cartuccia 2.0. Controlla `COLLABORAZIONE.md` e `STATO-PROGETTO.md` in `gbrisiko91/premi-start`; verifica stato GitHub, PR, CI e Netlify prima di agire. Non riaprire attività completate. Prosegui dalla prima priorità aperta senza auto-merge non autorizzato.»


## Aggiornamento 20/11/2026 sera — Instagram e Search Console

**Stato GitHub verificato prima della PR #58:** `main` a `1e3c330c0ad73e0d2eca4b17036c0f9d3d91464a`, PR #55 e #57 integrate, nessuna PR aperta al momento di partenza. La homepage pubblica mostrava i tre articoli del 20/11 e `/sfondi/` mostrava il traguardo 2.500 follower. GitHub Actions sull'ultimo merge #57 era verde; l'endpoint `/api/statistiche-sfondi` non è stato convalidato con una richiesta HTTP diretta, quindi non dichiarare la dashboard collaudata in produzione.

**Nuova [PR #58](https://github.com/gbrisiko91/premi-start/pull/58):** landing `/instagram/` con il regalo dei 2.500 follower in primo piano, tre articoli GTA 6 realmente pubblicati senza doppioni, nuove uscite e rubriche, CSS per mobile e test automatici. Aggiunto un checkpoint SEO a `SEO-INDICIZZAZIONE-AUDIT.md` con dati Search Console verificati il 20/11. Nessun nuovo articolo, modifica a segreti o newsletter. **Il merge della PR #58 richiede autorizzazione del proprietario**; nuova build/preview da ricontrollare sull'ultimo commit, non confondere un job precedente con quello finale.

**SEO:** la Search Console conferma un crollo delle impressioni dal 12/11; la homepage è indicizzata, ma articoli selezionati GTA 6/Fortnite/Worlds sono scoperti o scansionati senza indicizzazione. Su diversi URL scansionati robots e canonical risultano corretti: **nessuna penalizzazione dimostrata**. Prima modificare contenuti e link solo dopo revisione mirata di pagine con domanda reale; vedi report tecnico aggiornato.

**Prossimo passo:** ottenere approvazione della #58 dopo CI/gate/Netlify e valutare in una PR successiva un intervento editoriale mirato sui contenuti con impressioni, coordinando Claude sulle traduzioni. Conservare separati indicatori GSC, clic sui wallpaper e potenziali dati analytics.

## Aggiornamento 22/11/2026 — hub Speciale GTA 6 (PR #61)

**Stato di partenza verificato:** `main` a `4e432eda3e25d9a598563d45bd57847627c14aa0` dopo la pubblicazione autorizzata della PR #60 (3 articoli del 22/11, 24 traduzioni); nessuna PR aperta prima dell'intervento. La homepage pubblica mostrava effettivamente i tre articoli del 22/11 e `/sfondi/` mostrava i download della Missione 5K. L'accesso web automatico a `/instagram/` e `/api/statistiche-sfondi` non è stato conclusivo: **non dichiarare guasti o funzionamento HTTP confermato** senza un controllo dal browser/Netlify.

**Nuova [PR #61](https://github.com/gbrisiko91/premi-start/pull/61):** pagina statica italiana `/speciale-gta-6/` che raccoglie **solo articoli GTA 6 pubblicati** e separa tre guide chiave dagli aggiornamenti, senza duplicati, link inventati o copie di bozze; introduzione editoriale con distinzione fra notizie ufficiali e rumor. Collega l'hub dalla homepage *dopo le ultime notizie*, dalla landing Instagram e dagli articoli italiani taggati GTA 6; include `CollectionPage` / `ItemList` JSON-LD, canonical, sitemap, CSS responsive e test dedicati. Altre lingue **non modificate** per evitare traduzioni mancanti o interfacce non localizzate. Nessuna modifica a contenuti di Claude, chiavi, newsletter, cookie o automazioni.

**Obiettivo:** navigazione più utile e collegamenti interni coerenti; **non** è una correzione dimostrata del calo Google e non garantisce l'indicizzazione. Dopo l'eventuale rilascio controllare HTTP della pagina, link, struttura mobile e Google Search Console. **No auto-merge:** ottenere approvazione esplicita di Gianmarco e controllare build, gate e preview sull'ultimo HEAD.

**Per Claude:** mantenere il tag `gta-6` soltanto sugli articoli pertinenti; la raccolta viene aggiornata automaticamente in fase di build. Non intervenire sul medesimo `build.mjs`/CSS condiviso in una PR concorrente senza coordinamento.


## Aggiornamento 22/11/2026 notte — verifica automatica del deploy (PR #63)

**Stato iniziale:** `main` a `a9a1cebbabf1cdb1e71c1f84038a1f2475c6f5f9` con PR #61 integrata e build riuscita; nessuna PR aperta. L'ispezione Google Search Console del 22/11 conferma 3.436 impressioni/60 clic dal 6 all'11/11 e solo 29 impressioni/1 clic dal 12 al 19/11. Il crollo è globale, la homepage italiana risulta indicizzata e varie pagine recenti non ancora; **causa non determinata, nessuna penalizzazione dimostrata**. Vedi `SEO-INDICIZZAZIONE-AUDIT.md`.

**PR #63:** nuovo manifest pubblico `/stato-deploy.json` (SHA commit e ultime tre URL italiane, senza dati personali); workflow GitHub `Verifica pubblicazione reale Netlify` che, **dopo ogni nuovo push su main**, controlla tramite HTTP il commit realmente distribuito, home, Instagram, sfondi, ultimi articoli, Speciale GTA 6, canonical, robots.txt e sitemap. Nuovi test nella suite; nessuna dipendenza, segreto o integrazione invasiva. Il workflow può risultare rosso in caso di deploy Netlify lento/non aggiornato: è una **diagnostica**, non un auto-rollback; se rosso controllare deploy Netlify e commit prima di cambiare file. Con merge successivo si attiva il workflow, quindi chiedere approvazione esplicita a Gianmarco prima di integrarla.

**Attività successive:** attendere CI/gate/preview sull'HEAD della PR #63; chiedere approvazione rilascio; usare la prima esecuzione post-merge per confermare il sito pubblico. Per il crollo Google verificare anche i rapporti completi *Indicizzazione*, *Statistiche di scansione*, *Azioni manuali* e *Sicurezza* in Search Console; non applicare `noindex`, modifiche canonical o riscritture editoriali indiscriminate. Coordinare Claude per revisioni mirate alle pagine Fortnite che avevano domanda effettiva.

## Aggiornamento 22/11/2026 — descrizioni SEO rubriche (PR successiva alla #65)

**Stato di partenza:** `main` a `33cc154536afa3c439cf5a23ebca54396103acdd`, PR #65 integrata; build e verifica HTTP del deploy entrambe verdi, nessuna PR aperta.

**Nuova PR tecnica:** metadati descrittivi localizzati per quiz, indie, sondaggio, autore e calendario uscite nelle **nove lingue**. Le 45 descrizioni riassumono funzionalità effettivamente presenti, sono distinte per pagina e non alterano H1, copy visibile, articoli o traduzioni di Claude. Test su lunghezza, canonical, robots, lingua e testo HTML; nessuna nuova dipendenza.

**Motivo verificato:** audit OpenSEO del 22/11/2026, limitato a 50 pagine, segnala **27 meta description brevi** prevalentemente su rubriche e profili; in un sottoinsieme segnala 8 pagine quiz/sondaggi come *thin content*. Questa PR risolve solo la descrizione del risultato, **non** aggiunge testo fittizio né cambia indicizzabilità delle pagine thin. Google può ignorare il meta description e formare lo snippet da altre sezioni.

**Attenzione:** il calo GSC dal 12/11 resta senza causa dimostrata. Le modifiche ai meta tag non sono presentate come soluzione al crollo, né garantiscono ranking/index. **Non eseguire merge prima di approvazione esplicita del proprietario**. Claude mantiene proprietà dei contenuti e delle traduzioni degli articoli.

## Aggiornamento 22/11/2026 — rubriche leggibili senza JavaScript (nuova PR)

**Stato iniziale:** PR #66 integrata su `main` commit `56e21dee96b9a70b2b00e5124be89f2083835ea5`; GitHub build e verifica reale HTTP su Netlify entrambe verdi. Nessuna PR aperta all'avvio dell'attività.

**Intervento:** il quiz mostra nell'HTML tre esempi reali dalla banca dati esistente, con risposta e spiegazione dietro elementi `<details>`, senza alterare la domanda quotidiana gestita da `public/quiz.js`. La pagina sondaggi mostra direttamente in HTML domande e opzioni delle settimane passate, già pubblicate e localizzate in nove lingue. `public/sondaggio.js` usa e aggiorna le schede preesistenti con **conteggi effettivi dal backend**, senza ripeterle, e gestisce il cambio della domanda corrente quando la data locale avanza rispetto all'ultima build. In assenza di JavaScript si leggono le scelte storiche, **non** vengono attribuiti numeri di voti inesistenti.

**Vincoli:** non modificare testi editoriali di Claude, dati reali del voto, `netlify/functions/sondaggio.mjs`, privacy, cookies o API. Test HTML delle nove lingue, canonical e robots invariati. L'audit OpenSEO del 22/11 ha segnalato alcune pagine quiz/sondaggi come `thin-content`, ma questo intervento mira all'utilità per i lettori; non costituisce garanzia di superamento delle soglie del crawler o di recupero delle impressioni. Verificare CI/gate/preview sull'ultimo HEAD e chiedere approvazione esplicita prima del merge.

## Revisione mirata 22/11/2026 — Fortnite SV e GTA 6 preload EN (PR editoriale)

**Partenza confermata:** `main` a `6197b8d265c1b5be79cfbd661511a52ca05c4246`, PR #67 integrata; build e verifica HTTP Netlify verdi; zero PR aperte prima dell'intervento. La issue #68 contiene il checkpoint operativo della chat; la issue #50 conserva l'indagine GSC.

**Intervento proposto, da controllare con Claude:** due sole traduzioni, **Fortnite Pirate Shop Token in svedese (SV)** e **GTA 6 preload in inglese (EN)**; nessuna modifica all'originale italiano, altre traduzioni, infrastruttura di deploy o API. Fortnite SV: nuovo angle SEO su probabilità e reperimento, FAQ che distinguono stima community (1/700.000 forzieri) da dati ufficiali **non disponibili**, divieto di compravendita account con fonte Epic. GTA 6 EN: corregge il presente/futuro di date ormai passate (preload 10/11, uscita 19/11), precisa **fino a 212 GB per il preload a seconda del dispositivo**, introduce fonti primarie Rockstar e corregge un link a The Duskbloods verso la versione EN.

**Verifiche primarie (22/11):**
- Rockstar Newswire 3/11: https://www.rockstargames.com/newswire/article/k4ak9okk485712/grand-theft-auto-vi-pre-load-begins-on-november-10
- Rockstar Newswire 10/11: https://www.rockstargames.com/newswire/article/89834o94713o21/pre-load-grand-theft-auto-vi-now
- Rockstar Newswire 19/11: https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available
- Epic Games support: https://www.epicgames.com/help/c-34254770/c-Fortnite_BillingSupport/a14738255?lang=en-US (acquisto/vendita/condivisione di account non consentiti).

**Misurazioni storiche:** GSC 23/10–19/11: Fortnite SV 423 impressioni, 1 clic (CTR 0,24%; posizione media 7,7); GTA 6 preload EN 107 impressioni, 1 clic. Attuale URL Inspection: entrambe `Crawled - currently not indexed`, canonical auto-referenziale. **Non** equiparare il CTR storico con lo stato di indicizzazione attuale e non aspettarsi che cambiare meta tag garantisca il ritorno in Google.

**Processo:** questa PR è una **proposta editoriale per revisione Claude + ChatGPT**, non dà permesso a pubblicare da sola. Verificare correttezza idiomatica svedese/inglese, fonti, link e file; passare `npm test`, gate e Netlify preview. Il proprietario approva il merge **esplicitamente**; poi controllare CI e HTTP produzione. Non sovrapporre altra PR sugli stessi due file senza coordinamento.

## 22/11/2026 — QA collegamenti nelle traduzioni, issue #70

**Evidenza verificata sul repository dopo la PR #69:** due gruppi di articoli tradotti (Fortnite Pirate Shop Token dell'05/11 e GTA 6 preload del 04/11), 16 pagine tradotte complessive, contengono **15 link editoriali verso pagine italiane** nonostante la versione nella lingua del lettore sia già pubblicata. In GTA 6 EN il link era stato corretto nella PR #69; nelle altre sette lingue rimandava ancora a `/articoli/the-duskbloods-rinvio-2027/`. In tutte e otto le traduzioni Fortnite rimandava a `/articoli/itch-io-giochi-ia-eliminati/`. Le traduzioni di entrambi i documenti di destinazione esistono in tutte le otto lingue.

**Intervento tecnico, non riscrittura editoriale:** localizzare in fase di generazione i link `<a href>` del **solo corpo dell'articolo tradotto**, se e soltanto se l'URL italiano identifica una notizia pubblicata e la corrispondente traduzione nella lingua del lettore è anch'essa pubblicata. Se manca, mantenere il link italiano; non toccare gli URL esterni, la nota `tradotto da ...` che collega all'originale, i testi di Claude, gli attributi canonical/hreflang, sitemap o dati strutturati. Test unitari e su 16 pagine generate; evita di correggere manualmente quindici Markdown e previene lo stesso errore in futuri articoli.

**Sul sondaggio FI:** l'ultimo audit del 22/11 conta 132 parole su `/fi/kysely/`, HTTP 200, indicizzabile, presente in sitemap. La pagina mostra già istruzioni, natura non rappresentativa del voto e domande storiche in HTML; è un avvertimento quantitativo `thin-content`, NON una prova di contenuto scorretto o un invito ad aggiungere parole inutili. La prossima domanda prevista per lunedì 23/11 potrà ampliare naturalmente l'archivio statico al successivo build. Revisione linguistica umana del finlandese rimane utile ma non urgente rispetto all'intervento sui link.

**Processo:** nuova PR solo tecnica con build, test, gate e Deploy Preview; il merge richiede approvazione esplicita del proprietario. Claude continua a curare titoli e copy editoriali; segnalarci link in lingua impropria se una destinazione non ha traduzione.


## 26/11/2026 — Prima prova diretta GTA 6 e player YouTube leggero

Gianmarco Buono ha approvato **il 26/11 alle 23:15** il testo originale «GTA 6, le nostre prime impressioni su PS5», registrato su PS5. Pubblicazione in **due PR distinte**, senza interventi diretti a `main`:

- **[PR #87](https://github.com/gbrisiko91/premi-start/pull/87)**: articolo italiano `gta-6-prime-impressioni-ps5` e otto traduzioni (de, en, es, fi, ja, no, ru, sv); integrata in `main` con commit `01bf231f1864c9f7eb3192bd8a9e6ad03d3c1ca2`. Categoria usata: `console`, perché la categoria `recensioni` non è definita. I due video rimangono materiale originale dichiarato dal fondatore; il voto 8,5/10 è **provvisorio**, non una recensione conclusiva né una prova prestazionale misurata in laboratorio. I link interni puntano a notizie già pubblicate.
- **[PR #88](https://github.com/gbrisiko91/premi-start/pull/88)**: player cliccabile (miniatura + tasto play) in `src/video.js`, CSS in `src/stile.css`, mantenimento sicuro di `data-id` e `data-titolo` nella sanificazione, build che carica lo script solo sugli articoli con `.video-yt`, informativa privacy e test. La PR deve completare build/gate/preview **sull'ultimo HEAD** prima del merge.

**Contratto del componente video per futuri articoli:**
`<div class="video-yt" data-id="ID_DI_11_CARATTERI" data-titolo="Titolo"><a href="https://www.youtube.com/watch?v=ID_DI_11_CARATTERI" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/ID_DI_11_CARATTERI/hqdefault.jpg" alt="Descrizione" width="480" height="360" loading="lazy"><span class="video-yt__play" aria-hidden="true"></span></a></div>`. Da mantenere nel corpo Markdown come HTML; **non** aggiungere iframe o script nei contenuti. Il filtro li elimina. Con JavaScript disponibile, il clic carica un iframe `youtube-nocookie.com`; senza JavaScript il link apre YouTube. Il sito **richiede ancora le miniature da i.ytimg.com prima del clic**: non dichiarare zero richieste a Google. La privacy spiega questa distinzione.

Il merge editoriale non autorizza pubblicazioni su Instagram né nuovi invii email agli ospiti di Premi Start. La PR #81 e la PR #83 restano indipendenti e sospese secondo le istruzioni del proprietario.

## 28/11/2026 — Carosello in homepage (issue #92, PR #93) e coordinamento con la PR #81

Il 28/11 Gianmarco Buono ha approvato il carosello di apertura della homepage. Le specifiche sono nella [issue #92](https://github.com/gbrisiko91/premi-start/issues/92).

**Verifica della PR #81 (Premi Start, episodio 0):**
- aperta, `mergeable: clean`, CI verde su `06deefd`, 30 commit indietro rispetto a `main` (`4fa5983`);
- un merge di prova su `main` non dà conflitti;
- in `build.mjs` aggiunge una riga in `home()` dopo `richiamoGta6`, lontana dal blocco eroe.

L'impedimento non è tecnico: mancano l'approvazione specifica del proprietario e la verifica dell'ambito d'uso del consenso di Dragone7 prima della promozione social. Coordinamento pubblicato in [#92](https://github.com/gbrisiko91/premi-start/issues/92#issuecomment-7236438969) e in [#81](https://github.com/gbrisiko91/premi-start/pull/81#issuecomment-7236439144).

**[PR #93](https://github.com/gbrisiko91/premi-start/pull/93), in bozza:**
- branch `funzionalita/home-carosello-notizie`;
- in origine dipendeva da #81 (§2: "non modificare il medesimo file in due PR concorrenti"); la dipendenza è stata superata dalla decisione delle 09:59, descritta sotto;
- file nuovi: `strumenti/carosello-home.mjs`, `public/carosello.js`, `src/carosello.css` (incorporato solo in homepage), `tests/carosello-home.mjs`;
- file modificati: `build.mjs`, limitato a `home()` più l'import e il renderer `caroselloHome`, e `package.json`, che aggiunge il test.

**Regole fissate dal carosello, da conservare:**
- giorni di calendario Europe/Rome (oggi + ieri), senza bozze né date future, ordine del sito, nessun limite;
- se non c'è nulla di recente, le ultime 5 pubblicate;
- il browser riapplica la stessa regola al cambio di data, senza chiamate di rete;
- la prima notizia resta `h1`;
- immagini solo HTTPS o locali, altrimenti la copertina di categoria; una sola immagine `eager`.

Canonical, sitemap, newsletter, workflow e auto-pubblicazione restano invariati.

**Nota emersa nei test, preesistente e non modificata:** il ticker e "Ultime notizie" mostrano anche articoli con data futura. Va valutato separatamente se serve un filtro.

Il rilascio richiede la revisione di ChatGPT e l'approvazione specifica del proprietario. Nessun merge autonomo.

**Decisione del 28/11 (aggiornamento).** Il proprietario non ha autorizzato il merge della #81 e ha confermato il consenso social di Dragone7. Su sua autorizzazione, ChatGPT ha **chiuso temporaneamente la [PR #81](https://github.com/gbrisiko91/premi-start/pull/81) senza merge**, conservando il branch `feat/premi-start-episodio-zero-20261124`. La #81 si potrà riaprire e riallineare a `main` dopo la #93. Nuovo ordine: **#93 per prima**, poi l'eventuale ripresa della #81. La #93 è allineata a `main` (`4fa5983`) senza commit della #81.

**Revisione ChatGPT sulla #93 (HEAD `99d519c`): quattro rilievi, tutti corretti nel commit `183b49b`.**
1. **Accessibilità e fuoco.**
   - Con JS attivo solo la slide visibile è raggiungibile: le altre sono `inert` + `aria-hidden`, con ripiego `tabindex="-1"` dove manca `inert`.
   - Il fuoco da tastiera, anche sul tasto pausa, ferma la rotazione; il fuoco dato dal clic del mouse no, così il clic sulla pausa non si annulla.
   - Al cambio di data, il fuoco su un indicatore rimosso passa all'indicatore attivo.
   - Senza JS restano la fila scorrevole e tutti i link.
2. **Date.**
   - `formatToParts` al posto della stringa `en-CA`, sia nel browser sia nel build.
   - Nel browser il riferimento è il massimo fra giorno del lettore e giorno del build, con limite superiore esplicito.
   - Le regole pure di `public/carosello.js` sono testate direttamente (eseguite con `vm`) e confrontate con il build su 1000 casi casuali, compreso il giorno dopo senza deploy.
3. **URL immagini.** Vengono rifiutati backslash (`/\\host`), spazi, caratteri di controllo, credenziali e origini diverse; il parser URL verifica l'origine dei percorsi locali. Le 149 immagini già presenti nei contenuti passano il filtro.
4. **Clic su desktop.** Il testo sopra l'immagine lascia passare il clic al link dell'immagine; categoria e CTA restano cliccabili. Verificato con immagini locali reali (fixture) su desktop e mobile.

Le date future in ticker e "Ultime" sono un problema preesistente, tracciato a parte nella [issue #94](https://github.com/gbrisiko91/premi-start/issues/94), fuori dalla #93.

Rilascio: la #93 resta in bozza fino alla verifica di ChatGPT sull'ultimo HEAD e all'approvazione specifica del proprietario. Nessun merge autonomo.

## 28/11/2026 sera — Navigation Update (branch `feature/navigation-update`)

Richiesta di Gianmarco Buono dopo il suggerimento di un lettore abituale: homepage ordinata ma con troppe sezioni visibili insieme. Riferimento progettuale: prototipo HTML preparato da ChatGPT. Lavoro di Claude; **revisione tecnica di ChatGPT e approvazione di Gianmarco richieste prima di qualsiasi rilascio. Nessun merge, auto-merge, modifica di `main` o pubblicazione.**

**Partenza verificata:** `main` a `6690e984ddb1d56b3883d0ba6742777358ee4d07` (PR #93 carosello e recensione Swept Under integrate). Dalla sessione di Claude l'API GitHub non era raggiungibile: lo stato delle PR aperte è stato ricostruito dai ref pubblici `refs/pull/*`; **#83** (regolamento Mondiale, solo un file Markdown) risulta ancora non integrata ma non tocca file del Navigation Update. Da ricontrollare su GitHub prima della revisione.

**File condivisi/delicati toccati (segnalazione §2):** `build.mjs` (testata e corpo di `pagina()`, `home()`, rimozione di `bloccoUscite`/`bloccoSondaggio` non più usati), `package.json` (solo il nuovo test), `tests/verifica-build.mjs` (tre asserzioni sul vecchio layout, vedi sotto). Nuovi: `strumenti/navigazione.mjs`, `public/navigazione.js`, `src/navigazione.css`, `tests/navigazione.mjs`. **`src/stile.css` non è modificato**; il nuovo CSS usa solo le sue variabili.

**Menu laterale (tutte le pagine, 9 lingue):** quattro gruppi Esplora, Categorie, Rubriche, Community. Solo percorsi generati dal build o ancore reali della homepage (`#t-ultime`, `#t-digest`, `#checkpoint`, `#t-newsletter`). Speciale GTA 6, Sfondi pixel e Newsletter compaiono solo in italiano, dove esistono. Desktop ≥1100 px: colonna fissa, comprimibile a barra di simboli (etichette accessibili ai lettori di schermo). Sotto 1100 px: pannello con hamburger, velo, Escape, focus intrappolato e restituito, `inert` da chiuso, blocco dello scorrimento. **Senza JavaScript:** su desktop il menu è sempre aperto; su telefono si apre e chiude con ancore `:target`. Lo stato compresso **non** viene salvato (nessun nuovo dato nel browser, informativa privacy invariata). Categorie e link al quiz passano dalla testata al menu.

**Homepage:** da 14 a 5 blocchi: carosello #93 invariato + Hype; 01 Ultime notizie (6) con «In 60 secondi»; 02 Dalla redazione (scoperta indie, ultimo articolo con tag `recensione`, `prime-impressioni`, `intervista` non già mostrato, Speciale GTA 6); 03 Community (quiz, sondaggio, uscite, sfondi + **Checkpoint** completo); newsletter (solo IT). Spostati, non eliminati: calendario con conto alla rovescia → `/uscite/`; modulo del sondaggio → `/sondaggio/`; Retro Corner → `/categoria/retro/`; «Esplora il tuo mondo» → gruppo Categorie; archivio in fondo → `/archivio/`. Ricerca, nove lingue, torna su e Checkpoint invariati.

**Rubriche senza pagina:** *Recensioni* e *Premi Start* non hanno URL in `main` (la pagina Premi Start è nella PR #81 chiusa). Non sono nel menu. Proposta: dopo la ripresa della #81 aggiungere la voce «Premi Start»; per le recensioni, un hub `/recensioni/` costruito dal tag `recensione` come `/indie/`, con decisione editoriale e SEO di ChatGPT (nuovo URL in sitemap). **La #81, se riaperta, va riallineata: il suo `richiamo` dopo `richiamoGta6` in `home()` non esiste più.**

**Test:** suite completa eseguita file per file. Esiti identici a `main` sulla stessa macchina più 8/8 nuovi test (`tests/navigazione.mjs`). In locale `sanitize-html` non era installabile (rete pacchetti disattivata) e il build è stato eseguito con uno stub esterno al repository: i test del sanitizer (`html-sicuro` 6, `media-player-controls` 1, `video-leggero` 1) falliscono **anche su `main`** in quelle condizioni e vanno confermati in CI con il pacchetto reale. Asserzioni adeguate in `verifica-build.mjs`: calendario dopo le notizie (ora: link a `/uscite/`), categorie (ora: voci nel menu con colore), uscite+sondaggio in home (ora: link dalla home + modulo presente in `/sondaggio/`). Prove browser locali (Chrome): 32 controlli su tastiera, focus, ARIA, no-JS, 320–1920 px, reduced motion, carosello, ricerca, Checkpoint, torna su, lingue.

**Invarianti verificati confrontando le due build:** 1.140 pagine con `<head>` identico (canonical, hreflang, robots, title, description, Open Graph) salvo il nuovo foglio di stile; JSON-LD, `sitemap.xml`, `sitemap-news.xml`, `robots.txt`, RSS, `indice-*.json`, `_redirects` e `netlify/dati/*` identici byte per byte; 0 link interni rotti su 76.417.

**Prestazioni homepage IT (Chrome locale, stessi asset, mediana; mobile 4× CPU e rete lenta, 11 esecuzioni alternate):** HTML 68,5 → 44,8 KB (gzip 14,1 → 10,2); nodi DOM 1.147 → 705; richieste 26 → 23; trasferiti 271 → 244 KB; mobile FCP 1.564 → 1.460 ms, LCP 1.900 → 1.764 ms, load 2.231 → 1.980 ms, TBT 18 → 28 ms (entro la variabilità osservata, 0–113 ms); desktop LCP 432 → 376 ms, CLS 0,002 → 0,004.

**Criticità aperte:** (1) CLS residuo del carosello #93: senza JS le slide sono al 92%, all'attivazione al 100%; la nuova pagina si disegna prima e lo spostamento diventa misurabile (0,004). Non corretto per non toccare #93. (2) Deploy Preview, screenshot sul dominio Netlify e CI reale da ottenere dopo il push. (3) Font Fontsource non installabili in locale: misure fatte con font di sistema su entrambe le versioni. (4) Traduzioni nuove da far rileggere a madrelingua, in particolare `fi`, `ja`, `ru`.

### 28/11/2026 notte — Navigation Update, correzioni della prima revisione ChatGPT

ChatGPT ha approvato identità grafica, struttura della homepage, organizzazione del menu, conservazione del carosello #93, impostazione del codice e assenza di dipendenze; il punto di partenza `6690e984` coincide con `main`. Corretti i punti richiesti senza toccare layout, homepage o carosello (contenuto di `<main>` identico in tutte le 1.140 pagine rispetto al commit `9c80ae6`).

1. **Pannello mobile modale:** da aperto ha `role="dialog"` e `aria-modal="true"`; testata, contenuto, piede, link di salto e tasto torna su diventano `inert` e tornano attivi alla chiusura; il velo è `aria-hidden`.
2. **Fuoco:** un'ancora della stessa pagina (es. `/#checkpoint`) chiude il pannello, aggiorna l'indirizzo e porta fuoco e scorrimento sulla sezione (con `scroll-margin` sotto la testata fissa). Attraversando il breakpoint con il pannello aperto, o con il fuoco nel menu, il fuoco torna al pulsante della testata; gestito anche il caso in cui il browser toglie il fuoco a «Chiudi» prima dell'evento del breakpoint (emerso dal test browser).
3. **Senza JavaScript:** «Chiudi» punta a `#menu-apri`, l'hamburger della testata (elemento esistente, una volta per pagina): il pannello si chiude e il fuoco torna a chi lo ha aperto. Eliminato `#menu-chiuso`.
4. **Ancore condizionali:** nuovo `pianoHome()` puro in `strumenti/navigazione.mjs`, usato sia da `home()` sia dal menu; `ancoreHome()` e `filtraAncore()` tolgono «Ultime notizie», «In 60 secondi», «Checkpoint» e «Newsletter» quando la homepage di quella lingua non genera la sezione (0, 1, 5, 7 articoli coperti dai test).
5. **Modalità compressa:** icone SVG a tratto in un unico sprite per pagina, colorate con `var(--c)` (categorie nei colori di `sito.config.mjs`); suggerimento visivo su passaggio del mouse e fuoco da tastiera, chiudibile con Escape; rimossi i `title` duplicati.
6. **Test:** `tests/navigazione.mjs` da 8 a 12 test (ancore con pochi articoli, filtro, chiusura senza JS, icone/sprite/colori, semantica modale); nuovo `tests/navigazione-browser.mjs` (5 test in Chrome reale: modale e `inert`, ancore, breakpoint, suggerimento da tastiera, no-JS), eseguibile con `npm run test:browser`, saltato automaticamente se Playwright manca, quindi **non aggiunge dipendenze né entra in `npm test`**. Nessun test preesistente indebolito.
7. **Recensioni e Premi Start:** approvato il progetto dell'hub `/recensioni/` dal tag `recensione`; da realizzare in una **PR separata successiva**. Premi Start separatamente, coordinandosi con la #81.
8. **Carosello:** non modificato; CLS residuo invariato (0,004).

**Verifiche ripetute:** suite completa identica a `main` più i nuovi test; 0 link interni rotti su 76.417; `<head>`, JSON-LD, sitemap, RSS, robots, indici e dati newsletter identici a `main`. Prestazioni homepage IT (mediane, stesse condizioni): HTML 68,5 → 47,0 KB (gzip 14,1 → 10,9, lo sprite pesa ~0,7 KB compressi), DOM 1.147 → 755 nodi, richieste 26 → 23; mobile LCP 1.708 → 1.676 ms, TBT 6 → 7 ms; desktop LCP 368 → 336 ms.

**Pubblicazione:** dalla sessione Claude l'accesso in scrittura al repository è stato abilitato; branch pubblicato e Draft PR aperta (vedi sotto). La suite con `sanitize-html` reale va verificata **interamente verde in CI** prima del rilascio: in locale il pacchetto non è installabile. PR aperte al controllo: #91 e #83, solo contenuti Markdown, nessun file in comune.

**Stato pubblicato:** branch `feature/navigation-update`, **[Draft PR #96](https://github.com/gbrisiko91/premi-start/pull/96)** (auto-merge non attivo). Sul commit `8ae4244`: workflow «Verify Soffia Cartuccia 2.0» verde con `npm install` reale (77 pacchetti) ed **intera suite `npm test` senza alcun test fallito**, compresi i test di `sanitize-html` e i 12 del menu; «Gate editoriale (dry-run)» verde; [Deploy Preview Netlify](https://deploy-preview-96--cute-bublanina-801681.netlify.app) pubblicata e controllata (menu e sezioni della homepage presenti). Ricontrollare CI e preview sull'ultimo HEAD dopo questo commit documentale. **Prossimo passo:** seconda revisione tecnica di ChatGPT sull'ultimo HEAD, poi eventuale approvazione esplicita di Gianmarco. Nessun merge autonomo.

### 28/11/2026 — feedback mobile del proprietario sulla Deploy Preview #96

Il proprietario approva la direzione grafica, ma richiede due correzioni prima del rilascio: titolo del pannello coerente col marchio e sola X per la chiusura; selettore lingue sovrapposto correttamente agli articoli. ChatGPT ha aggiornato solo il ramo `feature/navigation-update`: titolo visibile **Cartuccia Hub** (identità comune alle nove lingue), X con etichetta accessibile localizzata e target 44×44 CSS px alla dimensione radice standard; testata mobile relativa, livello del selettore aperto sopra il contenuto e sotto il pannello modale, lista lingue con altezza limitata e scorrimento interno. Aggiunti controlli HTML/CSS in CI e prova browser facoltativa su tre viewport; esiti sul nuovo HEAD ancora da verificare. Nessuna modifica a main, nessun merge o pubblicazione in produzione. Il proprietario deve rivedere la Deploy Preview aggiornata e autorizzare esplicitamente il rilascio. Claude: non sovrascrivere questi commit, sincronizzare il branch prima di eventuali altre modifiche.

### 28/11/2026 — hub Recensioni (PR tecnica separata)

Il proprietario ha autorizzato il merge della #96 e ha espressamente sospeso Premi Start in attesa delle risposte dei creator; #81 non integrata. #96 integrata in `08277c8`, verifica produzione ancora da confermare. Nuovo ramo `feature/recensioni-hub`: pagina italiana `/recensioni/` generata soltanto quando esistono articoli pubblicati con tag esatto recensione; menu, richiamo nella sezione Dalla redazione e rimando dagli articoli, CollectionPage/ItemList, canonical e sitemap. Riutilizzo grafica e componenti esistenti, niente punteggi inventati o modifiche editoriali. Swept Under (#95) verificata in main, senza traduzioni: nessun hub estero vuoto. Test aggiunti alla suite navigazione; CI e preview da verificare, merge soltanto con nuova autorizzazione esplicita. Premi Start resta esclusa.

### 29/11/2026 — prima proposta dopo la revisione strategica del sito

**Partenza verificata:** `main` a `fa060034cc291e1631495289f8afbc16703df7e1` (immagini ufficiali, PR #99); workflow Verify `46243366247` e verifica pubblicazione Netlify `46243366292` conclusi con successo. PR aperte al controllo: #91 (Silksong, revisione editoriale manuale) e #83 (bozza Mondiale), senza sovrapposizioni con questi file. Premi Start resta sospesa su decisione del proprietario: la revisione strategica non revoca quella sospensione.

**Proposta sul branch `feat/home-prova-originale-20261129`:** richiamo italiano «Provato da noi» all'ultima recensione già pubblicata, accanto al carosello e prima della classifica Hype; selezione automatica per tag esatto `recensione`, senza bozze, date future o invalide. Il richiamo rimane presente anche quando la recensione rientra nelle notizie del carosello; titolo SEO, categoria e data provengono dal contenuto esistente. La recensione non viene ripetuta anche nelle schede «Dalla redazione». Il carosello, le sue regole e i suoi controlli sono conservati. Nelle nove homepage il link «Tutte le notizie» della classifica Hype ora porta all'archivio della lingua corrente. La pagina sfondi distingue il regalo originario dei 2.500 dal traguardo dei 3.000 già raggiunto; il Mondiale rimanda agli aggiornamenti Instagram senza inventare date, risultati o premi.

**File condivisi segnalati prima della PR:** `build.mjs`, `strumenti/navigazione.mjs`, `src/navigazione.css`; inoltre `content/pagine/it/sfondi.md`, `tests/navigazione.mjs` e questo registro. Nessun nuovo articolo, modifica alla cadenza editoriale, attivazione di tracciamenti o invio newsletter.

**Verifiche locali:** `GITHUB_REPOSITORY=gbrisiko91/premi-start npm test` superato con le dipendenze reali (incluso `sanitize-html`, nessuno stub); nuovi controlli sulla selezione della recensione e sui collegamenti nelle nove lingue. Confronto della build: `<head>` della homepage, sitemap ordinaria e News, robots, RSS e indice italiano identici alla base. CI e resa grafica della Deploy Preview da verificare sull'ultimo HEAD prima di proporre il rilascio. **Questa proposta richiede approvazione specifica del proprietario prima del merge; nessuna pubblicazione autorizzata da questo aggiornamento del registro.**

**PR aperta:** [#100](https://github.com/gbrisiko91/premi-start/pull/100), inizialmente in bozza, con [Deploy Preview Netlify](https://deploy-preview-100--cute-bublanina-801681.netlify.app/). Primo controllo desktop: scheda visibile accanto alle notizie e stabile al cambio di slide, nessuno scorrimento orizzontale. Il titolo della scheda diventa un collegamento a blocco con area minima di 44 px: anche lo spazio fra le righe deve aprire la recensione. Ultimi controlli remoti e prova del collegamento da completare sul commit di questa correzione; approvazione del proprietario ancora necessaria.

### 29/11/2026 — tutela immagini: PR tecnica W1 e G11

Autorizzazione esplicita del proprietario: Claude può inviare richiesta a Take-Two, predisporre PR di bonifica Rockstar e aggiornare guida e attività 06:34. ChatGPT implementa i controlli in ramo separato `feature/diritti-immagini-gate` (base `472ab964`). Nessun merge senza approvazione; #101 sospesa; Premi Start sospesa. File condivisi riservati a ChatGPT per questa PR: `strumenti/gate-pubblicazione.mjs`, `strumenti/auto-pubblicazione-editoriale.mjs`, `tests/gate-pubblicazione.mjs`, nuovo modulo/registro tecnico `strumenti/diritti-immagini*`. Claude non modifichi questi file e si coordini sul registro COLLABORAZIONE.

W1 è separato da problemi e non modifica la candidatura. G7 era già occupato dalle parole chiave duplicate; **G11** richiede, per nuovi articoli italiani con immagine, un riferimento `autorizzazione_immagine` a un permesso attivo nel registro tecnico, valido per gli URL esatti (riserva inclusa), sito/anteprime e nove lingue. Il registro parte vuoto: nessun consenso presunto. Prove originali e dati personali rimangono nel registro redazionale privato; qui solo riferimenti opachi e metadati minimi. G6 e blocchi esistenti invariati; nessuna scansione automatica retroattiva o modifica alle immagini pubblicate, nessun cambio di workflow, kill switch o cadenza. Il gate non certifica diritti né veridicità. Il processo privilegiato legge esclusivamente il registro della propria copia fidata di main e riporta W1 nel riepilogo. Attivazione solo dopo revisione e approvazione del proprietario.

### 02/12/2026 — SC-BCP-01-C: chiusura lacuna G11

Revisione del proprietario autorizzata per modifica e test delle PR #102 e #103, non per merge. Il gate usa Marked anche per individuare immagini nel corpo di originali e traduzioni, comprese immagini a riferimento e poster HTML. Questi contenuti richiedono revisione manuale; il registro resta vuoto e limitato alle copertine. Nessuna modifica al workflow o a variabili Actions.
