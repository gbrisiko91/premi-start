import { test } from "node:test";
import assert from "node:assert/strict";
import { leggiCambiamenti, valutaCambiamenti } from "../strumenti/gate-pubblicazione.mjs";

const art = "content/articoli/2026-11-17-test.md";
const base = `---
titolo: "Un aggiornamento rilevante sulla nuova console"
titolo_seo: "Nuova console: tutti i dettagli"
sommario: "La nuova console viene presentata ufficialmente, con informazioni confermate sulle principali novità e sui dettagli della disponibilità in Europa."
parola_chiave: "nuova console"
data: 2026-11-17
categoria: console
bozza: false
immagine: "https://example.com/immagine.png"
alt_immagine: "Console in primo piano"
crediti_immagine: "Immagine: produttore"
autorizzazione_immagine: "test-001"
fonti:
  - titolo: "Comunicato"
    url: "https://example.com/news"
verifica:
  stato: verificata
  natura: ufficiale
  fonti_primarie: 1
  dubbi: []
---
Il produttore ha comunicato la novità sul proprio sito ufficiale.
`;
const permesso = { id:"test-001", stato:"attiva", titolare:"Produttore di prova", evidenza:"TEST-ONLY", data:"2026-11-01", scadenza:"2026-12-31", ambiti:["sito","anteprime"], lingue:["it","en","de","es","no","sv","fi","ja","ru"], asset:["https://example.com/immagine.png","https://example.com/riserva.png"] };
const opts = (sources, today="2026-11-17", autorizzazioni=[permesso]) => ({ oggi: today, autorizzazioni, leggi: file => sources[file], esiste: file => file.startsWith("content/articoli/") });
test("legge la lista git name-status", () => {
  assert.deepEqual(leggiCambiamenti("A\tcontent/articoli/a.md\nM\tbuild.mjs\n"), [{stato:"A",file:"content/articoli/a.md"},{stato:"M",file:"build.mjs"}]);
});
test("gate di prova: rileva articolo verificato senza abilitare auto-merge", () => {
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:base}));
  assert.equal(r.autoMergeAbilitato,false);
  assert.equal(r.candidata,true, JSON.stringify(r.problemi));
});
test("blocca bozze e note editoriali", () => {
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:base.replace("bozza: false","bozza: true")+"\n<!-- TODO -->"}));
  assert.ok(r.problemi.some(p=>p.controllo==="G1"));
  assert.ok(r.problemi.some(p=>p.controllo==="G4"));
});
test("blocca HTML grezzo e tema sensibile", () => {
  const testo=base.replace('Un aggiornamento rilevante sulla nuova console','Licenziato dirigente della nuova console').concat('\n<img src=x onerror=alert(1)>');
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo}));
  assert.ok(r.problemi.some(p=>p.controllo==="G3"));
  assert.ok(r.problemi.some(p=>p.controllo==="G8"));
});
test("non propone auto-merge di file modificati o file tecnici", () => {
  const r=valutaCambiamenti([{stato:"M",file:art},{stato:"A",file:"build.mjs"}],opts({[art]:base}));
  assert.ok(r.problemi.filter(p=>p.controllo==="S3").length>=2);
});
test("traduzione richiede originale", () => {
  const f="content/traduzioni/en/2026-11-17-other.md";
  const r=valutaCambiamenti([{stato:"A",file:f}],{
    oggi:"2026-11-17",leggi:()=> "---\ntitolo: \"Other\"\nslug: \"other\"\n---\nTesto\n",esiste:()=>false,
  });
  assert.ok(r.problemi.some(p=>p.controllo==="G10"));
});


test("senza immagine la verifica meccanica non segnala G6", () => {
  const testo = base.replace(/^immagine:.*\nalt_immagine:.*\ncrediti_immagine:.*\nautorizzazione_immagine:.*\n/m, "");
  const r = valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo}));
  assert.equal(r.candidata,true,JSON.stringify(r.problemi));
});
test("immagini senza diritti descritti o con URL insicuri sono segnalate", () => {
  for (const testo of [
    base.replace(/^crediti_immagine:.*\n/m, ""),
    base.replace("https://example.com/immagine.png","http://example.com/immagine.png"),
    base.replace(/^immagine:.*\n/m, ""),
    base.replace("alt_immagine:",'immagine_riserva: "javascript:alert(1)"\nalt_immagine:')
  ]) {
    const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo}));
    assert.ok(r.problemi.some(p=>p.controllo==="G6"));
  }
});
test("interviste, recensioni e indiscrezioni sempre a revisione umana", () => {
  for (const natura of ["intervista","recensione","indiscrezione"]) {
    const testo=base.replace("natura: ufficiale", "natura: "+natura);
    const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo}));
    assert.ok(r.problemi.some(p=>p.controllo==="G3"),natura);
    assert.equal(r.autoMergeAbilitato,false);
  }
});

test("il campo verifica.revisione_umana prevale anche su natura ufficiale", () => {
  for (const flag of ['"Richiede consenso redazionale"', "true"]) {
    const testo = base.replace("  natura: ufficiale", "  natura: ufficiale\n  revisione_umana: " + flag);
    const r = valutaCambiamenti([{ stato: "A", file: art }], opts({ [art]: testo }));
    assert.equal(r.autoMergeAbilitato, false);
    assert.equal(r.candidata, false);
    assert.ok(r.problemi.some(p => p.controllo === "G3"), "Flag ignorato: " + flag);
  }
});
test("revisione_umana vuota non genera falsi positivi G3", () => {
  const testo = base.replace("  natura: ufficiale", '  natura: ufficiale\n  revisione_umana: ""');
  const r = valutaCambiamenti([{ stato: "A", file: art }], opts({ [art]: testo }));
  assert.ok(!r.problemi.some(p => p.controllo === "G3"), JSON.stringify(r.problemi));
  assert.equal(r.candidata, true, JSON.stringify(r.problemi));
});

test("W1: articolo pronto senza immagine, candidatura invariata", () => {
  const testo=base.replace(/^(?:immagine|alt_immagine|crediti_immagine|autorizzazione_immagine):.*\n/gm,"");
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo},undefined,[]));
  assert.equal(r.candidata,true);
  assert.deepEqual(r.avvisi.map(a=>a.controllo),["W1"]);
  const bozza=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo.replace("bozza: false","bozza: true")}));
  assert.equal(bozza.candidata,false);
  assert.equal(bozza.avvisi.length,0);
});
test("G11: riferimento mancante, sconosciuto, scaduto, revocato, futuro, scope o asset non autorizzato", () => {
  const casi=[
    [base.replace(/^autorizzazione_immagine:.*\n/m,""),[permesso]],
    [base,[]],
    [base,[{...permesso,scadenza:"2026-11-16"}]],
    [base,[{...permesso,stato:"revocata"}]],
    [base,[{...permesso,data:"2026-11-18"}]],
    [base,[{...permesso,ambiti:["sito"]}]],
    [base,[{...permesso,lingue:["it"]}]],
    [base,[{...permesso,asset:["https://example.com/altro.png"]}]],
    [base,[{...permesso,evidenza:""}]],
    [base,[permesso,permesso]],
    [base.replace("alt_immagine:",'immagine_riserva: "https://example.com/estranea.png"\nalt_immagine:'),[permesso]]
  ];
  for (const [testo,registro] of casi) {
    const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo},undefined,registro));
    assert.equal(r.candidata,false,JSON.stringify(r));
    assert.ok(r.problemi.some(p=>p.controllo==="G11"),JSON.stringify(r));
  }
});
test("G11: autorizzazione valida anche per la riserva; G6 non viene indebolito", () => {
  const testo=base.replace("alt_immagine:",'immagine_riserva: "https://example.com/riserva.png"\nalt_immagine:');
  assert.equal(valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo})).candidata,true);
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo.replace(/^crediti_immagine:.*\n/m,"")}));
  assert.ok(r.problemi.some(p=>p.controllo==="G6"));
});
test("G11: riferimento residuo senza immagine e date impossibili", () => {
  const testo=base.replace(/^(?:immagine|alt_immagine|crediti_immagine):.*\n/gm,"");
  assert.ok(valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo})).problemi.some(p=>p.controllo==="G11"));
  assert.ok(valutaCambiamenti([{stato:"A",file:art}],opts({[art]:base},undefined,[{...permesso,scadenza:"2026-11-31"}])).problemi.some(p=>p.controllo==="G11"));
});

test("G11: immagini nel corpo di originali e traduzioni richiedono revisione manuale", () => {
  const trad = "content/traduzioni/en/2026-11-17-test.md";
  const tradBase = '---\ntitolo: "Test"\nslug: "test"\n---\nTesto normale.\n';
  const immagini = [
    "![Foto](https://example.com/estranea.png)",
    "![Foto][foto]\n\n[foto]: https://example.com/estranea.png",
    "![foto][]\n\n[foto]: https://example.com/estranea.png",
    "![foto]\n\n[foto]: https://example.com/estranea.png",
    "[![Foto](https://example.com/estranea.png)](https://example.com)",
    "> ![Foto](https://example.com/estranea.png)",
    '<IMG SRC="https://example.com/estranea.png">',
    '<picture><source srcset="https://example.com/estranea.png"><img src="https://example.com/estranea.png"></picture>',
    '<video\n poster="https://example.com/estranea.png" controls></video>',
    "![Foto](https://example.com/immagine.png)"
  ];
  for (const corpo of immagini) {
    for (const [file,source] of [[art,base],[trad,tradBase]]) {
      const r=valutaCambiamenti([{stato:"A",file}],opts({[file]:source+"\n"+corpo}));
      assert.equal(r.candidata,false,corpo);
      assert.ok(r.problemi.some(p=>p.controllo==="G11" && p.file===file),corpo);
    }
  }
});
test("G11: link ordinari ed esempi di Markdown in codice non bloccano", () => {
  const testo=base.replace(/^(?:immagine|alt_immagine|crediti_immagine|autorizzazione_immagine):.*\n/gm,"");
  const corpo="\n[Link](https://example.com/foto.png)\n\n`![Esempio](foto.png)`\n\n```md\n![Esempio](foto.png)\n```\n";
  const r=valutaCambiamenti([{stato:"A",file:art}],opts({[art]:testo+corpo},undefined,[]));
  assert.equal(r.candidata,true,JSON.stringify(r.problemi));
  assert.deepEqual(r.avvisi.map(x=>x.controllo),["W1"]);
});
