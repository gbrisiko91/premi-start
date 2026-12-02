# Registro tecnico immagini

Il registro JSON `diritti-immagini.json` è inizialmente vuoto. Inserire voci solo mediante PR tecnica revisionata dopo verifica redazionale del permesso. Non inserire email, dati personali o documenti privati. Il documento originale e le condizioni dettagliate restano nel registro privato; `evidenza` contiene un riferimento opaco.

Campi obbligatori per una voce: `id` univoco (minuscolo/trattini), `stato` ("attiva" o "revocata"), `titolare`, `evidenza`, `data` ISO, `scadenza` ISO oppure null soltanto se senza scadenza documentata, `ambiti` (sito, anteprime; social soltanto se autorizzato), `lingue` (tutte le nove per pubblicazione automatica: it, en, de, es, no, sv, fi, ja, ru), `asset` (URL esatti autorizzati, inclusa riserva). Se le condizioni sono più ristrette, non aggiungere la voce per il rilascio automatico; revisione manuale. La corrispondenza non sostituisce verifica della pertinenza, attribuzione, condizioni di licenza e diritti.

Front matter: `autorizzazione_immagine: "id-registrato"` (solo con immagine). Senza immagine né metadati residui: W1 non bloccante per articolo altrimenti pronto. G11 blocca candidatura se l'immagine non è autorizzata nel registro; G6 continua a controllare URL, alt e crediti. I codici sono diagnostici e non approvano il merge. Le traduzioni ereditano le immagini del corrispondente originale; il controllo è sui nuovi originali, non un audit retroattivo del sito. Il registro non copre automaticamente i social: verificare separatamente l'ambito.

Non modificare il registro tramite PR editoriali: il processo privilegiato usa il codice e registro fidati di main. Le PR tecniche richiedono approvazione umana.

**Immagini nel corpo:** il registro tecnico in questa versione copre le copertine, non le immagini nel testo. G11 richiede revisione manuale per immagini Markdown (anche a riferimento e annidate), HTML visivo e poster video nel corpo di nuovi originali e traduzioni. Un URL registrato come copertina non abilita automaticamente l'uso nel corpo. Il controllo usa il parser Markdown della build; non è un audit retroattivo né sostituisce la verifica dei diritti prima di un merge manuale.
