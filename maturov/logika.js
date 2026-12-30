// Čistá logika hry: výběr otázek, vyhodnocení, ukládání. Běží v prohlížeči i v node (test.mjs).
const DEN = 86400000;
const ODSTUP = [0, 1, 2, 4, 9, 21]; // dní do dalšího opakování podle krabičky; 0 = chyba, hned
const KLIC = 'maturov';
const OPRAVA = 3; // tolik správných odpovědí opraví spálený dům

const novyStav = () => ({ v: 1, k: {}, kola: 0, najezd: 0, rozbite: {}, ubraneno: 0, xp: 0, rada: 0, den: '', ticho: false });

function nacti(uloziste) {
  try {
    const s = JSON.parse(uloziste.getItem(KLIC));
    if (s && s.v === 1 && s.k) return { ...novyStav(), ...s };
  } catch { /* poškozený zápis: začít znovu, níž se přepíše až první odpovědí */ }
  return novyStav();
}

function uloz(uloziste, stav) {
  try { uloziste.setItem(KLIC, JSON.stringify(stav)); return true; } catch { return false; }
}

function michej(pole, rnd = Math.random) {
  const a = [...pole];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// o kolik dní je karta po termínu (záporné = ještě čas)
const poTerminu = (z, ted) => (ted - z.t) / DEN - ODSTUP[z.b];

const jeVyber = k => Boolean(k.p || k.o); // výběr ze 4, jinak otočná karta

// nové karty: střídat výběr ze 4 (zamíchaný) a otočné (v pořadí z podkladu, od základů)
function noveZ(karty, stav, rnd) {
  const nove = karty.filter(k => !stav.k[k.id]);
  const mc = michej(nove.filter(jeVyber), rnd), fl = nove.filter(k => !jeVyber(k));
  const out = [];
  for (let i = 0; i < Math.max(mc.length, fl.length); i++) out.push(...[mc[i], fl[i]].filter(Boolean));
  return out;
}

// Kolo: chyby, pak co je na řadě, pak nové (aspoň 3, pokud nějaké zbývají).
function vyber(karty, stav, ted, n = 10, noveKarty = karty, rnd = Math.random) {
  const videne = karty.filter(k => stav.k[k.id]);
  const chyby = videne.filter(k => stav.k[k.id].b === 0).sort((a, b) => stav.k[a.id].t - stav.k[b.id].t);
  const zrale = videne.filter(k => stav.k[k.id].b > 0 && poTerminu(stav.k[k.id], ted) >= 0)
    .sort((a, b) => poTerminu(stav.k[b.id], ted) - poTerminu(stav.k[a.id], ted));
  const opak = [...chyby, ...zrale];
  const nove = noveZ(noveKarty, stav, rnd);
  const kolo = opak.slice(0, n - Math.min(3, nove.length));
  const zbytek = [
    ...nove, ...opak.slice(kolo.length), ...noveZ(karty, stav, rnd),
    ...videne.filter(k => !opak.includes(k)).sort((a, b) => poTerminu(stav.k[b.id], ted) - poTerminu(stav.k[a.id], ted)),
  ];
  for (const k of zbytek) {
    if (kolo.length >= n) break;
    if (!kolo.includes(k)) kolo.push(k);
  }
  return kolo;
}

// nájezd se ptá jen na to, co už hráč viděl: nejslabší první
function vyberNajezd(karty, stav, ted, n = 10, rnd = Math.random) {
  return michej(karty.filter(k => stav.k[k.id]), rnd)
    .sort((a, b) => stav.k[a.id].b - stav.k[b.id].b || poTerminu(stav.k[b.id], ted) - poTerminu(stav.k[a.id], ted))
    .slice(0, n);
}

// Správná odpověď posune kartu jen napoprvé a až když je na řadě: oprava v tomtéž kole
// nechá chybu chybou (vrátí se příště) a přehrávání kola nenažene krabičky za jeden večer.
function odpovez(stav, id, spravne, ted, oprava = false) {
  const z = stav.k[id] || { b: 0, t: 0 };
  if (spravne && (oprava || (z.b > 0 && poTerminu(z, ted) < 0))) return;
  z.b = spravne ? Math.min(z.b + 1, ODSTUP.length - 1) : 0;
  z.t = ted;
  stav.k[id] = z;
}

// chybná otázka se v tomtéž kole vrátí za tři další
function vratit(fronta, karta) { fronta.splice(Math.min(3, fronta.length), 0, karta); }

function moznosti(karta, pooly, rnd = Math.random) {
  const ne = new Set([karta.a, ...(karta.x || [])]);
  const jine = karta.o || michej(pooly[karta.p].filter(v => !ne.has(v)), rnd).slice(0, 3);
  return michej([karta.a, ...jine], rnd);
}

function prehledDomu(dum, stav, ted) {
  let naucene = 0, videne = 0, pamet = 0;
  for (const k of dum.karty) {
    const z = stav.k[k.id];
    if (!z) continue;
    videne++;
    if (!z.b) continue;
    naucene++;
    pamet += Math.max(0, Math.min(1, 1 - poTerminu(z, ted) / ODSTUP[z.b]));
  }
  const podil = naucene / dum.karty.length;
  const patro = !naucene ? 0 : podil < 0.1 ? 1 : podil < 0.25 ? 2 : podil < 0.5 ? 3 : podil < 0.8 ? 4 : 5;
  return { naucene, videne, celkem: dum.karty.length, patro, pamet: videne ? pamet / videne : 0 };
}

// nové otázky z tlačítka Učit přibývají v nejméně postaveném domě
function dalsiDum(domy, stav) {
  const zbyva = domy.filter(d => d.karty.some(k => !stav.k[k.id]));
  const podil = d => d.karty.filter(k => stav.k[k.id]?.b > 0).length / d.karty.length;
  return (zbyva.length ? zbyva : domy).reduce((a, b) => podil(b) < podil(a) ? b : a);
}

function spalit(stav, domId) { stav.rozbite[domId] = OPRAVA; }
function opravit(stav, domId) {
  if (stav.rozbite[domId] && !--stav.rozbite[domId]) delete stav.rozbite[domId];
}

const denKlic = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// XP za odpověď a počet dní v řadě
function odmena(stav, spravne, kombo, ted) {
  const d = new Date(ted), dnes = denKlic(d);
  if (stav.den !== dnes) {
    d.setDate(d.getDate() - 1);
    stav.rada = stav.den === denKlic(d) ? stav.rada + 1 : 1;
    stav.den = dnes;
  }
  const xp = spravne ? 10 + Math.min(kombo, 5) * 2 : 0;
  stav.xp += xp;
  return xp;
}

function uroven(xp) {
  const n = Math.floor(Math.sqrt(xp / 60)) + 1, od = 60 * (n - 1) ** 2;
  return { n, podil: (xp - od) / (60 * n ** 2 - od) };
}

if (typeof module !== 'undefined') {
  module.exports = {
    DEN, KLIC, novyStav, nacti, uloz, vyber, vyberNajezd, odpovez, vratit, moznosti,
    prehledDomu, dalsiDum, spalit, opravit, jeVyber, odmena, uroven,
  };
}
