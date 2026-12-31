// Čistá logika hry: výběr otázek, vyhodnocení, ukládání. Běží v prohlížeči i v node (test.mjs).
const DEN = 86400000;
// odstup: dní do dalšího opakování podle krabičky (0 = chyba, hned); novych: kolik nových má kolo aspoň
const NASTAVENI = { odstup: [0, 1, 2, 4, 9, 21], novych: 6, maxChyb: 3, zaver: 0 };
const ZKOUSKA = new Date(2027, 4, 17).getTime(); // přibližně: ústní bývají v druhé polovině května
const START = new Date(2027, 0, 1, 12).getTime(); // od kdy se počítá tempo
const KLIC = 'maturov';
const OPRAVA = 3; // tolik správných odpovědí opraví spálený dům

// cil a zkouska: vlastní denní cíl a datum maturity z nastavení (0 = spočítat / výchozí)
const novyStav = () => ({ v: 1, k: {}, kola: 0, najezd: 0, rozbite: {}, ubraneno: 0, xp: 0, rada: 0, den: '', ticho: false, dny: {}, testy: [], cil: 0, zkouska: 0 });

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

// den podle hodin v telefonu, nový začíná ve 4 ráno (noční učení patří k večeru)
function den(t) {
  const d = new Date(t - 4 * 3600000);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DEN;
}

// o kolik dní je karta po termínu (záporné = ještě čas); počítají se dny, ne 24 hodin
const poTerminu = (z, ted) => den(ted) - den(z.t) - NASTAVENI.odstup[z.b];

const jeVyber = k => Boolean(k.p || k.o); // výběr ze 4, jinak otočná karta

// nové karty: střídat výběr ze 4 (zamíchaný) a otočné (v pořadí z podkladu, od základů)
function noveZ(karty, stav, rnd) {
  const nove = karty.filter(k => !stav.k[k.id]);
  const mc = michej(nove.filter(jeVyber), rnd), fl = nove.filter(k => !jeVyber(k));
  const out = [];
  for (let i = 0; i < Math.max(mc.length, fl.length); i++) out.push(...[mc[i], fl[i]].filter(Boolean));
  return out;
}

// Kolo: chyby, pak co je na řadě, pak nové (pár jich zbude vždy, pokud nějaké jsou).
function vyber(karty, stav, ted, n = 10, noveKarty = karty, rnd = Math.random) {
  const videne = karty.filter(k => stav.k[k.id]);
  const chyby = videne.filter(k => stav.k[k.id].b === 0).sort((a, b) => stav.k[a.id].t - stav.k[b.id].t);
  const zrale = videne.filter(k => stav.k[k.id].b > 0 && poTerminu(stav.k[k.id], ted) >= 0)
    .sort((a, b) => poTerminu(stav.k[b.id], ted) - poTerminu(stav.k[a.id], ted));
  const opak = [...chyby.slice(0, NASTAVENI.maxChyb), ...zrale, ...chyby.slice(NASTAVENI.maxChyb)];
  const nove = noveZ(noveKarty, stav, rnd);
  // v posledních dnech před zkouškou se už nové nepřidávají, dokud je co opakovat
  const misto = doZkousky(ted, stav.zkouska) <= NASTAVENI.zaver ? 0 : Math.min(NASTAVENI.novych, nove.length);
  const kolo = opak.slice(0, n - misto);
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
  z.b = spravne ? Math.min(z.b + 1, NASTAVENI.odstup.length - 1) : 0;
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
    pamet += Math.max(0, Math.min(1, 1 - poTerminu(z, ted) / NASTAVENI.odstup[z.b]));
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

// místa domů na ostrově: tři v řadě, poslední řada vycentrovaná
function rozlozeni(n) {
  const rad = Math.ceil(n / 3);
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / 3), vRade = r === rad - 1 ? n - r * 3 : 3;
    return [(i % 3 - (vRade - 1) / 2) * 7.15, (r - (rad - 1) / 2) * 9.6];
  });
}

const denKlic = t => {
  const d = new Date(t - 4 * 3600000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// řada platí jen když se hrálo dnes nebo včera
const radaTed = (stav, ted) => stav.den === denKlic(ted) || stav.den === denKlic(ted - DEN) ? stav.rada : 0;

// XP za odpověď, počet dní v řadě a kolik se toho ten den zodpovědělo
function odmena(stav, spravne, kombo, ted) {
  const dnes = denKlic(ted);
  if (stav.den !== dnes) {
    stav.rada = stav.den === denKlic(ted - DEN) ? stav.rada + 1 : 1;
    stav.den = dnes;
  }
  stav.dny[den(ted)] = (stav.dny[den(ted)] || 0) + 1;
  const xp = spravne ? 10 + Math.min(kombo, 5) * 2 : 0;
  stav.xp += xp;
  return xp;
}

const dnesOdpovedi = (stav, ted) => stav.dny[den(ted)] || 0;
const dnuZe14 = (stav, ted) => Object.keys(stav.dny).filter(d => den(ted) - d < 14).length;
const doZkousky = (ted, zkouska) => Math.max(0, den(zkouska || ZKOUSKA) - den(ted));

// kolik odpovědí denně, aby se do zkoušky každá karta stihla zhruba třikrát
function denniCil(karty, stav, ted) {
  if (stav.cil) return stav.cil;
  const zbyva = karty.reduce((s, k) => s + (stav.k[k.id] ? (stav.k[k.id].b < 3 ? 1 : 0) : 3), 0);
  return Math.min(100, Math.max(30, Math.ceil(zbyva / Math.max(14, doZkousky(ted, stav.zkouska)) / 10) * 10));
}

// kolik otázek je dobré mít aspoň viděných do včerejška: rovnoměrně od startu tak, ať jsou všechny 45 dní před maturitou
function tempo(celkem, ted, zkouska) {
  const dnu = den(zkouska || ZKOUSKA) - 45 - den(START), uplynulo = den(ted) - den(START);
  return Math.ceil(celkem * Math.min(1, Math.max(0, uplynulo / Math.max(1, dnu))));
}

// kolo z tlačítka Učit (nové z nejslabšího domu a k tomu výběr ze 4 odkudkoli) nebo z jednoho domu
function ucebniKolo(domy, stav, ted, dum, rnd = Math.random) {
  if (dum) return vyber(dum.karty, stav, ted, 10, dum.karty, rnd);
  const karty = domy.flatMap(d => d.karty), cil = dalsiDum(domy, stav), zCile = new Set(cil.karty);
  return vyber(karty, stav, ted, 10, [...cil.karty, ...karty.filter(k => jeVyber(k) && !zCile.has(k))], rnd);
}

// zkouška nanečisto: fotografie losuje jedno téma jako u ústní, čeština dává 20 otázek s výběrem
function losujZkousku(predmet, rnd = Math.random) {
  if (predmet.id === 'fotografie') {
    const d = predmet.domy[Math.floor(rnd() * predmet.domy.length)];
    return { nazev: d.nazev, karty: michej(d.karty, rnd), vterin: d.karty.length * 30 };
  }
  const karty = michej(predmet.domy.flatMap(d => d.karty).filter(jeVyber), rnd).slice(0, 20);
  return { nazev: 'Kartičkový test', karty, vterin: karty.length * 30 };
}

function uroven(xp) {
  const n = Math.floor(Math.sqrt(xp / 60)) + 1, od = 60 * (n - 1) ** 2;
  return { n, podil: (xp - od) / (60 * n ** 2 - od) };
}

/* ---------- moje zápisky (fotka -> otázky) ---------- */
const KLIC_ZAPISKU = 'maturov-zapisky'; // zvlášť od postupu, ať se o něj zápisky nikdy neperou

// Text z AI i z ručních úprav se vkládá do stránky přes innerHTML, proto bez < >.
const cisty = (t, n) => (typeof t === 'string' || typeof t === 'number' ? String(t) : '').replace(/</g, '‹').replace(/>/g, '›').trim().slice(0, n);

function cistaKarta(k) {
  const q = cisty(k?.q, 300), a = cisty(k?.a, 500);
  return q && a ? { id: k.id, q, a, druh: cisty(k.druh, 20) } : null;
}

// odpověď serveru -> sada ke kontrole; null = na fotce nic k učení
function novaSada(odpoved, ted) {
  const id = 'moje-' + ted.toString(36);
  const karty = (Array.isArray(odpoved?.karty) ? odpoved.karty : []).slice(0, 40)
    .map((k, i) => cistaKarta({ ...k, id: id + '-' + i })).filter(Boolean);
  return karty.length ? { id, nazev: cisty(odpoved.nazev, 40) || 'Zápisky', prepis: cisty(odpoved.prepis, 8000), karty } : null;
}

// sada -> dům ve hře; špatné možnosti jsou jen odpovědi stejného druhu z těch samých zápisků (nic se nevymýšlí)
function domZeSady(sada, pooly) {
  const skupina = k => k.druh && k.druh !== 'veta' && k.a.length <= 80 ? sada.id + ':' + k.druh : null;
  const odpovedi = {};
  for (const k of sada.karty) if (skupina(k)) (odpovedi[skupina(k)] ||= new Set()).add(k.a);
  return { id: sada.id, nazev: sada.nazev, karty: sada.karty.map(({ id, q, a, druh }) => {
    const g = skupina({ a, druh });
    if (!g || odpovedi[g].size < 4) return { id, q, a };
    pooly[g] = [...odpovedi[g]];
    return { id, q, a, p: g };
  }) };
}

function nactiSady(uloziste) {
  try {
    const s = JSON.parse(uloziste.getItem(KLIC_ZAPISKU));
    if (Array.isArray(s)) return s.filter(x => x?.id && x.karty?.length);
  } catch { /* poškozený zápis: jako by žádné zápisky nebyly */ }
  return [];
}

function ulozSady(uloziste, sady) {
  try { uloziste.setItem(KLIC_ZAPISKU, JSON.stringify(sady)); return true; } catch { return false; }
}

if (typeof module !== 'undefined') {
  module.exports = {
    cisty, cistaKarta, novaSada, domZeSady, nactiSady, ulozSady, KLIC_ZAPISKU,
    DEN, KLIC, NASTAVENI, ZKOUSKA, den, radaTed, dnesOdpovedi, dnuZe14, doZkousky, denniCil, tempo, ucebniKolo, losujZkousku, novyStav, nacti, uloz, vyber, vyberNajezd, odpovez, vratit, moznosti,
    prehledDomu, dalsiDum, spalit, opravit, jeVyber, odmena, uroven, rozlozeni,
  };
}
