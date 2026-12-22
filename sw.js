// Service worker: geymir app-skelina svo appið opnast hratt og virkar þótt netið sé slæmt.
const CACHE = "kvoldmatur-v56";
const SHELL = [
  "./", "./index.html", "./styles.css", "./einkenni.css", "./hreint.css", "./skjair.css", "./hreyfing.css", "./nyskraning.css", "./rettir.css", "./myrkur.css", "./matsedill.css", "./elda.css", "./bud.css", "./gestir.css", "./afgangar.css", "./uppskrift.css", "./skodun.css", "./forsida.css", "./krutt.css", "./app.js", "./data.js", "./avatar.js", "./scenes.js", "./av3d.js", "./avatar3d.js", "./pets3d.js", "./mascot3d.js", "./pets.js", "./mascot.js", "./krutt.js", "./history.js", "./karfa.js", "./ofnaemi.js", "./uppskrift.js", "./config.js",
  "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/apple-touch-icon.png", "./icons/favicon-64.png", "./icons/icon-maskable-512.png",
  "./img/brand/wish.svg", "./img/brand/week.svg", "./img/brand/cart.svg", "./img/brand/stats.svg", "./img/brand/pot.svg", "./img/brand/recap.svg", "./flat.js", "./food.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && !k.startsWith("av3d")).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // Aldrei geyma gagnabeiðnir (Supabase o.fl.), bara skrár appsins sjálfs.
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Netið fyrst og alltaf spurt hvort skráin hafi breyst (ekki gömul afrit úr vafranum),
  // svo nýjasta útgáfan komi strax inn; skyndiminni ef netið er niðri.
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
