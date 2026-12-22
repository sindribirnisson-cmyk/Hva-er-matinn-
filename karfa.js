// Innkaupalisti: hráefni í hvern rétt, magn eftir fjölda í mat, og afhending.
// Allt hér er sýnishorn í prufu. Engin pöntun fer til Krónunnar fyrr en samstarf er komið á.

// Flokkar í sömu röð og gengið er um búðina
export const CATS = ["Grænmeti og ávextir", "Kjöt og fiskur", "Mjólkurvörur og egg", "Brauð og bakstur", "Þurrvara og sósur", "Drykkir", "Frystivara", "Sætt", "Hreinlæti og heimili", "Barnavörur", "Gæludýr", "Annað"];
const [GR, KJ, MJ, BR, TH, DR, FR, SA, HR, BV, GD] = CATS;
// Heiti flokka eins og þau birtast (gögnin geyma gömlu heitin)
export const CAT_LABEL = { "Sætt": "Sætt og snarl" };

// Hráefni: [nafn, magn, eining, flokkur, "f" ef fast magn fyrir réttinn (annars á mann)]
// Magn á mann miðast við fullorðinn skammt.
const R = (re, items) => ({ re, items });
export const RECIPES = [
  R(/hambor|borgar/, [["Hamborgarar 120 g", 1, "stk", KJ], ["Hamborgarabrauð", 1, "stk", BR], ["Ostsneiðar", 1, "stk", MJ], ["Iceberg-kál", 1, "stk", GR, "f"], ["Tómatar", 0.5, "stk", GR], ["Laukur", 1, "stk", GR, "f"], ["Franskar, frosnar", 150, "g", FR], ["Hamborgarasósa", 1, "flaska", TH, "f"]]),
  R(/pizz|flatbak/, [["Pizzadeig", 0.5, "stk", BR], ["Pizzasósa", 1, "dós", TH, "f"], ["Rifinn ostur", 70, "g", MJ], ["Pepperóní", 30, "g", KJ], ["Sveppir", 1, "askja", GR, "f"]]),
  R(/taco|burrit|mexi/, [["Nautahakk", 125, "g", KJ], ["Tortillur", 3, "stk", BR], ["Taco-krydd", 1, "bréf", TH, "f"], ["Salsa", 1, "krukka", TH, "f"], ["Rifinn ostur", 40, "g", MJ], ["Sýrður rjómi", 1, "dós", MJ, "f"], ["Iceberg-kál", 1, "stk", GR, "f"], ["Tómatar", 0.5, "stk", GR], ["Agúrka", 1, "stk", GR, "f"]]),
  R(/lasagn/, [["Nautahakk", 125, "g", KJ], ["Lasagnaplötur", 1, "pk", TH, "f"], ["Pastasósa", 0.25, "krukka", TH], ["Rifinn ostur", 50, "g", MJ], ["Kotasæla", 1, "dós", MJ, "f"], ["Laukur", 1, "stk", GR, "f"], ["Hvítlaukur", 1, "stk", GR, "f"]]),
  R(/spag|pasta|hakk/, [["Spaghettí", 100, "g", TH], ["Nautahakk", 120, "g", KJ], ["Pastasósa", 0.25, "krukka", TH], ["Laukur", 1, "stk", GR, "f"], ["Parmesan", 1, "stk", MJ, "f"]]),
  R(/plokk/, [["Ýsa", 150, "g", KJ], ["Kartöflur", 150, "g", GR], ["Laukur", 1, "stk", GR, "f"], ["Mjólk", 0.5, "l", MJ, "f"], ["Smjör", 1, "stk", MJ, "f"], ["Rúgbrauð", 1, "stk", BR, "f"]]),
  R(/kjötsúp|kjotsup|súpukj/, [["Súpukjöt", 250, "g", KJ], ["Kartöflur", 150, "g", GR], ["Gulrætur", 100, "g", GR], ["Gulrófa", 1, "stk", GR, "f"], ["Laukur", 1, "stk", GR, "f"], ["Súpujurtir", 1, "pk", TH, "f"]]),
  R(/súpa|supa/, [["Grænmeti í súpu", 200, "g", GR], ["Kjúklingakraftur", 1, "pk", TH, "f"], ["Rjómi", 1, "peli", MJ, "f"], ["Brauð", 1, "stk", BR, "f"]]),
  R(/kjúkl|kjukl|vængi/, [["Kjúklingabringur", 180, "g", KJ], ["Hrísgrjón", 75, "g", TH], ["Spergilkál", 1, "stk", GR, "f"], ["Sósa", 1, "pk", TH, "f"]]),
  R(/sushi/, [["Sushi-hrísgrjón", 80, "g", TH], ["Lax, sushi-gæði", 80, "g", KJ], ["Nori-blöð", 1.5, "stk", TH], ["Agúrka", 1, "stk", GR, "f"], ["Avókadó", 0.5, "stk", GR], ["Sojasósa", 1, "flaska", TH, "f"]]),
  R(/pyls/, [["Pylsur", 2, "stk", KJ], ["Pylsubrauð", 2, "stk", BR], ["Remúlaði", 1, "stk", TH, "f"], ["Sinnep", 1, "stk", TH, "f"], ["Steiktur laukur", 1, "pk", TH, "f"]]),
  R(/pönnuk|pannuk|vöffl/, [["Hveiti", 60, "g", BR], ["Mjólk", 0.15, "l", MJ], ["Egg", 0.5, "stk", MJ], ["Rjómi", 1, "peli", MJ, "f"], ["Sulta", 1, "krukka", TH, "f"]]),
  R(/lax|bleikj/, [["Lax", 170, "g", KJ], ["Kartöflur", 150, "g", GR], ["Spergilkál", 1, "stk", GR, "f"], ["Sítróna", 1, "stk", GR, "f"]]),
  R(/fisk|ýsa|ysa|þorsk/, [["Ýsa", 170, "g", KJ], ["Kartöflur", 150, "g", GR], ["Smjör", 1, "stk", MJ, "f"], ["Sítróna", 1, "stk", GR, "f"]]),
  R(/lamb|læri|hrygg/, [["Lambalæri", 300, "g", KJ], ["Kartöflur", 200, "g", GR], ["Rauðkál", 1, "krukka", TH, "f"], ["Grænar baunir", 1, "dós", TH, "f"], ["Sósa", 1, "pk", TH, "f"]]),
  R(/steik|naut/, [["Nautasteik", 200, "g", KJ], ["Kartöflur", 200, "g", GR], ["Bernaise-sósa", 1, "stk", TH, "f"], ["Salat", 1, "poki", GR, "f"]]),
  R(/karr|curry|indv/, [["Kjúklingabringur", 150, "g", KJ], ["Karrísósa", 1, "krukka", TH, "f"], ["Hrísgrjón", 75, "g", TH], ["Naan-brauð", 1, "stk", BR]]),
  R(/núðl|nudl|ramen|wok/, [["Núðlur", 90, "g", TH], ["Wok-grænmeti, frosið", 120, "g", FR], ["Kjúklingabringur", 120, "g", KJ], ["Sojasósa", 1, "flaska", TH, "f"]]),
  R(/graut|grjón|hrísg/, [["Grautargrjón", 60, "g", TH], ["Mjólk", 0.35, "l", MJ], ["Rúsínur", 1, "pk", TH, "f"], ["Kanilsykur", 1, "stk", TH, "f"]]),
  R(/salat/, [["Salatblanda", 1, "poki", GR], ["Kjúklingabringur", 120, "g", KJ], ["Fetaostur", 1, "krukka", MJ, "f"], ["Kirsuberjatómatar", 1, "askja", GR, "f"]])
];
// Eldunarhamur: skrefin í hverjum rétti, í sömu röð og RECIPES. [texti, mínútur fyrir tímamæli]
const STEPS = [
  [["Hitaðu ofninn í 220°C og settu franskarnar inn.", 20], ["Skerðu kálið, tómatana og laukinn."], ["Kryddaðu borgarana með salti og pipar."], ["Steiktu borgarana á heitri pönnu, um 4 mínútur á hvorri hlið.", 8], ["Settu ostsneið á hvern borgara síðustu mínútuna og hitaðu brauðin."], ["Raðaðu saman: brauð, sósa, kál, borgari, tómatar og laukur. Verði ykkur að góðu!"]],
  [["Hitaðu ofninn eins heitt og hann fer, 250°C.", 10], ["Flettu deigið út á bökunarpappír."], ["Smyrðu sósunni á og settu ost, pepperóní og sveppi yfir."], ["Bakaðu þar til osturinn er gylltur og kantarnir stökkir.", 12], ["Láttu pizzuna standa í smá stund áður en þú skerð hana.", 2]],
  [["Skerðu kál, tómata og agúrku og settu í skálar."], ["Brúnaðu hakkið á pönnu við háan hita.", 6], ["Bættu taco-kryddi og smá vatni út í og láttu malla.", 5], ["Hitaðu tortillurnar í ofni eða á þurri pönnu.", 3], ["Settu allt á borðið. Hver og einn raðar sínu taco sjálfur!"]],
  [["Hitaðu ofninn í 200°C."], ["Saxaðu lauk og hvítlauk og steiktu í smá olíu.", 3], ["Brúnaðu hakkið, bættu pastasósunni út í og láttu malla.", 10], ["Raðaðu í eldfast mót: sósa, plötur og kotasæla. Endurtaktu og settu ost efst."], ["Bakaðu þar til osturinn er gylltur.", 40], ["Láttu lasagnað standa áður en þú skerð það.", 5]],
  [["Settu vatn með smá salti í stóran pott og láttu suðuna koma upp."], ["Saxaðu laukinn og steiktu, svo hakkið þar til það er brúnt.", 8], ["Bættu pastasósunni út í og láttu malla.", 10], ["Sjóddu spaghettíið.", 9], ["Helltu vatninu af og berðu fram með rifnum parmesan."]],
  [["Sjóddu kartöflurnar.", 20], ["Sjóddu ýsuna í léttsöltuðu vatni.", 8], ["Bræddu smjör í potti og steiktu laukinn mjúkan.", 4], ["Stráðu smá hveiti yfir og hrærðu mjólkinni út í smám saman þar til sósan þykknar.", 4], ["Brjóttu fiskinn og kartöflurnar út í og kryddaðu með salti og pipar."], ["Berðu fram með rúgbrauði og smjöri."]],
  [["Settu kjötið í pott, kalt vatn yfir og láttu suðuna koma upp. Fleyttu froðuna ofan af.", 10], ["Bættu súpujurtunum og lauknum út í og láttu malla.", 40], ["Skerðu kartöflur, gulrætur og rófu í bita."], ["Settu grænmetið út í og sjóddu þar til það er mjúkt.", 25], ["Smakkaðu til með salti og pipar."]],
  [["Skerðu grænmetið í bita."], ["Settu það í pott með vatni og kraftinum og sjóddu.", 20], ["Maukaðu súpuna og bættu rjómanum út í."], ["Hitaðu brauðið í ofninum.", 5]],
  [["Sjóddu hrísgrjónin.", 15], ["Kryddaðu kjúklinginn og steiktu á pönnu. Snúðu einu sinni.", 12], ["Sjóddu spergilkálið.", 5], ["Hitaðu sósuna og berðu allt fram."]],
  [["Skolaðu hrísgrjónin þar til vatnið er tært."], ["Sjóddu hrísgrjónin.", 15], ["Láttu grjónin standa undir loki og kólna aðeins.", 10], ["Skerðu lax, agúrku og avókadó í mjóa strimla."], ["Settu nori-blað á mottu, þunnt lag af grjónum, fyllingu og rúllaðu þétt."], ["Skerðu í bita með blautum hníf og berðu fram með sojasósu."]],
  [["Láttu suðuna koma upp í potti og slökktu svo undir."], ["Settu pylsurnar út í og láttu þær hitna.", 5], ["Settu í brauð með því sem hver og einn vill."]],
  [["Hrærðu saman hveiti, egg og mjólk þar til deigið er kekkjalaust."], ["Láttu deigið hvíla.", 10], ["Hitaðu pönnuna vel og smyrðu hana."], ["Steiktu hverja pönnuköku þar til hún losnar og snúðu henni við."], ["Þeyttu rjómann og berðu fram með sultu."]],
  [["Hitaðu ofninn í 200°C og sjóddu kartöflurnar.", 20], ["Settu laxinn í eldfast mót, saltaðu og kreistu sítrónu yfir."], ["Bakaðu laxinn.", 15], ["Sjóddu spergilkálið.", 5]],
  [["Sjóddu kartöflurnar.", 20], ["Sjóddu fiskinn í léttsöltuðu vatni.", 8], ["Bræddu smjörið og berðu fram með sítrónu."]],
  [["Hitaðu ofninn í 180°C."], ["Nuddaðu lærið með salti, pipar og kryddi."], ["Steiktu lærið í ofninum, um 40 mínútur á hvert kíló.", 90], ["Sjóddu kartöflurnar á meðan.", 20], ["Láttu kjötið hvíla undir álpappír.", 15], ["Hitaðu sósuna, baunirnar og rauðkálið."]],
  [["Taktu steikina úr kæli hálftíma áður.", 30], ["Sjóddu eða bakaðu kartöflurnar.", 20], ["Steiktu steikina á mjög heitri pönnu, 3 mínútur á hvorri hlið.", 6], ["Láttu steikina hvíla.", 5], ["Berðu fram með bernaise-sósu og salati."]],
  [["Sjóddu hrísgrjónin.", 15], ["Skerðu kjúklinginn í bita og steiktu.", 8], ["Bættu karrísósunni út í og láttu malla.", 10], ["Hitaðu naan-brauðin.", 3]],
  [["Sjóddu núðlurnar og skolaðu þær.", 4], ["Steiktu kjúklinginn í strimlum á heitri pönnu.", 6], ["Bættu grænmetinu út í.", 4], ["Settu núðlurnar og sojasósuna út í og blandaðu vel."]],
  [["Settu grjónin í pott með smá vatni og sjóddu.", 10], ["Bættu mjólkinni út í smám saman og hrærðu oft.", 40], ["Bættu rúsínum og smá salti út í."], ["Berðu fram með kanilsykri."]],
  [["Steiktu kjúklinginn og láttu hann kólna aðeins.", 12], ["Skerðu kjúklinginn og tómatana."], ["Blandaðu öllu saman í stóra skál og settu fetaost efst."]]
];
RECIPES.forEach((r, i) => { r.steps = STEPS[i] || []; });
// Ef rétturinn er ekki þekktur: almenn skref og tímamælir sem velja má sjálf/ur
export const BASIC_STEPS = [["Taktu til allt sem þarf."], ["Eldaðu eins og þú ert vön/vanur. Settu tímamæli ef þarf."], ["Berðu fram. Verði ykkur að góðu!"]];
export const recipeFor = name => { const n = String(name || "").toLowerCase(); return RECIPES.find(r => r.re.test(n)) || null; };

// Deildir búðarinnar: tákn fyrir hvern flokk (í búðarham)
export const CAT_EMO = { "Grænmeti og ávextir": "🥕", "Kjöt og fiskur": "🥩", "Mjólkurvörur og egg": "🥛", "Brauð og bakstur": "🍞", "Þurrvara og sósur": "🥫", "Drykkir": "🧃", "Frystivara": "🧊", "Sætt": "🍫", "Hreinlæti og heimili": "🧽", "Barnavörur": "🍼", "Gæludýr": "🐾", "Annað": "🛒" };
// Algengar vörur sem bætt er við með einu pikki
export const QUICK = [["🥛", "Mjólk", MJ], ["🍞", "Brauð", BR], ["🥚", "Egg", MJ], ["🧈", "Smjör", MJ], ["🧀", "Ostur", MJ], ["🥣", "Skyr", MJ],
  ["🍌", "Bananar", GR], ["🍎", "Epli", GR], ["🥒", "Gúrka", GR], ["🍅", "Tómatar", GR], ["☕", "Kaffi", TH], ["🌾", "Haframjöl", TH],
  ["🧃", "Safi", TH], ["🍝", "Pasta", TH], ["🧻", "Klósettpappír", HR], ["🧽", "Uppþvottalögur", HR]];
// Vörulistinn: það sem hægt er að bæta við með einu pikki, eftir deildum. [tákn, heiti]
export const CATALOG = {
  [GR]: [["🍌", "Bananar"], ["🍎", "Epli"], ["🍐", "Perur"], ["🍊", "Appelsínur"], ["🍊", "Mandarínur"], ["🍇", "Vínber"], ["🍓", "Jarðarber"], ["🫐", "Bláber"],
    ["🍋", "Sítrónur"], ["🥝", "Kíví"], ["🍉", "Melóna"], ["🍍", "Ananas"], ["🥑", "Avókadó"], ["🍅", "Tómatar"], ["🍅", "Kirsuberjatómatar"], ["🥒", "Gúrka"],
    ["🫑", "Paprika"], ["🥕", "Gulrætur"], ["🥔", "Kartöflur"], ["🧅", "Laukur"], ["🧄", "Hvítlaukur"], ["🥦", "Spergilkál"], ["🥬", "Salat"], ["🥬", "Spínat"],
    ["🍄", "Sveppir"], ["🌽", "Maís"], ["🫚", "Engifer"], ["🌿", "Kryddjurtir"]],
  [BR]: [["🍞", "Brauð"], ["🍞", "Samlokubrauð"], ["🥖", "Baguette"], ["🥯", "Rúnstykki"], ["🫓", "Flatkökur"], ["🍞", "Rúgbrauð"], ["🌯", "Tortillur"],
    ["🥐", "Smjördeigshorn"], ["🧇", "Hrökkbrauð"], ["🌾", "Hveiti"], ["🍚", "Sykur"], ["🧁", "Lyftiduft"]],
  [KJ]: [["🍗", "Kjúklingabringur"], ["🍗", "Kjúklingaleggir"], ["🥩", "Nautahakk"], ["🥩", "Nautasteik"], ["🍖", "Lambakjöt"], ["🍖", "Hangikjöt"],
    ["🥓", "Beikon"], ["🌭", "Pylsur"], ["🥪", "Skinka"], ["🥪", "Álegg"], ["🐟", "Ýsa"], ["🐟", "Þorskur"], ["🐟", "Lax"], ["🦐", "Rækjur"]],
  [MJ]: [["🥛", "Mjólk"], ["🥛", "Léttmjólk"], ["🥛", "Haframjólk"], ["🥚", "Egg"], ["🧈", "Smjör"], ["🧀", "Ostur"], ["🧀", "Rifinn ostur"], ["🥣", "Skyr"],
    ["🥣", "Jógúrt"], ["🥛", "Rjómi"], ["🥛", "Súrmjólk"], ["🥄", "Sýrður rjómi"], ["🧀", "Rjómaostur"], ["🧀", "Kotasæla"], ["🍫", "Kókómjólk"]],
  [TH]: [["🍝", "Pasta"], ["🍚", "Hrísgrjón"], ["🍜", "Núðlur"], ["🌾", "Haframjöl"], ["🥣", "Morgunkorn"], ["🥫", "Pastasósa"], ["🥫", "Niðursoðnir tómatar"],
    ["🫘", "Baunir"], ["🥫", "Túnfiskur"], ["🫒", "Ólífuolía"], ["🧂", "Salt"], ["🌶️", "Krydd"], ["🍯", "Hunang"], ["🍓", "Sulta"], ["🥜", "Hnetusmjör"],
    ["🍅", "Tómatsósa"], ["🌭", "Sinnep"], ["🥚", "Majónes"], ["🥫", "Kraftur"], ["☕", "Kaffi"], ["🍵", "Te"], ["🍫", "Kakó"]],
  [DR]: [["💧", "Sódavatn"], ["🧃", "Appelsínusafi"], ["🧃", "Eplasafi"], ["🧃", "Djús"], ["🥤", "Gos"], ["🥤", "Sykurlaust gos"], ["🍋", "Engiferöl"]],
  [FR]: [["🍦", "Ís"], ["🍕", "Frosin pizza"], ["🍟", "Franskar"], ["🫛", "Frosnar baunir"], ["🥦", "Frosið grænmeti"], ["🍓", "Frosin ber"],
    ["🐟", "Fiskistautar"], ["🍔", "Frosnir borgarar"], ["🧊", "Klakar"]],
  [SA]: [["🍫", "Súkkulaði"], ["🍬", "Nammi"], ["🍿", "Popp"], ["🥨", "Snakk"], ["🍪", "Kex"], ["🧁", "Kanilsnúðar"], ["🥜", "Hnetur"], ["🍇", "Rúsínur"],
    ["🍰", "Kaka"], ["🥞", "Vöfflumix"]],
  [HR]: [["🧻", "Klósettpappír"], ["🧻", "Eldhúsrúllur"], ["🧽", "Uppþvottalögur"], ["🍽️", "Uppþvottavélatöflur"], ["🧺", "Þvottaefni"], ["🧺", "Mýkingarefni"],
    ["🧼", "Handsápa"], ["🧴", "Sjampó"], ["🪥", "Tannkrem"], ["🪥", "Tannburstar"], ["🗑️", "Ruslapokar"], ["📦", "Álpappír"], ["📦", "Bökunarpappír"],
    ["🧽", "Svampar"], ["🔋", "Rafhlöður"], ["🕯️", "Kerti"]],
  [BV]: [["🧷", "Bleyjur"], ["🧻", "Blautklútar"], ["🍼", "Þurrmjólk"], ["🥣", "Barnagrautur"], ["🍐", "Ávaxtaskvísur"], ["🧴", "Barnakrem"]],
  [GD]: [["🐶", "Hundamatur"], ["🐱", "Kattamatur"], ["🐾", "Kattasandur"], ["🦴", "Dýranammi"]]
};
const CAT_OF = {}, EMO_OF = {};
Object.entries(CATALOG).forEach(([c, l]) => l.forEach(([e, n]) => { CAT_OF[n.toLowerCase()] = c; EMO_OF[n.toLowerCase()] = e; }));
// Tákn vöru (úr vörulistanum, annars tákn deildarinnar)
export const itemEmo = (name, cat) => EMO_OF[String(name || "").toLowerCase()] || CAT_EMO[cat] || "🛒";
// Giskar á deild út frá nafni vöru sem er skrifuð inn
const GUESS = [
  [GR, /grænm|ávext|banan|epl|appels|mandar|tómat|gúrk|agúrk|kartöfl|lauk|salat|papr|gulræ|sítrón|vínber|jarðarb|avókad|svepp|spergil|kál|ber\b|perur|melón|engifer|hvítlauk/],
  [KJ, /kjöt|kjúkl|hakk|fisk|lax|ýsa|þorsk|pyls|skink|beikon|álegg|rækj|bjúgu/],
  [MJ, /mjólk|ost|smjör|skyr|jógúrt|rjóm|egg|súrmj|kotas/],
  [BR, /brauð|rúnst|flatk|kex|hveiti|ger\b|tortill|bollur|horn/],
  [FR, /frosi|frysti|(^|\s)ís($|\s)|(?<!lakkr)ís$|klak/],
  [SA, /nammi|súkkul|snakk|popp|kaka|kök|lakkr|sælg|tyggj/],
  [DR, /sódav|safi|djús|gos\b|vatn|öl\b|kókómj/],
  [BV, /bleyj|blautkl|þurrmj|barnam|barnag|skvís|snuð/],
  [GD, /hunda|katta|dýra/],
  [TH, /kaff|\bte\b|morgunk|pasta|hrísg|grjón|sósa|olía|sykur|salt|krydd|hafra|sulta|hnetus|safi|dós|baunir|núðl|tómatpúrr|edik/],
  [HR, /klósett|eldhúsr|uppþv|þvotta|sápa|bleyj|tannkr|rusla|sjampó|plast|álpapp|batt|ljósap/]
];
export const guessCat = name => { const n = String(name || "").toLowerCase(); if (CAT_OF[n]) return CAT_OF[n]; const g = GUESS.find(([, re]) => re.test(n)); return g ? g[0] : "Annað"; };

// Eitthvað sætt um helgar. Ávextirnir fremst.
export const SWEETS = [
  { id: "avextir", emo: "🍓", name: "Ávaxtaspjót", items: [["Jarðarber", 1, "askja", GR, "f"], ["Vínber", 1, "askja", GR, "f"], ["Bananar", 0.5, "stk", GR]] },
  { id: "is", emo: "🍨", name: "Ís", items: [["Ís", 0.15, "l", FR], ["Íssósa", 1, "flaska", SA, "f"]] },
  { id: "kaka", emo: "🍰", name: "Súkkulaðikaka", items: [["Súkkulaðikaka", 1, "stk", SA, "f"], ["Rjómi", 1, "peli", MJ, "f"]] },
  { id: "popp", emo: "🍿", name: "Popp og bíókvöld", items: [["Örbylgjupopp", 1, "pk", SA, "f"], ["Nammi í lausu", 40, "g", SA]] }
];
export const sweetById = id => SWEETS.find(s => s.id === id);

export const DELIVERY = [
  { id: "home",   emo: "🚚", name: "Heimsent",           sub: "Krónan keyrir heim að dyrum" },
  { id: "pickup", emo: "🛍️", name: "Sótt í verslun",     sub: "Tilbúið í pokum við innganginn" },
  { id: "cooler", emo: "❄️", name: "Sótt í kæli",        sub: "Sæktu þegar þér hentar" },
  { id: "scan",   emo: "📱", name: "Skannað og skundað", sub: "Listinn bíður í Krónuappinu, þú verslar sjálf/ur" }
];
export const STORES = ["Granda", "Lindum", "Bíldshöfða", "Flatahrauni", "Grafarholti", "Vallakór", "Fitjabraut", "Akureyri"];
export const SLOTS = ["16–18", "17–19", "18–20", "19–21"];

// Sýnishorn af tilboðsréttum vikunnar. Í alvöru útgáfu kæmu þeir frá Krónunni.
export const PROMO = [
  { name: "Kjúklingur", emo: "🍗", deal: "Kjúklingabringur á tilboði" },
  { name: "Tacos", emo: "🌮", deal: "Nautahakk og tortillur á tilboði" },
  { name: "Lax", emo: "🐟", deal: "Ferskur lax á tilboði" }
];

// Magn rúnnað upp í eitthvað sem hægt er að kaupa
export function roundQty(q, unit) {
  if (unit === "g") return q >= 1000 ? Math.ceil(q / 100) * 100 : Math.ceil(q / 50) * 50;
  if (unit === "l") return Math.ceil(q * 2) / 2;
  return Math.max(1, Math.ceil(q - 0.001));
}
export function fmtQty(q, unit) {
  const n = v => String(Math.round(v * 10) / 10).replace(".", ",");
  if (!unit) return q > 1 ? String(q) : ""; // t.d. salt eða krydd úr eigin uppskrift: bara nafnið
  if (unit === "g") return q >= 1000 ? n(q / 1000) + " kg" : q + " g";
  if (unit === "l") return n(q) + " l";
  const PL = { krukka: "krukkur", dós: "dósir", askja: "öskjur", flaska: "flöskur", poki: "pokar", peli: "pelar" };
  return q + " " + (q > 1 && PL[unit] ? PL[unit] : unit);
}

// Leggur saman hráefni allra rétta. meals = [{ date, label, name, portions, items }]
export function buildList(meals) {
  const map = new Map();
  meals.forEach(m => m.items.forEach(([name, q, unit, cat, fixed]) => {
    const key = name + "|" + unit;
    const x = map.get(key) || { key, name, unit, cat, raw: 0, fixed: 0, for: [], dates: [] };
    if (fixed) x.fixed += q; else x.raw += q * m.portions;
    if (!x.for.includes(m.label)) x.for.push(m.label);
    if (m.date && !x.dates.includes(m.date)) x.dates.push(m.date);
    map.set(key, x);
  }));
  return [...map.values()].map(x => ({ ...x, qty: roundQty(x.raw + x.fixed, x.unit) }))
    .sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat) || a.name.localeCompare(b.name, "is"));
}

// Staða körfunnar er geymd á tækinu (hakað, á til heima, eigin vörur, sætt, afhending).
// ordered: hvaða réttir eru þegar pantaðir ("dagur|m" -> réttur, "dagur|s" -> sætt), orders: pöntunarsagan, nýjast fyrst.
const blank = () => ({ checked: {}, have: {}, extras: [], freq: {}, sweets: {}, delivery: "", store: "", slot: "", day: "", ordered: {}, orders: [], asks: [] });
export function loadCart(hid) {
  try { return { ...blank(), ...(JSON.parse(localStorage.getItem("km-karfa-" + hid)) || {}) }; } catch (e) { return blank(); }
}
export function saveCart(hid, c) { try { localStorage.setItem("km-karfa-" + hid, JSON.stringify(c)); } catch (e) {} }
