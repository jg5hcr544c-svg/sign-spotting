module.exports = ({ test, open, saved, assert }) => {
  const rel = t => t.p.evaluate(() => document.querySelector("meta[name=release]").content);
  const visit = async t => { await t.p.goto("about:blank"); const a = Date.now(); await t.p.goto(t.ctl.url, { waitUntil: "commit", timeout: 9000 }); await t.p.waitForSelector("#app nav", { timeout: 9000 }); return Date.now() - a; };
  test("stalled Wi-Fi: the saved copy opens", async () => {
    const t = await open({ "signlog-v1": saved({ name: "Kept" }) }, { offline: true }); await t.p.waitForTimeout(2500);
    t.ctl.release = "B"; t.ctl.wifi = "stalled"; const ms = await visit(t); assert.ok(ms < 7000, ms + " ms"); assert.equal((await t.disk()).name, "Kept");
    t.ctl.wifi = "ok"; await visit(t); assert.equal(await rel(t), "B"); await t.close();
  });
  test("slow Wi-Fi: the saved copy opens, and the update is ready next time", async () => {
    const t = await open({ "signlog-v1": saved({}) }, { offline: true }); await t.p.waitForTimeout(2500);
    t.ctl.release = "B"; t.ctl.wifi = "slow"; await visit(t); assert.equal(await rel(t), ""); await t.p.waitForTimeout(4500);
    await t.c.setOffline(true); await visit(t); assert.equal(await rel(t), "B"); await t.close();
  });
};
