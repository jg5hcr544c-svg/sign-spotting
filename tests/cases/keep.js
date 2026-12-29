/* Things that must never change: old data loads, and everyday saving works. */
module.exports = ({ test, open, saved, assert, DAY }) => {
  const now = Date.now();
  test("oldest saved format still loads, with ratings kept", async () => {
    const t = await open({ "signlog-v1": { logs: [{ s: "w1s0", c: 4, x: "r", t: now - 9 * DAY, note: "n", sup: "Dr A" }, { s: "w1s1", c: 2, t: now - 8 * DAY }], goal: 7, intro: true } });
    const D = await t.disk(); assert.equal(D.goal, 7);
    assert.deepEqual(D.logs.map(l => [l.s, l.c, l.x, l.sup]), [["w1s0", 4, "p", "Dr A"], ["w1s1", 2, "u", ""]]); assert.deepEqual(t.errors, []); await t.close();
  });
  test("current saved data loads unchanged, sign-offs included", async () => {
    const vf = { n: "Dr B", r: "FY2", g: "1234567", t: now - DAY };
    const D0 = saved({ logs: [{ s: "w1s0", c: 5, x: "p", t: now - 3 * DAY, note: "a “b” é", sup: "Dr A", id: "one", vf }, { s: "w2s0", c: 1, x: "v", t: now - 2 * DAY, note: "", sup: "", id: "two" }], cn: "Sam Lee", cpd: { s: 900, d: {}, ref: "my reflection" }, tyh: [{ t: 1, b: "x", n: "y", p: 50, v: "Pass" }], sv: { pid: "ABC234" } });
    const t = await open({ "signlog-v1": D0 }), D = await t.disk();
    ["logs", "cn", "tyh", "sv", "name", "goal"].forEach(k => assert.deepEqual(D[k], D0[k], k)); assert.equal(D.cpd.ref, "my reflection");
    await t.p.evaluate(() => { S.tab = "sgn"; render(); }); assert.match(await t.p.locator("#app .sgl").innerText(), /Raised JVP[\s\S]*Dr B, FY2 · GMC 1234567/);
    assert.deepEqual(t.errors, []); await t.close();
  });
  test("logging a sign saves it, and undo removes it", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [{ s: "w2s0", c: 3, x: "p", t: now - DAY, note: "", sup: "" }] }) });
    await t.p.evaluate(() => openLog("w2s0")); await t.tap("dx"); await t.tap("dc", 3); await t.tap("logsave");
    let L = (await t.disk()).logs; assert.deepEqual([L.length, L[1].s, L[1].c, L[1].x], [2, "w2s0", 4, "p"]); assert.match(await t.toast(), /^Logged/);
    await t.tap("undo"); assert.equal((await t.disk()).logs.length, 1); await t.close();
  });
  test("a first log of a sign shows the celebration", async () => {
    const t = await open({ "signlog-v1": saved({}) });
    await t.p.evaluate(() => openLog("w2s0")); await t.tap("dx"); await t.tap("dc", 3); await t.tap("logsave");
    assert.equal(await t.p.evaluate(() => S.disc), "w2s0"); await t.close();
  });
  test("restore replaces the logbook and can be undone", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [{ s: "w1s0", c: 3, x: "p", t: now, note: "", sup: "" }] }) });
    await t.p.evaluate(v => { S.bk = true; S.bko = { p: 1 }; render(); document.getElementById("rst").value = v; }, JSON.stringify(saved({ name: "Old", logs: [{ s: "w2s0", c: 3, x: "p", t: now - DAY }, { s: "w2s1", c: 3, x: "p", t: now - DAY + 1 }] })));
    await t.tap("bkrestore"); let D = await t.disk(); assert.deepEqual([D.logs.length, D.name], [2, "Old"]);
    await t.p.evaluate(() => { S.bk = true; S.bko = { p: 1 }; render(); }); await t.tap("bkundo"); D = await t.disk(); assert.deepEqual([D.logs.length, D.logs[0].s], [1, "w1s0"]); await t.close();
  });
  test("damaged data: plain logs are rescued and a copy kept", async () => {
    const raw = JSON.stringify(saved({ logs: [{ s: "w1s0", c: 2, x: "p", t: now - DAY, note: 'say "ah" {x}', sup: "" }, { s: "w2s0", c: 5, x: "s", t: now, note: "", sup: "" }] })).slice(0, -30);
    const t = await open({ "signlog-v1": raw }); const L = (await t.disk()).logs;
    assert.deepEqual(L.map(l => [l.s, l.c, l.note]), [["w1s0", 2, 'say "ah" {x}'], ["w2s0", 5, ""]]); assert.equal(await t.p.evaluate(() => localStorage.ss_damaged), raw); await t.close();
  });
  test("nothing is sent without consent", async () => {
    const t = await open({ "signlog-v1": saved({}) }); await t.p.evaluate(() => { for (let i = 0; i < 20; i++) track("view", { s: "w1s0" }); anFlush(); });
    await t.p.waitForTimeout(200); assert.equal(t.posts.length, 0); await t.close();
  });
  test("offline: the app opens, and a new release arrives when online", async () => {
    const t = await open({ "signlog-v1": saved({}) }, { offline: true }); await t.p.waitForTimeout(2500);
    const rel = () => t.p.evaluate(() => document.querySelector("meta[name=release]").content);
    await t.c.setOffline(true); await t.p.reload(); await t.p.waitForSelector("#app nav"); await t.c.setOffline(false);
    t.ctl.release = "B"; await t.p.reload(); await t.p.waitForSelector("#app nav"); assert.equal(await rel(), "B");
    await t.p.waitForTimeout(500); await t.c.setOffline(true); await t.p.reload(); await t.p.waitForSelector("#app nav"); assert.equal(await rel(), "B"); await t.close();
  });
  test("poor Wi-Fi: a server that never answers falls back to the saved copy", async () => {
    const t = await open({ "signlog-v1": saved({}) }, { offline: true }); await t.p.waitForTimeout(2500);
    t.ctl.wifi = "silent"; await t.p.goto("about:blank"); await t.p.goto(t.ctl.url, { waitUntil: "commit" }); await t.p.waitForSelector("#app nav", { timeout: 9000 }); await t.close();
  });
};
