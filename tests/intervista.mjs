// SC-PANT-TECH-03 · Test della struttura speciale delle interviste.
import { test } from "node:test";
import assert from "node:assert/strict";
import { strutturaIntervista } from "../strumenti/intervista.mjs";

const HTML = [
  "<p><em>Sottotitolo</em></p>",
  "<h2>Introduzione</h2>",
  "<p>Testo redazionale.</p>",
  "<h2>Prima parte</h2>",
  "<p><strong>01. Come è iniziato?</strong></p>",
  "<p>Volevo provare una nuova tecnica, e così è stato.</p>",
  "<p><strong>02. E poi?</strong></p>",
  '<p>Poi è arrivato il resto.</p><figure class="immagine-testo"><img src="/img/a.jpeg" alt="A"><figcaption>Didascalia</figcaption></figure>',
  "<h2>Dopo l’intervista</h2>",
  "<p>Chiusura redazionale.</p>",
  "<p>«Il lavoro è terminato».</p>",
].join("\n");

const FM = {
  formato: "intervista",
  intervista: {
    intervistato: "Autore Esempio",
    indice: ["L’inizio", "Il seguito"],
    citazioni: [{ risposta: 1, testo: "Volevo provare una nuova tecnica" }],
  },
};

test("senza formato: intervista l'HTML resta identico", () => {
  assert.equal(strutturaIntervista(HTML, {}), HTML);
  assert.equal(strutturaIntervista(HTML, { formato: "notizia" }), HTML);
  assert.equal(strutturaIntervista(HTML, undefined), HTML);
});

test("domande, sottotitoli e indice hanno ancore stabili e risolte", () => {
  const out = strutturaIntervista(HTML, FM, { lingua: "it", file: "prova.md" });
  assert.match(out, /<h3 class="intervista-domanda" id="q01"><span class="intervista-num">01\.<\/span> Come è iniziato\?<\/h3>/);
  assert.match(out, /<h2 id="sezione-1">Introduzione<\/h2>/);
  assert.match(out, /<h2 id="sezione-3">Dopo l’intervista<\/h2>/);
  const ids = [...out.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, "id duplicati");
  for (const [, dest] of out.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(dest), `ancora senza destinazione: #${dest}`);
  // L'indice precede la prima parte con domande, non l'introduzione.
  assert.ok(out.indexOf('id="intervista-indice"') > out.indexOf('id="sezione-1"'));
  assert.ok(out.indexOf('id="intervista-indice"') < out.indexOf('id="sezione-2"'));
  assert.match(out, /<a href="#q02"><span class="intervista-indice-num">02<\/span> Il seguito<\/a>/);
  assert.match(out, /<a class="intervista-indice-parte" href="#sezione-3">Dopo l’intervista<\/a>/);
});

test("nessuna parola dell'intervista viene cambiata", () => {
  const out = strutturaIntervista(HTML, FM)
    .replace(/<nav class="intervista-indice"[\s\S]*?<\/nav>/, "")
    .replace(/<p class="intervista-torna">[\s\S]*?<\/p>/g, "")
    .replace(/<figure class="intervista-citazione">[\s\S]*?<\/figure>/g, "");
  const parole = (h) => h.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean);
  assert.deepEqual(parole(out), parole(HTML));
});

test("«Torna all'indice» dopo ogni risposta e citazione dopo la risposta giusta", () => {
  const out = strutturaIntervista(HTML, FM);
  assert.equal(out.split('class="intervista-torna"').length - 1, 2);
  const cit = out.indexOf('class="intervista-citazione"');
  assert.ok(cit > out.indexOf('id="q01"') && cit < out.indexOf('id="q02"'));
  assert.match(out, /<blockquote><p>«Volevo provare una nuova tecnica»<\/p><\/blockquote><figcaption>Autore Esempio, risposta 01<\/figcaption>/);
});

test("le figure restano intere e la citazione finale ha la sua classe", () => {
  const out = strutturaIntervista(HTML, FM);
  assert.match(out, /<figure class="immagine-testo immagine-documento">/);
  assert.match(out, /<p class="intervista-chiusura">«Il lavoro è terminato».<\/p>$/);
});

test("etichette e virgolette nella lingua della traduzione", () => {
  const out = strutturaIntervista(HTML, FM, { lingua: "de" });
  assert.match(out, /aria-label="Inhalt des Interviews"/);
  assert.match(out, />Zurück zum Inhalt</);
  assert.match(out, /„Volevo provare una nuova tecnica“/);
  assert.match(out, /Autore Esempio, Antwort 01/);
});

test("una citazione che non compare alla lettera blocca il build", () => {
  const fm = { ...FM, intervista: { ...FM.intervista, citazioni: [{ risposta: 1, testo: "Volevo provare una tecnica nuova" }] } };
  assert.throws(() => strutturaIntervista(HTML, fm, { file: "prova.md" }), /non compare alla lettera nella risposta 01/);
  const fm2 = { ...FM, intervista: { ...FM.intervista, citazioni: [{ risposta: 2, testo: "Volevo provare una nuova tecnica" }] } };
  assert.throws(() => strutturaIntervista(HTML, fm2), /risposta 02/);
  const fm3 = { ...FM, intervista: { ...FM.intervista, citazioni: [{ risposta: 9, testo: "x" }] } };
  assert.throws(() => strutturaIntervista(HTML, fm3), /non esiste/);
});

test("numerazione e indice incoerenti bloccano il build", () => {
  assert.throws(() => strutturaIntervista(HTML.replace("02. E poi?", "03. E poi?"), FM), /non consecutive/);
  assert.throws(() => strutturaIntervista(HTML, { ...FM, intervista: { ...FM.intervista, indice: ["solo una"] } }), /1 voci per 2 domande/);
  assert.throws(() => strutturaIntervista("<p>Niente domande</p>", FM), /nessuna domanda/);
});

test("i testi del front matter vengono sempre codificati", () => {
  const fm = { ...FM, intervista: { ...FM.intervista, intervistato: "<b>X</b>", indice: ['<img src=x onerror="a">', "ok"] } };
  const out = strutturaIntervista(HTML, fm);
  assert.ok(!out.includes("<img src=x"));
  assert.ok(!out.includes("<b>X</b>"));
  assert.match(out, /&lt;img src=x onerror=&quot;a&quot;&gt;/);
});
