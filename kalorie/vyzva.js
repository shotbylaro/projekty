// 90denní výzva: den, cesta, série týdnů, silový test, rekordy a odznaky. Všechno se počítá z uložených tréninků.
import { START, PLAN, pondeli } from './trenink.js';

export const DELKA = 90;
export const TESTY = [1, 30, 60, 90];
// [název v záznamu, popisek pole]
export const CVIKY_TESTU = [['Test: kliky', 'Kliky na jeden zátah'], ['Test: dřepy za minutu', 'Dřepy za 1 minutu'], ['Test: plank (s)', 'Plank v sekundách'], ['Test: shyby', 'Shyby (když máš kde)']];

const posun = (datum, o) => { const d = new Date(datum + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + o); return d.toISOString().slice(0, 10); };
const razeni = (a, b) => (a.datum + a.id).localeCompare(b.datum + b.id);
const hotove = (treninky) => (treninky || []).filter((t) => t.hotovo && t.cviky.length).sort(razeni);
const odcvicene = (treninky) => hotove(treninky).filter((t) => PLAN[t.typ]);

export const datumDne = (n) => posun(START, n - 1);
// 0 = ještě nezačala, jinak pořadí dne (i přes 90)
export const denVyzvy = (dnes) => (dnes < START ? 0 : Math.round((Date.parse(dnes) - Date.parse(START)) / 864e5) + 1);

export function cesta(treninky, vahy, dnes) {
  return Array.from({ length: DELKA }, (_, i) => {
    const datum = datumDne(i + 1), t = hotove(treninky).filter((x) => x.datum === datum);
    return { n: i + 1, datum, typ: t.map((x) => x.typ).join(''), kg: vahy.find((v) => v.datum === datum)?.kg ?? null, dnes: datum === dnes, bylo: datum < dnes };
  });
}

// váha na začátku výzvy (poslední před startem, jinak první potom) a změna k poslední
export function zmenaVahy(vahy) {
  const v = [...vahy].sort((a, b) => a.datum.localeCompare(b.datum));
  const start = v.filter((x) => x.datum <= START).at(-1) || v[0];
  return start ? { start: start.kg, rozdil: Math.round((v.at(-1).kg - start.kg) * 10) / 10 } : null;
}

// kolik týdnů po sobě vyšel počet tréninků; rozdělaný týden sérii nepřeruší
export function tydnyVRade(treninky, cilDni, dnes) {
  const pocty = new Map();
  for (const t of odcvicene(treninky)) pocty.set(pondeli(t.datum), (pocty.get(pondeli(t.datum)) || 0) + 1);
  const splnen = (p) => (pocty.get(p) || 0) >= cilDni;
  let p = pondeli(dnes), n = splnen(p) ? 1 : 0;
  while (splnen((p = posun(p, -7)))) n++;
  return n;
}

// nejvyšší test, na který už přišel den a ještě není hotový; null = nic nečeká
export function cekaTest(treninky, dnes) {
  const testy = hotove(treninky).filter((t) => t.typ === 'T');
  const m = TESTY.filter((x) => x <= Math.max(1, denVyzvy(dnes))).at(-1);
  // test jde udělat i o tři dny dřív
  return testy.some((t) => m === 1 || t.datum >= posun(datumDne(m), -3)) ? null : m;
}

const lepsi = (a, b) => (a.kg || 0) - (b.kg || 0) || a.op - b.op;
const nejlepsi = (serie) => serie.filter((s) => s.ok).sort(lepsi).at(-1);

// cviky z tréninku t, ve kterých padlo víc než kdykoli předtím
export function rekordy(treninky, t) {
  const drive = hotove(treninky).filter((x) => x.id !== t.id && razeni(x, t) < 0);
  return t.cviky.flatMap((c) => {
    const ted = nejlepsi(c.s), pred = nejlepsi(drive.flatMap((x) => x.cviky.filter((y) => y.n === c.n).flatMap((y) => y.s)));
    return ted && pred && lepsi(ted, pred) > 0 ? [{ n: c.n, ...ted }] : [];
  });
}

export function historieCviku(treninky, nazev) {
  return hotove(treninky).flatMap((t) => {
    const s = t.cviky.find((c) => c.n === nazev)?.s.filter((x) => x.ok) || [];
    return s.length ? [{ datum: t.datum, serie: s }] : [];
  }).reverse();
}

export const objem = (cviky) => Math.round(cviky.reduce((a, c) => a + c.s.reduce((b, s) => b + (s.kg || 0) * s.op, 0), 0));

export function odznaky(treninky, cilDni, dnes) {
  const t = odcvicene(treninky), den = denVyzvy(dnes), vrade = tydnyVRade(treninky, cilDni, dnes);
  const veVyzve = t.filter((x) => x.datum >= START).length;
  return [
    ['První trénink', t.length >= 1], ['10 tréninků', t.length >= 10], ['25 tréninků', t.length >= 25], ['50 tréninků', t.length >= 50],
    ['Silový test', hotove(treninky).some((x) => x.typ === 'T')], ['Nový rekord', t.some((x) => rekordy(treninky, x).length)],
    ['Splněný týden', vrade >= 1], ['4 týdny v řadě', vrade >= 4],
    ['30 dní výzvy', den >= 30 && veVyzve >= 8], ['60 dní výzvy', den >= 60 && veVyzve >= 17], ['90 dní výzvy', den >= 90 && veVyzve >= 26],
  ].map(([nazev, mam]) => ({ nazev, mam }));
}
