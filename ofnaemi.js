// Ofnæmi og sérþarfir: fyrir fjölskylduna og gesti.
// Hver sérþörf veit hvaða hráefni henta ekki, svo appið geti varað við í réttum og innkaupalista.
// Þetta er bara ábending út frá nafni hráefnisins. Lesið alltaf á umbúðirnar.

const GLUT = /hveiti|brauð|deig|tortill|spaghett|pasta|lasagnaplöt|núðl|naan|sojasós|kex|bollur/;
const MILK = /mjólk|ostur|ostsn|rifinn ost|ostsnei|parmesan|feta|kotasæl|rjóm|smjör|sýrður|bernaise|jógúrt|skyr|ís\b/;
const EGG = /egg|bernaise|remúlaði|hamborgarasós|majónes|pönnuk/;
const FISH = /ýsa|lax|fisk|þorsk|bleikj|sushi-?lax|túnfisk/;
const SHELL = /rækj|humar|skelfisk|krækling/;
const NUT = /hnet|möndl|cashew|pistas/;
const PORK = /pyls|pepperón|beikon|skink|svín/;
const MEAT = /kjöt|hakk|kjúkl|lamb|naut|steik|hamborgarar|bringur|vængi/;

// [id, tákn, heiti, stutt heiti, regla]
export const DIETS = [
  ["glut",  "🌾", "Glútenlaust",       "glúten",       GLUT],
  ["milk",  "🥛", "Mjólkurlaust",      "mjólk",        MILK],
  ["egg",   "🥚", "Eggjaofnæmi",       "egg",          EGG],
  ["nut",   "🥜", "Hnetuofnæmi",       "hnetur",       NUT],
  ["fish",  "🐟", "Fiskofnæmi",        "fiskur",       FISH],
  ["shell", "🦐", "Skelfiskofnæmi",    "skelfiskur",   SHELL],
  ["veg",   "🥦", "Grænmetisæta",      "kjöt og fiskur", new RegExp(MEAT.source + "|" + FISH.source + "|" + SHELL.source + "|" + PORK.source)],
  ["vegan", "🌱", "Vegan",             "dýraafurðir",  new RegExp([MEAT, FISH, SHELL, PORK, MILK, EGG].map(r => r.source).join("|"))],
  ["pork",  "🐷", "Ekki svínakjöt",    "svínakjöt",    PORK]
];
export const dietById = id => DIETS.find(d => d[0] === id);
export const dietIcons = list => (list || []).map(id => (dietById(id) || [])[1] || "").join("");
export const dietNames = list => (list || []).map(id => (dietById(id) || [])[2]).filter(Boolean);

// Hvaða sérþarfir rekast á við þetta hráefni? Skilar lista af id.
export function clashes(ingredient, diets) {
  const n = String(ingredient || "").toLowerCase();
  return (diets || []).filter(id => { const d = dietById(id); return d && d[4].test(n); });
}
