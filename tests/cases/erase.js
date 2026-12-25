module.exports = ({ test, open, saved, assert }) => {
  test("erase removes every copy of the logbook", async () => {
    const old = JSON.stringify(saved({ logs: [{ s: "w1s0", c: 3, x: "p", t: 5, note: "SECRET" }] }));
    const t = await open({ "signlog-v1": old, ss_prev: old, ss_damaged: old }); await t.p.evaluate(() => { S.about = true; S.r5ab = true; render(); });
    await t.tap("reset"); assert.ok(await t.p.evaluate(() => localStorage.ss_prev), "first tap only asks"); await t.tap("reset");
    assert.equal(await t.p.evaluate(() => Object.values(localStorage).join().includes("SECRET")), false); assert.equal((await t.disk()).name, "Sam"); assert.deepEqual(t.errors, []); await t.close();
  });
};
