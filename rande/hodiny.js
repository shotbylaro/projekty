// Otevírací doba: stav(misto, datum) vrátí { text, otevreno }, otevreno je true, false nebo null (nevíme).
// shortcut: Velikonoce jsou vypsané jen pro 2027 a 2028, pak je potřeba je doplnit.
const SVATKY = ['01-01', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26', '12-31'];
const VELIKONOCE = ['2027-03-26', '2027-03-29', '2028-04-14', '2028-04-17'];

const dva = n => String(n).padStart(2, '0');
const mesicDen = d => `${dva(d.getMonth() + 1)}-${dva(d.getDate())}`;
const denISO = d => `${d.getFullYear()}-${mesicDen(d)}`;
const plati = (x, ted) => !x.do || denISO(ted) <= x.do;

function hodinyDne(p, d) {
  const md = mesicDen(d);
  const h = p.zima && (md >= p.zima.od || md <= '03-31') ? p.zima.h : p.h;
  const den = h[(d.getDay() + 6) % 7];
  if (!den) return null;
  const [od, doo] = den.split('-').map(t => { const [hod, min = 0] = t.split(':').map(Number); return hod * 60 + min; });
  return { od, doo };
}

function stav(p, ted) {
  if (!p.h) return p.cat === 'venku' ? null : { text: 'hodiny si ověř', otevreno: null };
  if (!p.svatky && (SVATKY.includes(mesicDen(ted)) || VELIKONOCE.includes(denISO(ted))))
    return { text: 'dnes je svátek, hodiny si ověř', otevreno: null };
  const cas = m => { const x = m % 1440; return Math.floor(x / 60) + (x % 60 ? ':' + dva(x % 60) : ''); };
  const nyni = ted.getHours() * 60 + ted.getMinutes();
  const vcera = hodinyDne(p, new Date(ted.getFullYear(), ted.getMonth(), ted.getDate() - 1));
  if (vcera && nyni < vcera.doo - 1440) return { text: `otevřeno do ${cas(vcera.doo)}`, otevreno: true };
  const dnes = hodinyDne(p, ted);
  if (!dnes) return { text: 'dnes zavřeno', otevreno: false };
  if (nyni < dnes.od) return { text: `dnes ${cas(dnes.od)} až ${cas(dnes.doo) === '0' ? 24 : cas(dnes.doo)}`, otevreno: null };
  if (nyni >= dnes.doo) return { text: 'dnes už zavřeno', otevreno: false };
  return { text: `otevřeno do ${cas(dnes.doo) === '0' ? 24 : cas(dnes.doo)}`, otevreno: true };
}
