/* Sign Spotter service worker: makes the app open and work offline on the ward.
   - Pages: network first (so updates arrive quickly), falling back to the saved copy when offline
     or when the page has not fully arrived within 4 seconds.
   - Other same-origin files: served from the saved copy straight away, refreshed in the background.
   Bump VERSION whenever you deploy a new index.html so old copies are cleared. */
var VERSION = "ss-3.1-117";
// Atlas drawings live in their own cache, so a new release only downloads the drawings that changed
var ART = "ss-art", PICS = ["atlas/cereb-finger-nose.svg?v=65dfc0", "atlas/cereb-heel-shin.svg?v=4380de", "atlas/cereb-ddk.svg?v=1a37c7", "atlas/cereb-intention.svg?v=8bda5f", "atlas/cereb-gait.svg?v=cc1089", "atlas/cereb-truncal.svg?v=59f8cb", "atlas/cereb-tone.svg?v=b64545", "atlas/cereb-gaze.svg?v=f07751", "atlas/cereb-speech.svg?v=0ec5c4", "atlas/cereb-checking.svg?v=e648b9", "atlas/cereb-pendular.svg?v=85b3c6", "atlas/cereb-decomposition.svg?v=c294ac", "atlas/fourat.svg?v=13e4b7", "atlas/fluid.svg?v=9ff02d", "atlas/fluidren.svg?v=f026ee", "atlas/termsec.svg?v=564081", "atlas/news2.svg?v=9162bf", "atlas/gcs.svg?v=2f77eb", "atlas/gals.svg?v=262abc", "atlas/dysph.svg?v=563232", "atlas/dysar.svg?v=7a0c13", "atlas/aaa.svg?v=512070", "atlas/acanth.svg?v=f72541", "atlas/access.svg?v=56eafa", "atlas/acro.svg?v=5f69a5", "atlas/addison.svg?v=2a10fc", "atlas/ali.svg?v=00be8d", "atlas/ali-dark.svg?v=bca520", "atlas/anaph.svg?v=af0f9d", "atlas/anaph-dark.svg?v=81ef49", "atlas/angst.svg?v=f9bfbc", "atlas/apexbeat.svg?v=c024c3", "atlas/ascites.svg?v=b95b23", "atlas/aspost.svg?v=83722a", "atlas/asterixis.svg?v=f2514e", "atlas/avf.svg?v=751ca9", "atlas/blad.svg?v=952e60", "atlas/bowel.svg?v=c92fdb", "atlas/bpmeas.svg?v=c48952", "atlas/breast.svg?v=e703f5", "atlas/bronch.svg?v=bbef57", "atlas/cach.svg?v=036ad3", "atlas/caput.svg?v=29f13f", "atlas/carot.svg?v=9fdea2", "atlas/carpal.svg?v=78904b", "atlas/cellul-dark.svg?v=bd382b", "atlas/cellul.svg?v=94c268", "atlas/cereb.svg?v=2e7f7a", "atlas/chvo.svg?v=2d5d1c", "atlas/claw.svg?v=855830", "atlas/club.svg?v=d68a7e", "atlas/cnodes.svg?v=3fcf97", "atlas/cog.svg?v=29e36d", "atlas/crack.svg?v=02e6b8", "atlas/crt.svg?v=ed40a5", "atlas/cush.svg?v=949694", "atlas/cvc.svg?v=fc60eb", "atlas/cyan.svg?v=35654d", "atlas/dermato.svg?v=b2ba21", "atlas/dermato-dark.svg?v=1573ca", "atlas/diabft.svg?v=315886", "atlas/driver.svg?v=1cb73b", "atlas/droop-lmn.svg?v=9a6c1d", "atlas/droop.svg?v=52bb79", "atlas/drug.svg?v=465d62", "atlas/drug-dark.svg?v=0d3b2d", "atlas/dupuy.svg?v=d559b2", "atlas/dvt.svg?v=e98841", "atlas/eczpso.svg?v=169f24", "atlas/eczpso-dark.svg?v=84d346", "atlas/edm.svg?v=06729e", "atlas/effu.svg?v=213714", "atlas/endocarditis.svg?v=92860a", "atlas/enod.svg?v=1ef7d0", "atlas/enod-dark.svg?v=be99df", "atlas/esm.svg?v=f03e95", "atlas/expan.svg?v=c15a72", "atlas/eyemov.svg?v=1d150d", "atlas/faec.svg?v=e90080", "atlas/fatig.svg?v=d8fc7a", "atlas/fine.svg?v=aeb5d4", "atlas/footdrop.svg?v=ba316a", "atlas/gaitaid.svg?v=e7871a", "atlas/gaits-1.svg?v=14accf", "atlas/gaits-2.svg?v=627ed0", "atlas/gaits-3.svg?v=0b8586", "atlas/gaits-4.svg?v=dba55e", "atlas/gaits.svg?v=a48429", "atlas/glove.svg?v=640284", "atlas/goitre.svg?v=ec51d9", "atlas/gynae.svg?v=8516c3", "atlas/heave.svg?v=0ed818", "atlas/heberd.svg?v=192421", "atlas/hepat.svg?v=5c6f59", "atlas/hernia.svg?v=461ea9", "atlas/hotjoint.svg?v=fdf8bc", "atlas/hotjoint-dark.svg?v=7dab73", "atlas/hyper.svg?v=57fc68", "atlas/hyperr.svg?v=b859fd", "atlas/hypinf.svg?v=11b9f8", "atlas/hypo.svg?v=6a9f8f", "atlas/hypog.svg?v=fd0145", "atlas/inattention.svg?v=5d9ce3", "atlas/jaund.svg?v=7eda9c", "atlas/jvp.svg?v=740599", "atlas/kernig.svg?v=b5174a", "atlas/kid.svg?v=067a76", "atlas/kneeoa.svg?v=6dfff7", "atlas/koil.svg?v=53d5d1", "atlas/leuk.svg?v=3f3ee6", "atlas/lipo.svg?v=597354", "atlas/lmn.svg?v=e02422", "atlas/lobect.svg?v=b70cd7", "atlas/malar_g.svg?v=379a86", "atlas/malar_g-dark.svg?v=22f8c0", "atlas/mass.svg?v=184f5a", "atlas/mdm.svg?v=07da28", "atlas/mech.svg?v=a3db28", "atlas/melaena.svg?v=d59648", "atlas/mole.svg?v=1a0ebe", "atlas/murph.svg?v=3ab935", "atlas/myop.svg?v=f82109", "atlas/neckst.svg?v=6efda9", "atlas/nodes.svg?v=3c53c8", "atlas/nof.svg?v=58faa0", "atlas/nyst.svg?v=48176a", "atlas/opioid.svg?v=71fe73", "atlas/pad.svg?v=f57a3f", "atlas/pallor.svg?v=347a20", "atlas/palmery.svg?v=28aeba", "atlas/palmery-dark.svg?v=b3cd1b", "atlas/pansys.svg?v=b2f528", "atlas/papil.svg?v=eeb356", "atlas/pdcath.svg?v=64a797", "atlas/perit.svg?v=de5384", "atlas/petech-dark.svg?v=18e9fd", "atlas/petech.svg?v=14d167", "atlas/phleb.svg?v=63013d", "atlas/phleb-dark.svg?v=0e825f", "atlas/pitting.svg?v=4950d3", "atlas/plantar.svg?v=23f73e", "atlas/postbp.svg?v=683b7b", "atlas/postural.svg?v=9ab85f", "atlas/pressure.svg?v=02f14a", "atlas/pron.svg?v=59853c", "atlas/psor.svg?v=f3e7c6", "atlas/ptosis.svg?v=412b74", "atlas/pulsech.svg?v=fcd549", "atlas/rahand.svg?v=2f3214", "atlas/redeye.svg?v=4b3390", "atlas/reflex.svg?v=eb1b62", "atlas/renal.svg?v=49cc18", "atlas/rest.svg?v=7808b8", "atlas/retino.svg?v=c64549", "atlas/rfd.svg?v=ceb5d5", "atlas/rinne.svg?v=d58d91", "atlas/romberg.svg?v=770e68", "atlas/roth.svg?v=9aa317", "atlas/rovs.svg?v=4693b2", "atlas/rub.svg?v=7f1c3d", "atlas/s3.svg?v=0b295a", "atlas/s4.svg?v=151e4e", "atlas/sacral.svg?v=2c89a0", "atlas/saddle.svg?v=0938b5", "atlas/scar.svg?v=bba0cc", "atlas/scler.svg?v=9da5bb", "atlas/scler-dark.svg?v=6243db", "atlas/scrotal.svg?v=631f2f", "atlas/sens.svg?v=fb6016", "atlas/senslev.svg?v=490f9e", "atlas/sepsis-dark.svg?v=8efdfa", "atlas/sepsis.svg?v=9732d6", "atlas/slr.svg?v=b42a46", "atlas/spider.svg?v=67736f", "atlas/spider-dark.svg?v=1e01d7", "atlas/splen.svg?v=9c2c2a", "atlas/stoma.svg?v=0e225b", "atlas/stony.svg?v=07aa4a", "atlas/strid.svg?v=180e42", "atlas/svco.svg?v=60346b", "atlas/swallow.svg?v=532587", "atlas/synov.svg?v=cdaab1", "atlas/synov-dark.svg?v=ba0230", "atlas/tburg.svg?v=6417d4", "atlas/ted.svg?v=c9545c", "atlas/temporal.svg?v=44d680", "atlas/tend.svg?v=fcee95", "atlas/tens.svg?v=0d4de5", "atlas/thrush.svg?v=47846c", "atlas/tone.svg?v=ebaebe", "atlas/tong.svg?v=9eacec", "atlas/tophi.svg?v=44fe00", "atlas/trach.svg?v=e1a636", "atlas/trans.svg?v=5b0dbd", "atlas/uraem.svg?v=5667b9", "atlas/varicose.svg?v=310c58", "atlas/vasc-dark.svg?v=6248e1", "atlas/vasc.svg?v=eb4b41", "atlas/virch.svg?v=427653", "atlas/vocal.svg?v=4a5995", "atlas/wheeze.svg?v=54ee3a", "atlas/xanth.svg?v=50625d", "atlas/zoster.svg?v=3f28c7","atlas/asterixis-move.svg?v=829e57","atlas/rest-move.svg?v=160334","atlas/postural-move.svg?v=345dc0","atlas/cog-move.svg?v=418db2","atlas/pron-move.svg?v=4aca24","atlas/nyst-move.svg?v=b2868d","atlas/tong-move.svg?v=a1274d","atlas/reflex-move.svg?v=a2386f","atlas/plantar-move.svg?v=016919","atlas/gaits-move.svg?v=0e7228","atlas/gaits-1-move.svg?v=b4abe3","atlas/gaits-2-move.svg?v=520d9a","atlas/gaits-3-move.svg?v=0dbdb8","atlas/gaits-4-move.svg?v=fa68eb","atlas/fatig-move.svg?v=be4925","atlas/eyemov-move.svg?v=2ebaf4","atlas/ptosis-move.svg?v=f16139","atlas/cereb-move.svg?v=1f9421","atlas/romberg-move.svg?v=762d05","atlas/footdrop-move.svg?v=573eeb","atlas/myop-move.svg?v=507869","atlas/jvp-move.svg?v=759518","atlas/pulsech-move.svg?v=876d84","atlas/heave-move.svg?v=d78a56","atlas/aaa-move.svg?v=d1bdf6","atlas/crt-move.svg?v=31f667","atlas/expan-move.svg?v=372077","atlas/access-move.svg?v=6046e8","atlas/tburg-move.svg?v=75eb71"];
var CORE = ["./", "index.html", "config.js?v=3.1.117", "manifest.json", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      // Add files one by one so a missing optional file (e.g. config.js) doesn't block offline support
      return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== ART; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }).then(function () { savePics(); })
  );
});

// Data Saver on, or a 2G connection: don't download every drawing in the background.
// Drawings a student opens are still saved as they view them (see the fetch handler below).
// Browsers without this information (e.g. iPhone Safari) carry on as before.
function lowData() {
  var n = self.navigator && self.navigator.connection;
  return !!(n && (n.saveData || /(^|-)2g$/.test(n.effectiveType || "")));
}
var picsDone = false, picsRun = null;

// Save the drawings for offline use, a few at a time, and drop old ones (only one run at a time)
function savePics() {
  if (picsRun) return picsRun;
  var skip = lowData();
  return picsRun = caches.open(ART).then(function (c) {
    return c.keys().then(function (ks) {
      var want = PICS.map(function (p) { return new URL(p, self.registration.scope).href; }), have = ks.map(function (k) { return k.url; });
      ks.forEach(function (k) { if (want.indexOf(k.url) < 0) c.delete(k); });
      var todo = skip ? [] : want.filter(function (u) { return have.indexOf(u) < 0; });
      var failed = false;
      function next() { var u = todo.shift(); return u ? c.add(u).catch(function () { failed = true; }).then(next) : null; }
      // Finished only if nothing was skipped or failed (a poor connection tries the rest on the next open)
      return Promise.all([next(), next(), next(), next()]).then(function () { if (!skip && !failed) picsDone = true; });
    });
  }).catch(function () {}).then(function () { picsRun = null; });
}

function timeout(ms) { return new Promise(function (_, rej) { setTimeout(rej, ms); }); }

self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var url = new URL(r.url);
  if (url.origin !== location.origin) return; // leave analytics, fonts etc. alone

  if (r.mode === "navigate") {
    // Only the app itself is kept for offline use, so the admin page or an error page can never replace it
    if (!/\/(index\.html)?$/.test(url.pathname)) return;
    // Wait for the whole page, not just its first bytes: ward Wi-Fi often connects and then stalls
    var net = fetch(r), fresh = net.then(function (res) {
      if (!res.ok) return res;
      var copy = res.clone();
      return res.clone().arrayBuffer().then(function () {
        e.waitUntil(caches.open(VERSION).then(function (c) { return c.put("index.html", copy); }).catch(function () {}));
        return res;
      });
    });
    e.waitUntil(fresh.catch(function () {})); // a slow update still finishes, ready for next time
    // Once the page itself has arrived (never competing with it), save any drawings skipped earlier (Data Saver, 2G or a failed download)
    e.waitUntil(fresh.then(function (res) { if (res.ok && !picsDone && !lowData()) return savePics(); }).catch(function () {}));
    e.respondWith(
      caches.match("index.html").then(function (m) { return m || caches.match("./"); }).then(function (saved) {
        if (!saved) return net; // nothing saved yet, so show the page as it arrives
        return Promise.race([fresh, timeout(4000)]).then(function (res) {
          // Temporary server errors are not network rejections; keep the last working app.
          return res.status >= 500 && res.status < 600 ? saved : res;
        }).catch(function () { return saved; });
      })
    );
    return;
  }

  if (/\/atlas\/[^/]+\.svg$/.test(url.pathname)) {
    e.respondWith(caches.match(r).then(function (hit) {
      return hit || fetch(r).then(function (res) { if (res.ok) { var copy = res.clone(); caches.open(ART).then(function (c) { c.put(r, copy); }); } return res; });
    }));
    return;
  }

  e.respondWith(
    caches.match(r).then(function (hit) {
      var net = fetch(r).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
