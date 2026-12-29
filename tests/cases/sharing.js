module.exports = ({ test, open, saved, assert }) => {
  const on = { on: true, id: "aaaabbbbccccdddd", q: [{ t: "view" }] }, log = [{ s: "w1s0", c: 3, x: "p", t: Date.now(), note: "", sup: "" }];
  const restore = async (an, bk) => { const t = await open({ "signlog-v1": saved({ an, logs: log }) }, { sharing: true }); await t.p.evaluate(v => { S.bk = true; S.bko = { p: 1 }; render(); document.getElementById("rst").value = v; }, JSON.stringify(saved({ an: bk, logs: log }))); t.posts.length = 0; await t.tap("bkrestore"); return t; };
  test("restoring a backup never turns sharing back on", async () => {
    const t = await restore({ on: false, id: "", q: [] }, on); await t.p.evaluate(() => { for (let i = 0; i < 20; i++) track("view", { s: "w1s0" }); anFlush(); }); await t.p.waitForTimeout(200);
    assert.equal((await t.disk()).an.on, false); assert.equal(t.posts.length, 0); await t.close();
  });
  test("restoring a backup leaves sharing on if the student has it on", async () => {
    const t = await restore({ on: true, id: "1111222233334444", q: [] }, { on: false, id: "", q: [] }); const an = (await t.disk()).an; assert.deepEqual([an.on, an.id], [true, "1111222233334444"]); await t.close();
  });
  test("undoing a restore keeps the latest sharing choice", async () => {
    const t = await restore({ on: true, id: "1111222233334444", q: [] }, on);
    await t.p.evaluate(() => { D.an = { on: false, id: "", q: [] }; save(); S.bk = true; S.bko = { p: 1 }; render(); }); await t.tap("bkundo"); assert.equal((await t.disk()).an.on, false); await t.close();
  });
  test("a phone with no sharing choice is still asked after a restore", async () => {
    const t = await restore(undefined, on); const an = (await t.disk()).an; assert.ok(!an || an.on !== true); await t.close();
  });
};
