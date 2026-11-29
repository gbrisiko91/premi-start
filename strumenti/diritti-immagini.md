# Registro tecnico immagini

Il registro JSON `diritti-immagini.json` è inizialmente vuoto. Inserire voci solo mediante PR tecnica revisionata dopo verifica redazionale del permesso. Non inserire email, dati personali o documenti privati. Il documento originale e le condizioni dettagliate restano nel registro privato; `evidenza` contiene un riferimento opaco.

Campi obbligatori per una voce: `id` univoco (minuscolo/trattini), `stato` ("attiva" o "revocata"), `titolare`, `evidenza`, `data` ISO, `scadenza` ISO oppure null soltanto se senza scadenza documentata, `ambiti` (sito, anteprime; social soltanto se autorizzato), `lingue` (tutte le nove per pubblicazione automatica: it, en, de, es, no, sv, fi, ja, ru), `asset` (URL esatti autorizzati, inclusa riserva). Se le condizioni sono più ristrette, non aggiungere la voce per il rilascio automatico; revisione manuale. La corrispondenza non sostituisce verifica della pertinenza, attribuzione, condizioni di licenza e diritti.

Front matter: `autorizzazione_immagine: "id-registrato"` (solo con immagine). Senza immagine né metadati residui: W1 non bloccante per articolo altrimenti pronto. G11 blocca candidatura se l'immagine non è autorizzata nel registro; G6 continua a controllare URL, alt e crediti. I codici sono diagnostici e non approvano il merge. Le traduzioni ereditano le immagini del corrispondente originale; il controllo è sui nuovi originali, non un audit retroattivo del sito. Il registro non copre automaticamente i social: verificare separatamente l'ambito.

Non modificare il registro tramite PR editoriali: il processo privilegiato usa il codice e registro fidati di main. Le PR tecniche richiedono approvazione umana.
