/* Behaviour checks for Sign Spotter. Not part of the app: no page loads this folder.
   Needs Node and Playwright on the computer running it. All outside addresses are blocked,
   so no usage data can reach the real collector.
     node tests/run.js                      test this copy
     node tests/run.js signoff              only the cases in tests/cases/signoff.js
     APP_DIR=/path/to/other node tests/run.js   test another copy, such as the live version */
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib"), assert = require("assert");
const { chromium, devices } = require("playwright");
const ROOT = path.resolve(process.env.APP_DIR || path.join(__dirname, ".."));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };

/* A small web server that can pretend to be a new release or poor Wi-Fi */
function serve() {
  const ctl = { release: "", wifi: "ok" };
  const srv = http.createServer((q, s) => {
    let u = q.url.split("?")[0]; if (u === "/") u = "/index.html";
    const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
    let b = fs.readFileSync(f);
    if (u === "/index.html") b = Buffer.from(b.toString().replace("</head>", '<meta name="release" content="' + ctl.release + '"></head>'));
    if (u === "/config.js" && ctl.sharing) b = Buffer.from('window.ANALYTICS_URL="https://collector.test/"'); /* a made-up address, blocked below */
    const z = zlib.gzipSync(b, { level: 1 });
    const head = { "content-type": TYPES[path.extname(f)] || "text/plain", "content-encoding": "gzip", "content-length": z.length, "cache-control": "no-cache" };
    if (u === "/index.html" && ctl.wifi === "stalled") { s.writeHead(200, head); s.write(z.subarray(0, 60000)); return; }
    if (u === "/index.html" && ctl.wifi === "silent") return;
    if (u === "/index.html" && ctl.wifi === "slow") { s.writeHead(200, head); s.write(z.subarray(0, 60000)); return setTimeout(() => s.end(z.subarray(60000)), 6000); }
    s.writeHead(200, head); s.end(z);
  });
  return new Promise(ok => srv.listen(0, () => { ctl.url = "http://localhost:" + srv.address().port + "/"; ok(ctl); }));
}

const DAY = 864e5;
const saved = x => Object.assign({ logs: [], goal: 10, intro: true, bonus: 0, qdone: {}, lvl: 1, name: "Sam", bn: 1, it: Date.now() - 9 * DAY, an: { on: false, id: "", q: [] }, v: 2 }, x);

(async () => {
  const browser = await chromium.launch({ args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost"] });
  async function open(store, o) {
    o = o || {};
    const ctl = await serve(), c = await browser.newContext(Object.assign({}, devices["iPhone 13"], { deviceScaleFactor: o.scale || 1, serviceWorkers: o.offline ? "allow" : "block", acceptDownloads: true }));
    ctl.sharing = o.sharing; const posts = [], errors = [];
    if (!o.offline) await c.route(u => u.hostname !== "localhost", r => { if (r.request().method() === "POST") { posts.push(r.request().postData()); return r.fulfill({ body: "ok" }); } return r.abort(); });
    await c.addInitScript(s => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const k in s) localStorage.setItem(k, s[k]); } },
      Object.fromEntries(Object.entries(store || {}).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)])));
    const p = await c.newPage();
    p.on("pageerror", e => errors.push(e.message)); p.on("dialog", d => d.accept());
    await p.goto(ctl.url); await p.waitForSelector("#app nav"); await p.waitForTimeout(500);
    const tap = async (act, n) => { await p.locator('[data-act="' + act + '"]:visible').nth(n || 0).click({ timeout: 5000 }); await p.waitForTimeout(250); };
    const disk = () => p.evaluate(() => JSON.parse(localStorage.getItem("signlog-v1")));
    const fill = () => p.evaluate(() => { let n = 5e5, i = 0; while (n >= 1) { try { localStorage.setItem("fill" + i++, "x".repeat(n)); } catch (e) { n = Math.floor(n / 2); } } });
    return { p, c, ctl, posts, errors, tap, disk, fill, toast: () => p.evaluate(() => S.toast), close: () => c.close() };
  }
  const only = process.argv[2], cases = [];
  const test = (name, fn) => cases.push([name, fn]);
  fs.readdirSync(path.join(__dirname, "cases")).sort().forEach(f => { if (!only || f === only + ".js") require("./cases/" + f)({ test, open, saved, assert, DAY }); });
  let bad = 0, next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => {
    while (next < cases.length) {
      const [n, f] = cases[next++];
      try { await f(); console.log("ok    " + n); } catch (e) { bad++; console.log("FAIL  " + n + "\n      " + String(e.message).split("\n").slice(0, 6).join("\n      ")); }
    }
  }));
  console.log(cases.length - bad + " of " + cases.length + " passed");
  process.exit(bad ? 1 : 0);
})();
