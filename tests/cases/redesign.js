module.exports = ({ test, open, saved, assert, DAY }) => {
  const now = Date.now(), log = (s, d, c) => ({ s, c: c || 3, x: "p", t: now - d * DAY, note: "", sup: "", id: s + d });
  const guess = p => p.evaluate(() => { const y = S.ty; return { q: y.q.slice(), rar: y.q.map(i => BYID[i].rar), gmc: y.q.map(i => BYID[i].gmc) }; });
  test("a new student's first quizzes are common signs, two from the placement", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [], plc: "Respiratory" }) });
    for (let i = 0; i < 6; i++) { await t.p.evaluate(() => gsNew()); const g = await guess(t.p); assert.deepEqual(g.rar, ["C", "C", "C", "C", "C"]); assert.equal(new Set(g.q).size, 5); assert.ok(g.gmc.filter(x => x === "Respiratory").length >= 2); }
    await t.close();
  });
  test("a good round opens less common signs, a poor one doesn't, and the last group stays at rare", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [] }) });
    const round = async n => { await t.p.evaluate(n => { gsNew(); const y = S.ty; y.i = 4; y.q.forEach((q, i) => { y.ans[i] = i < n ? q : ""; }); render(); }, n); await t.tap("gsnext"); return (await t.disk()).gst || 0; };
    assert.equal(await round(3), 0); assert.equal(await round(4), 1); assert.equal(await round(5), 2); assert.equal(await round(5), 2); await t.close();
  });
  test("a student who has logged every common sign still gets a full quiz", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [] }) });
    const n = await t.p.evaluate(() => { D.logs = SIGNS.filter(g => g.rar === "C").map((g, i) => ({ s: g.id, c: 3, x: "p", t: Date.now() - i * 1000, note: "", sup: "" })); build(); gsNew(); return new Set(S.ty.q).size; });
    assert.equal(n, 5); await t.close();
  });
  test("first visit: the picture on Home is the first question, and never names the sign", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [], plc: "Respiratory" }) }); const id = await t.p.locator(".sphf .spgo").getAttribute("data-fv");
    const nm = await t.p.evaluate(i => BYID[i].n, id); assert.ok(!(await t.p.locator("#app").innerText()).toLowerCase().includes(nm.toLowerCase()));
    assert.equal(await t.p.locator(".sphf [data-db=open]").count(), 1); await t.p.locator(".sphf .spgo").click(); assert.equal((await guess(t.p)).q[0], id); await t.close();
  });
  test("every sign page keeps its links, station, fact, next sign and log button", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [log("w1s0", 3, 1), log("w1s0", 1, 2)] }) });
    const bad = await t.p.evaluate(async () => { const B = []; for (const g of SIGNS) { S.det = g.id; S.dtab = "spot"; render(); await new Promise(r => setTimeout(r, 0)); const o = document.getElementById("detov"), c = s => o.querySelectorAll(s).length;
      if (!c(".mk") || !c('[data-act=logopen]') || /data-act="typrac"/.test(tyPracCard(g)) && !c(".mkr [data-act=typrac]") || (g.links || []).length && !c("a[href]") || c(".pgr ~ .typrc,.pgr ~ .upn") || o.querySelector(".demow") && o.querySelector(".sgl") && !(o.querySelector(".demow").compareDocumentPosition(o.querySelector(".sgl")) & 4)) B.push(g.n); } return B; });
    assert.deepEqual(bad, []); await t.p.evaluate(() => { S.det = "w1s0"; render(); }); assert.match(await t.p.locator(".mkh").innerText(), /seen this twice\. Last rated 2 out of 5/); assert.deepEqual(t.errors, []); await t.close();
  });
  test("Present: marking opens the viva, and only a miss joins the revise list", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [] }) });
    for (const [n, want] of [[2, false], [1, false], [0, true]]) { await t.p.evaluate(() => { S.det = "w1s0"; S.dtab = "say"; S.r3say = null; render(); }); await t.p.locator("[data-r3say]:visible").click(); await t.p.locator('[data-r3pm="' + n + '"]').click(); await t.p.waitForTimeout(400);
      assert.equal(await t.p.evaluate(() => S.dtab), "aware"); assert.equal(!!((await t.disk()).tyrev || {}).w1s0, want); await t.p.evaluate(() => { S.det = null; render(); }); }
    await t.close();
  });
  test("Home: one safety line, and Later quietens it without losing the backup sheet", async () => {
    const t = await open({ "signlog-v1": saved({ it: now - 30 * DAY, logs: Array.from({ length: 12 }, (_, i) => log("w1s0", i + 1)) }) });
    assert.equal(await t.p.locator(".unline").count(), 1); assert.equal(await t.p.locator("#app .a2h:visible, #app .bkc:visible, #app .pfbrow:visible").count(), 0);
    await t.p.locator(".unl").click(); await t.p.waitForTimeout(300); assert.equal(await t.p.locator('[data-act="bkdl"]:visible').count(), 1); assert.match(await t.p.locator(".sheet").innerText(), /Add to Home Screen/); await t.tap("bkclose");
    await t.p.locator(".unx").click(); await t.p.waitForTimeout(200); assert.equal(await t.p.locator(".unline").count(), 0); assert.equal((await t.disk()).logs.length, 12); await t.close();
  });
  test("solo surprise case: names stay hidden until asked for", async () => {
    const t = await open({ "signlog-v1": saved({ logs: [] }) });
    const s = await t.p.evaluate(() => { const c = tyCases().find(c => c.s.every(i => ART[BYID[i].n] && GSNO.indexOf(BYID[i].n) < 0)), st = tyCaseSt(c, "s"); st.rnd = 1; tyRun(st); S.ty.step = 2; render(); return st.s.map(i => BYID[i].n); });
    const tx = async () => (await t.p.locator(".tyov .fx").innerText()).toLowerCase(); assert.ok(await t.p.locator('[data-act="fxname"]').count() > 0);
    for (let i = await t.p.locator('[data-act="fxname"]').count(); i > 0; i--) await t.p.locator('[data-act="fxname"]').first().click();
    const x = await tx(); s.forEach(n => assert.ok(x.includes(n.toLowerCase()), n)); await t.close();
  });
};
