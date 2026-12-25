// Místa, plány a dárky na první rande v Jihlavě. Ověřeno 25. 12. 2026, zdroje jsou ve STUDIE.md.
// cat: kavarna | venku | zazitek | vecer | sladke | obchod
// h: otevírací doba po dnech od pondělí, "" = zavřeno, 25 = 1:00 po půlnoci. Bez h = hodiny neznáme.
// svatky: true = hodiny platí i o svátcích.
// zima: od data "MM-DD" do 31. 3. platí jiné hodiny. do: po tomto dni se místo schová.
// daleko: true = mapa kvůli němu při „Vše“ neoddálí celé město.
// Po změně zastávek v PLANY spusť: node trasy.mjs && node test.mjs
window.PLACES = [
  // --- kavárny ---
  { id: "art", name: "Art Coffee", cat: "kavarna", pos: [49.39514, 15.58699], adresa: "Věžní 6",
    desc: "Kavárna, galerie a ateliér v jednom, zahrádka v zeleni. Když dojde řeč, koukáte na obrazy.",
    hodnoceni: "4,9 (15)", h: ["9-20", "9-20", "9-20", "9-20", "9-20", "14-19", "14-19"] },
  { id: "moma", name: "MOMA bistro & kavárna", cat: "kavarna", pos: [49.39300, 15.59009], adresa: "Havířská 15",
    desc: "Malé bistro u hradeb, francouzské dezerty a výběrová káva. Otevřeno každý den až do večera, takže jistota.",
    h: ["8-21", "8-21", "8-21", "8-21", "8-21", "8-21", "9-21"] },
  { id: "savorsky", name: "Café Savorsky", cat: "kavarna", pos: [49.39725, 15.58912], adresa: "Komenského 11",
    desc: "Designový interiér a domácí dezerty. Nejvíc „oblékni si něco hezkého“ kavárna ve městě.",
    hodnoceni: "4,9 (8)", h: ["8-19", "8-19", "8-19", "8-19", "8-19", "8-19", "8-19"] },
  { id: "babu", name: "BABU Coffee", cat: "kavarna", pos: [49.39776, 15.58815], adresa: "Divadelní 17",
    desc: "Domácí dorty a brunch. V létě schovaná zahrádka plná zeleně ve vnitrobloku.",
    h: ["8:30-18", "8:30-18", "8:30-18", "8:30-18", "8:30-18", "9-18", ""] },
  { id: "manolo", name: "Manolo Café", cat: "kavarna", pos: [49.39651, 15.58032], adresa: "Vrchlického 25",
    desc: "Majitelé přišli z Kanady, pokecáš i anglicky. Vyhlášené skořicové rolky, dejte si jednu napůl.",
    hodnoceni: "4,6 (28)", h: ["9-19:30", "9-19:30", "9-19:30", "9-19:30", "9-19:30", "10-18", ""] },
  { id: "divadelni", name: "Divadelní kavárna", cat: "kavarna", pos: [49.39798, 15.58940], adresa: "Komenského 22",
    desc: "U Horáckého divadla. Vlastní limonády, domácí dorty a kromě neděle otevřeno do 22, takže nikdo nespěchá.",
    h: ["8-22", "8-22", "8-22", "8-22", "8-22", "11-22", "13-19"] },
  { id: "ignac", name: "Cafe Ignác", cat: "kavarna", pos: [49.39673, 15.59065], adresa: "Masarykovo náměstí 64",
    desc: "Klenby bývalé jezuitské koleje, vlastní čokoláda, palačinky a poháry. Přímo na náměstí.",
    h: ["8-20", "8-20", "8-20", "8-20", "8-20", "8-20", "8-20"] },
  { id: "kocici", name: "Ta kočičí v Jihlavě", cat: "kavarna", pos: [49.39331, 15.59252], adresa: "Čajkovského 39",
    desc: "Kočičí kavárna. Trapné ticho neexistuje, vždycky je tu kočka. Předem se zeptej na alergii.",
    hodnoceni: "4,7 (29)" },
  { id: "cajovna", name: "Čajovna Nasypaný čaj", cat: "kavarna", pos: [49.39402, 15.59248], adresa: "Masarykovo náměstí 21",
    desc: "Čaj místo kafe a k tomu knížky. Pro někoho, kdo nemá rád hluk.", hodnoceni: "4,4 (6)" },
  { id: "paseka", name: "Kavárna Paseka", cat: "kavarna", pos: [49.40637, 15.59976], adresa: "Helenínská 28a",
    desc: "Vyhlášené snídaně a pohodové prostředí. Kus od centra a jen v týdnu, ideál na dopolední rande.",
    hodnoceni: "4,8 (27)", h: ["8-18", "8-18", "8-18", "8-18", "8-18", "", ""] },

  // --- venku ---
  { id: "mahler", name: "Park Gustava Mahlera", cat: "venku", pos: [49.39590, 15.58596], adresa: "Benešova",
    desc: "Jezírko, kamenní ptáci a ryby a vyhlídka ve staré baště. Dvě minuty od Art Coffee." },
  { id: "hradby", name: "Hradební parkán", cat: "venku", pos: [49.39341, 15.58937], adresa: "u Havířské", svatky: true,
    desc: "Procházka zelení podél středověkých hradeb. Pozor, zamyká se: v zimě už v 18.",
    h: ["6:30-22", "6:30-22", "6:30-22", "6:30-22", "6:30-22", "6:30-22", "6:30-22"],
    zima: { od: "11-15", h: ["7-18", "7-18", "7-18", "7-18", "7-18", "7-18", "7-18"] } },
  { id: "brezinky", name: "Březinovy sady (Heulos)", cat: "venku", pos: [49.39741, 15.59443], adresa: "pod centrem u zoo",
    desc: "Lesopark, kam chodil na procházky už Mahler. Kus přírody, kam dojdete pěšky z náměstí." },
  { id: "smetanky", name: "Smetanovy sady", cat: "venku", pos: [49.39766, 15.58448], adresa: "Smetanovy sady",
    desc: "Lavičky, stromy a sochy kousek od centra. Zajímavost na prolomení ticha: býval to hřbitov." },
  { id: "zajeci", daleko: true, name: "Zaječí skok", cat: "venku", pos: [49.41375, 15.53450], adresa: "asi 3 km po červené značce",
    desc: "Skály nad řekou a pověst o rytíři. Nádhera, ale nech si to na druhé rande: napoprvé je lepší být mezi lidmi." },

  // --- zážitky ---
  { id: "kluziste", name: "Kluziště na náměstí", cat: "zazitek", pos: [49.39618, 15.59013], adresa: "Masarykovo náměstí", do: "2027-02-07",
    desc: "Bruslení zdarma přímo na náměstí, do 7. února 2027. Držet se za ruku je tu bezpečnostní opatření. Loni bylo pro veřejnost v týdnu 14 až 21 a brusle za 50 Kč, letošní hodiny ověř." },
  { id: "zoo", name: "Zoo Jihlava", cat: "zazitek", pos: [49.39716, 15.59689], adresa: "Březinovy sady 10", svatky: true,
    desc: "Otevřeno 365 dní v roce, pořád je na co koukat a o čem mluvit. 190 Kč, studenti 140 Kč.",
    h: ["9-18", "9-18", "9-18", "9-18", "9-18", "9-18", "9-18"],
    zima: { od: "10-01", h: ["9-16", "9-16", "9-16", "9-16", "9-16", "9-16", "9-16"] } },
  { id: "galerie", name: "Oblastní galerie Vysočiny", cat: "zazitek", pos: [49.39735, 15.58942], adresa: "Komenského 10",
    desc: "Každou neděli zdarma, jinak 40 Kč (snížené 20). Hra na místě: každý vybere obraz, co by si pověsil domů.",
    h: ["", "10-18", "10-18", "10-18", "10-18", "10-18", "10-18"] },
  { id: "bowling", name: "Bowling Snack bar", cat: "zazitek", pos: [49.40493, 15.58839], adresa: "Havlíčkova 58",
    desc: "4 dráhy, kulečník, šipky, vzdušný hokej. Kdo prohraje, platí příště kafe.",
    h: ["", "15-22", "15-22", "15-22", "15-24", "15-24", "15-22"] },
  { id: "dukla", name: "Kino Dukla", cat: "zazitek", pos: [49.39749, 15.58613], adresa: "Jana Masaryka 20",
    desc: "Promítá od roku 1915. V kině se nedá mluvit, tak až po kafi. Čas podle programu kina." },

  // --- sladké a večer ---
  { id: "snova", name: "Zmrzlinárna Snová", cat: "sladke", pos: [49.39568, 15.58957], adresa: "Masarykovo náměstí 47",
    desc: "Řemeslná zmrzlina z ovoce a mléka z Vysočiny. Vezmi dva kelímky a běžte se projít.",
    hodnoceni: "4,9 (6)", h: ["11-18", "11-18", "11-18", "11-18", "11-18", "10-18", "10-18"] },
  { id: "vinove", name: "Kavárna Salotto a Vinové", cat: "vecer", pos: [49.39947, 15.58758], adresa: "Bezručova 7",
    desc: "Přes den čerstvě pražená káva a šachy, večer vinárna. Klidnější varianta baru.",
    h: ["11-15", "11-19", "11-19", "11-22", "11-23", "18-23", ""] },
  { id: "blackwall", name: "Black Wall", cat: "vecer", pos: [49.39738, 15.58812], adresa: "Škrétova 2",
    desc: "Koktejly na míru a tapas v industriálu. Až když si sednete, ne jako první zastávka.",
    h: ["", "", "17-23", "17-23", "17-25", "17-25", ""] },

  // --- kde koupit drobnost ---
  { id: "kamila", name: "Čokoládové speciality Kamila", cat: "obchod", pos: [49.39753, 15.58876], adresa: "Husova 6",
    desc: "Ručně dělané čokoládové bonbóny od jihlavské značky. V poledne půl hodiny pauza.",
    h: ["9-17", "9-17", "9-17", "9-17", "9-17", "", ""] },
  { id: "budik", name: "Café Budík", cat: "obchod", pos: [49.40680, 15.58591], adresa: "Pod Jánským kopečkem 38",
    desc: "Kavárna plná budíků s vlastními pralinkami. Otevřeno i o víkendu, kdy má Kamila zavřeno.",
    h: ["", "9:30-19", "9:30-19", "9:30-19", "9:30-20", "9:30-20", "9:30-19"] },
  { id: "orchidea", name: "Květinka Orchidea", cat: "obchod", pos: [49.39531, 15.58914], adresa: "Matky Boží 11",
    desc: "Květiny mezi náměstím a Art Coffee.", hodnoceni: "5,0 (9)" },
  { id: "oscadalova", name: "Květinka Oščádalová", cat: "obchod", pos: [49.39443, 15.59228], adresa: "Masarykovo náměstí 17",
    desc: "Květiny kousek od MOMA i kočičí kavárny.", hodnoceni: "4,9 (6)",
    h: ["10-16", "10-16", "10-16", "10-16", "10-16", "", ""] },
];

// Hotová rande. Zastávky jsou id míst v pořadí, jak se jdou. Ceny kafe jsou odhad.
window.PLANY = [
  { id: "klasika", emoji: "☕", name: "Klasika", kdy: "kdykoli za světla", cena: "kafe a dort, odhadem 200 Kč na osobu",
    zastavky: ["art", "mahler", "smetanky"],
    desc: "Kafe a pak park hned vedle. Když to nejiskří, končíte po kafi. Když jo, jdete dál." },
  { id: "kocky", emoji: "🏰", name: "Hradby a kočky", kdy: "každý den, v zimě hradby jen do 18", cena: "kafe a dort, odhadem 200 Kč na osobu",
    zastavky: ["moma", "hradby", "kocici"],
    desc: "Dezert v MOMA a procházka pod hradbami. Kočky na závěr jsou bonus, když se nechce domů." },
  { id: "zima", emoji: "⛸️", name: "Zimní", kdy: "do 7. února 2027, odpoledne", cena: "led zdarma, brusle loni 50 Kč", do: "2027-02-07",
    zastavky: ["kluziste", "ignac"],
    desc: "Brusle na náměstí a pak se ohřát v Ignáci pod klenbami. Vezmi zálohu na brusle, loni byla 1 000 Kč." },
  { id: "zvirata", emoji: "🦁", name: "Zvířátka", kdy: "v zimě přijďte do 14, zoo zavírá v 16", cena: "zoo 140 až 190 Kč a kafe",
    zastavky: ["savorsky", "zoo"],
    desc: "Kafe a zoo pod městem. Nejvíc věcí ke koukání, takže nejmíň trapného ticha." },
  { id: "prsi", emoji: "🌧️", name: "Když prší", kdy: "úterý až neděle, v neděli je galerie zdarma", cena: "galerie 0 až 40 Kč a kafe",
    zastavky: ["galerie", "divadelni", "dukla"],
    desc: "Galerie, o pár domů dál dort v divadelní kavárně. A když se nechcete rozloučit, kino." },
  { id: "leto", emoji: "🍦", name: "Letní za pár korun", kdy: "když je teplo", cena: "jen zmrzlina",
    zastavky: ["snova", "brezinky"],
    desc: "Dva kelímky a dolů do Heulosu. Příroda je v českém průzkumu nejoblíbenější místo na první rande." },
];

// Co přinést. pro: "ona" | "on" | "oba". kde: id obchodů a míst.
window.DARKY = [
  { pro: "oba", emoji: "🍫", name: "Malé balení pralinek", kde: ["kamila", "budik"],
    desc: "Můj tip číslo jedna. Vejde se do kapsy, je z Jihlavy a můžete ho sníst spolu na lavičce." },
  { pro: "ona", emoji: "🌷", name: "Jeden květ, ne kytice", kde: ["orchidea", "oscadalova"],
    desc: "Květiny si k Valentýnu přálo nejvíc žen (55 %). Na první rande stačí jeden kus, velkou kytici by musela celou dobu tahat." },
  { pro: "on", emoji: "🎟️", name: "Vezmi ho na zážitek", kde: ["bowling", "zoo"],
    desc: "Muži by k Valentýnu nejradši společnou večeři (36 %) nebo lístek do kina či na koncert (17 %). Květinu 12 %, takže i ta má šanci." },
  { pro: "on", emoji: "☕", name: "Čerstvě pražená káva", kde: ["vinove"],
    desc: "Jen když pije kafe. Praktické a není to klišé, v Salottu ji prodávají i domů." },
  { pro: "oba", emoji: "💬", name: "Něco z vašeho chatu", kde: [],
    desc: "Oblíbená tyčinka, o které padla řeč? Přines přesně tu. Stojí pár korun a ukáže, že posloucháš." },
  { pro: "oba", emoji: "🤷", name: "Klidně nic", kde: [],
    desc: "Dárek na první rande není povinnost. Přijít včas a schovat mobil udělá víc." },
];
