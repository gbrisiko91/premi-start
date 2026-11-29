// Registro tecnico dei soli permessi verificati dal responsabile editoriale.
// Non include messaggi privati, recapiti o documenti. Il gate non certifica i diritti.
import fs from "node:fs";
const LINGUE = ["it","en","de","es","no","sv","fi","ja","ru"];
export const registroImmagini = JSON.parse(fs.readFileSync(new URL("./diritti-immagini.json", import.meta.url), "utf8"));
if (!Array.isArray(registroImmagini)) throw Error("Registro immagini non valido");
const testo = v => typeof v === "string" && v.trim().length > 0;
const dataValida = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v;
export function verificaAutorizzazioneImmagine(m, registro, oggi) {
  const immagine = String(m.immagine ?? "").trim();
  const riserva = String(m.immagine_riserva ?? "").trim();
  const id = m.autorizzazione_immagine;
  if (!immagine) return id !== undefined && id !== null && id !== "" ? "Rimuovere il riferimento al permesso in assenza di immagine" : "";
  if (!testo(id) || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) return "Immagine senza identificativo di autorizzazione valido";
  const voci = Array.isArray(registro) ? registro.filter(p=>p?.id===id) : [];
  if (voci.length !== 1) return "Autorizzazione assente o duplicata nel registro";
  const p = voci[0];
  if (p.stato !== "attiva" || !testo(p.titolare) || !testo(p.evidenza) || !dataValida(oggi) || !dataValida(p.data) || p.data > oggi || (p.scadenza !== null && (!dataValida(p.scadenza) || p.scadenza < oggi || p.scadenza < p.data))) return "Autorizzazione non attiva, non documentata o fuori validità";
  if (!Array.isArray(p.ambiti) || !["sito","anteprime"].every(a=>p.ambiti.includes(a)) || !Array.isArray(p.lingue) || !LINGUE.every(l=>p.lingue.includes(l))) return "Autorizzazione non estesa a sito, anteprime e nove lingue";
  if (!Array.isArray(p.asset) || !p.asset.includes(immagine) || (riserva && !p.asset.includes(riserva))) return "URL principale o di riserva non incluso nell'autorizzazione";
  return "";
}
