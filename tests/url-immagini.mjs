import test from "node:test";
import assert from "node:assert/strict";
import { srcLocale } from "../strumenti/url-immagini.mjs";

const SITO = "https://soffiacartuccia.it";

test("URL https del sito diventa percorso locale", () => {
  assert.equal(srcLocale("https://soffiacartuccia.it/img/articoli/x/a.webp", SITO), "/img/articoli/x/a.webp");
  assert.equal(srcLocale("https://soffiacartuccia.it/img/a.jpg", SITO + "/"), "/img/a.jpg");
});

test("percorsi relativi, altri domini e valori vuoti restano invariati", () => {
  assert.equal(srcLocale("/img/articoli/x/a.webp", SITO), "/img/articoli/x/a.webp");
  assert.equal(srcLocale("https://i.ytimg.com/vi/x/hqdefault.jpg", SITO), "https://i.ytimg.com/vi/x/hqdefault.jpg");
  assert.equal(srcLocale("https://soffiacartuccia.it.example.com/a.webp", SITO), "https://soffiacartuccia.it.example.com/a.webp");
  assert.equal(srcLocale("", SITO), "");
  assert.equal(srcLocale(undefined, SITO), undefined);
});

test("origine non valida: nessuna riscrittura", () => {
  assert.equal(srcLocale("https://soffiacartuccia.it/a.webp", ""), "https://soffiacartuccia.it/a.webp");
  assert.equal(srcLocale("https://soffiacartuccia.it/a.webp", "javascript:"), "https://soffiacartuccia.it/a.webp");
});
