// Býr til smámyndir fígúrusmiðsins (img/av3/*.webp) með þrívíddarteiknaranum.
// Keyrt úr rót verkefnisins:  node tools/bake-thumbs.js   (þarf Playwright)
// Endurgera þegar lögun hára, augna, hatta o.s.frv. breytist í avatar3d.js.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."), OUT = path.join(ROOT, "img/av3");
const T = { ".html": "text/html", ".js": "text/javascript" };
(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
    if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); });
  }).listen(0, "127.0.0.1");
  await new Promise(r => srv.once("listening", r));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on("pageerror", e => console.log("Villa:", e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/tools/bake-thumbs.html`);
  await p.waitForFunction(() => window.ready);
  fs.mkdirSync(OUT, { recursive: true });
  const list = await p.evaluate(() => bakeList());
  for (const [t, v] of list) {
    const url = await p.evaluate(([t, v]) => bakeOne(t, v), [t, v]);
    fs.writeFileSync(path.join(OUT, `${t}-${v}.webp`), Buffer.from(url.split(",")[1], "base64"));
    process.stdout.write(".");
  }
  console.log(`\n${list.length} myndir í img/av3/`);
  await b.close(); srv.close();
})();
