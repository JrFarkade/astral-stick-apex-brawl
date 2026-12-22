// Exercise Red-Haired Shanks with a controlled animation clock, live input, touch emulation and Studio.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const url = process.env.GAME_URL || "http://127.0.0.1:8081/";
const shotDir = process.env.SHOT_DIR || null;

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
    console.log(await p.evaluate(() => {
      const E = GameEngine, def = CharacterRegistry.getById("shanks");
      const check = (yes, name) => { if (!yes) throw Error(name); };
      const click = (s) => document.querySelector(s).click();
      check(GAME_DATA.FIGHTERS.length === 30, "roster 30: " + GAME_DATA.FIGHTERS.length);
      check(FighterRegistry.validateBlueprint(def).valid, "schema");
      ticks(2); click("[data-mode=versus]"); click("[data-id=shanks]");
      check(document.querySelectorAll(".preview-techniques button").length === 4, "preview count");
      for (const b of document.querySelectorAll(".preview-techniques button")) { b.click(); ticks(5); }
      click("#btn-start-match"); click("#btn-wait-start"); ticks(80);
      check(E.getWorld().fighters[0].def.id === "shanks", "roster selection");

      const sounds = [];
      const play = AudioFX.playRecipe.bind(AudioFX);
      AudioFX.playRecipe = (spec, fallback) => { if (spec) sounds.push(spec); return play(spec, fallback); };

      let w, a, b;
      function start(distance = 180, reverse = false) {
        E.startMatch({ mode: "versus", p1Id: reverse ? "kurogami" : "shanks", p2Id: reverse ? "shanks" : "kurogami" });
        w = E.getWorld(); w.phase = "fighting";
        [a, b] = reverse ? [...w.fighters].reverse() : w.fighters;
        a.x = reverse ? 960 : 300;
        b.x = a.x + a.facing * distance;
        a.energy = 100;
      }
      function tap(key) { E.setInputKey(key, true); E.setInputKey(key, false); }
      function checkOneArm(label, f = a) {
        const pose = Renderer.getPose(f, w.time);
        check(pose.armCount === 1 && pose.missingArm === "left", "one-arm invariant " + label);
        check(pose.lElbowX === pose.shoulderX && pose.lElbowY === pose.shoulderY, "left elbow pinned " + label);
        check(pose.lHandX === pose.shoulderX && pose.lHandY === pose.shoulderY, "left hand pinned " + label);
        check(pose.saber && pose.saber.id === 0, "single saber " + label);
        check(Number.isFinite(pose.saber.x + pose.saber.y + pose.saber.r), "finite saber " + label);
        check(Number.isFinite(pose.cape.lag + pose.cape.spread + pose.cape.lift), "finite cape " + label);
        return pose;
      }

      // Check one-arm & sheathed saber invariant across EVERY state in BOTH facings
      for (const reverse of [false, true]) {
        start(200, reverse);
        const idle = checkOneArm("idle " + reverse);
        check(idle.saber.socket === "waist", "sheathed at idle");
        for (const state of ["idle", "run", "jump", "fall", "dash", "block", "charge", "transform", "hitstun", "guardbreak", "victory", "ko"]) {
          checkOneArm(state + " rev=" + reverse, { ...a, state, stateTime: 0.12 });
        }
      }

      // Normal combo 3-hit chain + saber draw & recovery
      start(90);
      tap("KeyZ"); ticks(7);
      check(checkOneArm("combo0").saber.socket === "right", "drawn on attack");
      check(b.hp === b.maxHp - 33, "combo0 dmg " + (b.maxHp - b.hp));
      tap("KeyZ"); ticks(22);
      check(b.hp === b.maxHp - 73, "combo1 dmg " + (b.maxHp - b.hp));
      tap("KeyZ"); ticks(35);
      check(b.hp === b.maxHp - 125, "combo2 dmg " + (b.maxHp - b.hp));
      ticks(50);
      check(checkOneArm("combo recovered").saber.socket === "waist", "resheathed after combo");

      // Special 1 (Quiet Point)
      start(140); tap("KeyR"); ticks(45);
      check(b.hp === b.maxHp - 58, "Quiet Point dmg " + (b.maxHp - b.hp));
      check(checkOneArm("quiet_point").saber.socket === "waist", "resheathed after Quiet Point");

      // Special 2 (Scarlet Passage dash-strike)
      start(130); tap("KeyC"); ticks(55);
      check(b.hp === b.maxHp - 96, "Scarlet Passage dmg " + (b.maxHp - b.hp));

      // Special 3 (Stillwater Edict radial — hits BOTH front AND behind!)
      start(190); tap("Space"); ticks(70);
      check(b.hp === b.maxHp - 146, "Stillwater front dmg " + (b.maxHp - b.hp));
      start(190); b.x = a.x - a.facing * 180; tap("Space"); ticks(70);
      check(b.hp === b.maxHp - 146, "Stillwater rear dmg " + (b.maxHp - b.hp));

      // Block keeps single-arm guard, no second arm
      start(150); E.setInputKey("KeyE", true); ticks(12);
      const blk = checkOneArm("block");
      check(blk.saber.socket === "right", "parry saber drawn");
      E.setInputKey("KeyE", false); ticks(24);
      check(checkOneArm("after block").saber.socket === "waist", "resheathed after block");

      // Ultimate (Red Meridian) — miss, guard, dodge, P2 confirm, pause, single damage, KO
      start(600); tap("KeyF"); ticks(70);
      check(!w.shot && b.hp === b.maxHp, "ult miss");

      start(220); E.setInputKey("KeyK", true); tap("KeyF"); ticks(45);
      check(!w.shot && b.guard < b.maxGuard && b.hp > b.maxHp - 278, "ult guard");
      E.setInputKey("KeyK", false);

      start(220); tap("KeyF"); ticks(22); tap("KeyL"); ticks(12);
      check(!w.shot && b.hp === b.maxHp, "ult dodge");

      start(410, true); tap("KeyO"); ticks(30);
      check(w.shot && w.shot.actor === a, "P2 ult confirmed");
      const shotTick = w.shot.tick, clock = w.timer;
      E.setPaused(true); ticks(8);
      check(w.shot.tick === shotTick, "pause freezes cinematic");
      E.setPaused(false); ticks(1);
      ticks(w.shot.track.impact - w.shot.tick - 1);
      check(w.timer === clock && b.hp === b.maxHp, "no early damage before impact tick");
      ticks(1);
      check(b.hp === b.maxHp - 278 && sounds.includes(def.ult.impact), "single meridian impact dmg");
      let totalShot = w.shot.tick;
      while (w.shot) { checkOneArm("cinematic"); ticks(1); totalShot++; }
      check(totalShot === 84, "meridian shot ticks " + totalShot);
      check(w.timer === clock && a.totalDamageDealt === 278, "return from cinematic");

      // Interruption reversal during draw
      for (const delay of [6, 14, 24]) {
        start(); tap("KeyF"); ticks(delay);
        a.state = "hitstun"; a.hitstunDuration = 0.45; a.stateTime = 0;
        for (let i = 0; i < 36; i++) { ticks(1); checkOneArm("interrupt " + delay); }
        check(checkOneArm("post-interrupt").saber.socket === "waist" && !w.shot, "interrupted clean " + delay);
      }

      // Restart clears shot safely
      start(); tap("KeyF"); ticks(30); E.restartMatch(); ticks(6);
      check(!w.shot && w.phase === "intro", "restart clears shot");

      // KO finishes cleanly
      start(); b.hp = 1; tap("KeyF"); ticks(130);
      check(w.phase === "ko" && a.roundsWon === 1, "KO");

      return { checks: "shanks passed", fighters: GAME_DATA.FIGHTERS.length, synthEvents: sounds.length };
    }));

    // Optional visual verification captures (when SHOT_DIR is set)
    if (shotDir) {
      fs.mkdirSync(shotDir, { recursive: true });
      await p.evaluate(() => {
        GameEngine.startMatch({ mode: "versus", p1Id: "shanks", p2Id: "kurogami" });
        const w = GameEngine.getWorld(); w.phase = "fighting";
        w.fighters[0].x = 460; w.fighters[1].x = 800; w.fighters[0].energy = 100;
        ticks(4);
      });
      await p.screenshot({ path: path.join(shotDir, "shanks-idle-right.png") });

      await p.evaluate(() => {
        const [a, b] = GameEngine.getWorld().fighters;
        a.x = 820; b.x = 460; a.facing = -1; b.facing = 1; a.saberDrawn = 0;
        ticks(2);
      });
      await p.screenshot({ path: path.join(shotDir, "shanks-idle-left.png") });

      await p.evaluate(() => {
        const [a, b] = GameEngine.getWorld().fighters;
        a.x = 420; b.x = 800; a.facing = 1; b.facing = -1; a.energy = 100;
        GameEngine.setInputKey("KeyE", true); ticks(12);
      });
      await p.screenshot({ path: path.join(shotDir, "shanks-block-parry.png") });
      await p.evaluate(() => { GameEngine.setInputKey("KeyE", false); ticks(12); });

      await p.evaluate(() => {
        const [a, b] = GameEngine.getWorld().fighters;
        a.x = 460; b.x = 640; a.energy = 100;
        GameEngine.setInputKey("Space", true); GameEngine.setInputKey("Space", false);
        ticks(21);
      });
      await p.screenshot({ path: path.join(shotDir, "shanks-stillwater.png") });

      await p.evaluate(() => {
        GameEngine.startMatch({ mode: "versus", p1Id: "shanks", p2Id: "kurogami" });
        const w = GameEngine.getWorld(); w.phase = "fighting";
        w.fighters[0].x = 460; w.fighters[1].x = 760; w.fighters[0].energy = 100;
        GameEngine.setInputKey("KeyF", true); GameEngine.setInputKey("KeyF", false);
        ticks(38);
      });
      await p.screenshot({ path: path.join(shotDir, "shanks-ult-scar.png") });

      await p.evaluate(() => { ticks(36); });
      await p.screenshot({ path: path.join(shotDir, "shanks-ult-slash.png") });
    }
    await p.close();

    // Touch emulation + Web Audio analyser + Studio check
    const touch = await browser.newPage({ viewport: { width: 900, height: 450 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    touch.setDefaultTimeout(6000);
    touch.on("pageerror", (e) => errors.push(e.message));
    await touch.addInitScript(() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (dst, ...rest) {
        if (dst === this.context.destination) {
          if (!window.meter) window.meter = this.context.createAnalyser();
          connect.call(this, window.meter);
        }
        return connect.call(this, dst, ...rest);
      };
    });
    await touch.goto(url);
    await touch.tap("[data-mode=training]");
    await touch.tap("[data-id=shanks]");
    await touch.tap("#btn-start-match");
    await touch.locator("#touch-controls [data-action]").first().waitFor({state:"visible"});
    await touch.waitForFunction(() => GameEngine.getWorld().phase === "fighting");
    assert.equal(await touch.locator("#touch-controls [data-action]:visible").count(), 7);
  assert.equal(await touch.locator("#touch-controls :is(.t-atk,.t-heavy,.t-signature,.t-ult) svg").count(),4);
    await touch.evaluate(() => { const f = GameEngine.getWorld().fighters[0]; f.x = 625; f.energy = 100; });
    await touch.tap(".t-ult");
    await touch.waitForFunction(() => !!GameEngine.getWorld().shot);
    assert(await touch.locator("#btn-pause").isVisible());
    const peak = await touch.evaluate(async () => {
      const buf = new Float32Array(meter.fftSize);
      let max = 0;
      for (let i = 0; i < 12; i++) {
        await new Promise(requestAnimationFrame);
        meter.getFloatTimeDomainData(buf);
        max = Math.max(max, ...buf.map(Math.abs));
      }
      return max;
    });
    console.log("Web Audio peak during cut-in", peak);
    assert(peak > 0.001);
    await touch.waitForFunction(() => !GameEngine.getWorld().shot);
    await touch.goto(url + "studio.html");
    await touch.locator(".r-btn").filter({ hasText: "Red-Haired Shanks" }).click();
    assert.equal(await touch.locator("#roster-count").textContent(), "30");
    for (const name of ["Quick Draw", "Quiet Point", "Scarlet Passage", "Stillwater Edict", "Red Meridian"]) {
      await touch.locator(".m-card").filter({ hasText: name }).click();
      await touch.waitForTimeout(260);
    }
    if (shotDir) {
      await touch.locator("#pose-chips .chip").filter({ hasText: "Idle" }).click();
      await touch.waitForTimeout(200);
      await touch.screenshot({ path: path.join(shotDir, "shanks-studio-base.png") });
      await touch.locator("#stage-chips .chip").filter({ hasText: "Apex" }).click();
      await touch.waitForTimeout(200);
      await touch.screenshot({ path: path.join(shotDir, "shanks-studio-apex.png") });
    }
    assert.deepEqual(errors, []);
    console.log("Touch, cinematic return and Studio passed");
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
