module.exports = ({ test, open, saved, assert, DAY }) => {
  const now = Date.now(), vf = { n: "Dr {B}", r: "FY2", g: "1234567", t: now };
  const D0 = saved({ logs: [{ s: "w1s0", c: 5, x: "p", t: now - 3 * DAY, note: "a", sup: "Dr A", id: "one", vf }, { s: "w2s0", c: 1, x: "v", t: now, note: "", sup: "", id: "two" }] }), raw = JSON.stringify(D0);
  const rescue = async r => { const t = await open({ "signlog-v1": r }); const L = (await t.disk()).logs; assert.deepEqual(L, D0.logs); await t.close(); };
  test("damaged data: signed logs are rescued with their sign-off", () => rescue(raw.slice(0, -30)));
  test("damaged data: logs are rescued when the damage is at the start", () => rescue('{"bad:' + raw.slice(1)));
  test("damaged data: logs are rescued when only the ending is wrong", () => rescue(raw.slice(0, -1) + ",}"));
  const add = async (t, id) => { await t.p.evaluate(i => openLog(i), id); await t.tap("dx"); await t.tap("dc", 3); await t.tap("logsave"); };
  test("full storage: every failed log warns and shows no success", async () => {
    const t = await open({ "signlog-v1": D0 }); await t.fill();
    for (const id of ["w3s0", "w3s1", "w1s0"]) { await add(t, id); assert.match(await t.toast() || "", /^(Your phone is out of storage|Private browsing)/, id); assert.equal(await t.p.evaluate(() => S.disc || S.up), null); await t.p.waitForTimeout(2500); }
    await t.p.evaluate(() => { Object.keys(localStorage).filter(k => /^fill/.test(k)).forEach(k => localStorage.removeItem(k)); }); await add(t, "w3s2"); assert.equal((await t.disk()).logs.length, 6, "earlier logs are kept once there is room"); await t.close();
  });
  test("full storage: a sign-off that can't be saved isn't shown as done", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [D0.logs[1], { s: "w1s0", c: 3, x: "p", t: now - DAY, note: "", sup: "", id: "x" }] }) }); await t.fill();
    await t.p.evaluate(() => { S.tab = "sgn"; render(); }); await t.tap("sgstart"); await t.tap("sgsel"); await t.tap("sgdoc"); await t.tap("sgtick"); await t.p.fill("#sgsn", "Dr New"); await t.p.fill("#sggmc", "1234567"); await t.tap("sgconfirm");
    assert.equal(await t.p.evaluate(() => S.sg.ph), "doc"); assert.match(await t.toast(), /out of storage|Private/); assert.equal(await t.p.evaluate(() => D.logs.some(l => l.vf)), false);
    await t.p.evaluate(() => localStorage.removeItem("fill0")); await t.tap("sgconfirm"); assert.equal((await t.disk()).logs.filter(l => l.vf).length, 1); await t.close();
  });
};
