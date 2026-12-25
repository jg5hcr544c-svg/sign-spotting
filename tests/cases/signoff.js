module.exports = ({ test, open, saved, assert, DAY }) => {
  const now = Date.now(), log = (s, d, sup) => ({ s, c: 3, x: "p", t: now - d * DAY, note: "", sup, id: s + d });
  test("a sign-off covers only the log shown, and supervisor names stay", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [log("w1s0", 9, "Dr Jones"), log("w1s0", 2, "Dr Patel"), log("w2s0", 1, "")] }) });
    await t.p.evaluate(() => { S.tab = "sgn"; render(); }); await t.tap("sgstart"); await t.tap("sgall"); await t.tap("sgdoc"); await t.tap("sgtick", 0); await t.tap("sgtick", 1);
    await t.p.fill("#sgsn", "Dr New"); await t.p.fill("#sggmc", "1234567"); await t.tap("sgconfirm"); await t.tap("sgfin");
    const L = (await t.disk()).logs; assert.deepEqual(L.map(l => [l.id, l.sup, l.vf ? l.vf.n + l.vf.g : ""]), [["w1s09", "Dr Jones", ""], ["w1s02", "Dr Patel", "Dr New1234567"], ["w2s01", "Dr New", "Dr New1234567"]]);
    assert.match(await t.p.locator("#app .sghero").innerText(), /^2\s+signed off\s+0\s+waiting/); await t.close();
  });
};
