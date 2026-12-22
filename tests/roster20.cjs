// Verify the original seven guest additions in the current roster load, validate, render, and fight in browser.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.GAME_URL || "http://127.0.0.1:8081/";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      let q = [], now = 0;
      window.requestAnimationFrame = (fn) => q.push(fn);
      window.ticks = (n) => { while (n-- > 0) { now += 1000 / 60; q.splice(0).forEach((cb) => cb(now)); } };
    });
    await p.goto(url);
    const result = await p.evaluate(() => {
      const E = GameEngine, R = Renderer, REG = FighterRegistry;
      const check = (yes, name) => { if (!yes) throw Error(name); };
      check(GAME_DATA.FIGHTERS.length === 30, "expected 30 fighters, got " + GAME_DATA.FIGHTERS.length);
      const tap = (k) => { E.setInputKey(k, true); E.setInputKey(k, false); };
      const ids = ["sanji", "whitebeard", "roger", "naruto", "sasuke", "madara", "tobi"];
      for (const id of ids) {
        const def = REG.getById(id);
        check(REG.validateBlueprint(def).valid, "blueprint " + id);
        for (const st of ["idle", "block", "run", "jump", "victory", "ko"]) {
          const pose = R.getPose({ def, slot: 0, x: 500, y: 600, facing: 1, state: st, stateTime: 0.1 }, 1);
          check(Number.isFinite(pose.headX + pose.rHandX + pose.rFootX), id + " " + st);
        }
        for (const [i, key] of ["KeyR", "KeyC", "Space", "KeyF"].entries()) {
          E.startMatch({ mode: "versus", p1Id: id, p2Id: "kurogami" });
          const w = E.getWorld(); w.phase = "fighting";
          const [a, b] = w.fighters; a.x = 500; b.x = 580; a.energy = 100;
          ticks(2); tap(key); ticks(2);
          const m = i === 3 ? def.ult : def.specials[i];
          check(a.energy === 100 - m.cost, "cost " + id + " " + key);
          ticks(180);
          check(b.hp < b.maxHp, "hit " + id + " " + key);
          check(a.state !== "special" && a.state !== "ult", "recover " + id + " " + key);
        }
      }
      return { fighters: GAME_DATA.FIGHTERS.length, status: "PASS" };
    });
    console.log(result);

    await p.goto(url + "studio.html");
    assert.equal(await p.locator("#roster-count").textContent(), "30");
    for (const name of ["Vinsmoke Sanji", "Whitebeard", "Gol D. Roger", "Naruto Uzumaki", "Sasuke Uchiha", "Madara Uchiha", "Tobi"]) {
      await p.locator(".r-btn").filter({ hasText: name }).first().click();
      await p.locator("#btn-validate").click();
      const st = await p.locator("#studio-status").textContent();
      assert(st.includes("VALID Blueprint"), name + " invalid: " + st);
    }
    assert.deepEqual(errors, []);
    console.log("Browser Studio & seven prior guest fighters passed");
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
