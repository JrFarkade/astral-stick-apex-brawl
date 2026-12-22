// Headless Node simulation test suite for Naruto Uzumaki — Kurama Mode (Tailed Beast Avatar / Apex, Evolution 2)
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");

function makeCanvasCtx() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return new Proxy({
    save: noop, restore: noop, translate: noop, rotate: noop, scale: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop,
    rect: noop, roundRect: noop, fill: noop, stroke: noop, fillRect: noop,
    strokeRect: noop, clearRect: noop, clip: noop, setLineDash: noop,
    fillText: noop, strokeText: noop,
    createLinearGradient: () => grad, createRadialGradient: () => grad,
  }, {
    get(target, prop) { return prop in target ? target[prop] : noop; },
    set(target, prop, value) { target[prop] = value; return true; },
  });
}

function createEnv() {
  const ctx2d = makeCanvasCtx();
  const sandbox = {
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, RegExp, Error,
    Path2D: class { constructor() {} },
    performance: { now: () => sandbox._now },
    _now: 1000,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    devicePixelRatio: 1,
    document: {
      getElementById: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ getContext: () => ctx2d, style: {}, width: 1280, height: 720 }),
      body: { classList: { toggle: () => {} } },
    },
    window: null,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const scripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)]
    .map(m => m[1])
    .filter(s => s !== "src/ui.js");

  for (const s of scripts) {
    let code = fs.readFileSync(path.join(root, s), "utf8");
    if (s === "src/engine.js") {
      code = code.replace("    getWorld: () => world,", "    __step: step,\n    getWorld: () => world,");
    }
    vm.runInContext(code, sandbox, { filename: s });
  }
  sandbox.GameEngine.init({ width: 1280, height: 720, getContext: () => ctx2d, getBoundingClientRect: () => ({ width: 1280, height: 720 }) }, {});
  return { sandbox, ctx2d };
}

function advance(env, seconds) {
  const dt = 1 / 60;
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    env.sandbox._now += dt * 1000;
    env.sandbox.GameEngine.__step(dt);
  }
}

function press(env, side, action) {
  env.sandbox.GameEngine.setAction(action, true, side, "test");
  advance(env, 1 / 60);
  env.sandbox.GameEngine.setAction(action, false, side, "test");
}

const env = createEnv();
const { sandbox, ctx2d } = env;
const { GAME_DATA, GameEngine, Combat, CharacterRegistry, FighterRigs, Renderer } = sandbox;
const naruto = GAME_DATA.FIGHTERS.find(f => f.id === "naruto");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Verify Base & Six Paths untouched + Kurama Mode defined
assert.ok(naruto);
assert.equal(naruto.evolutions[0].name, "Base");
assert.equal(naruto.evolutions[1].name, "Six Paths Sage Mode");
assert.equal(naruto.evolutions[2].name, "Kurama Mode");
assert.equal(Combat.normal(naruto, 1, 0, false).name, "Primary Rod Swipe");
pass("1. Base & Six Paths Sage Mode untouched; Kurama Mode registered at stage 2");

// Start match in training mode
GameEngine.startMatch({ mode: "training", p1Id: "naruto", p2Id: "madara", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 420; p2.x = 760; p1.energy = 100; p2.energy = 100;

// 2. Evolve Base -> Six Paths -> Kurama Mode, verify zoom-out, portrait, and 15 states x 2 facings
press(env, "p1", "overdrive"); advance(env, 0.6);
assert.equal(p1.stage, 1);
press(env, "p1", "overdrive"); advance(env, 0.7);
assert.equal(p1.stage, 2);
assert.equal(p1.state, "idle");
assert.ok(w.cam.zoom <= 0.90, `Camera must smoothly zoom out for giant Kurama Mode (got ${w.cam.zoom.toFixed(3)})`);
advance(env, 0.8);
assert.ok(w.cam.zoom <= 0.86, `Camera zoom must settle <= 0.86 (got ${w.cam.zoom.toFixed(3)})`);
const svg = FighterRigs.portrait(naruto, 2);
assert.ok(svg.includes("svg") && svg.includes("kurBg"), "Kurama Mode portrait SVG missing");
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.16,
      activeMove: Combat.normal(naruto, 2, 0, false),
      activeSpecialDef: CharacterRegistry.getSpecial(naruto, 2, 2),
      activeUltDef: CharacterRegistry.getUlt(naruto, 2),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(pose.kurama && Number.isFinite(pose.headX) && Number.isFinite(pose.rHandX), `Bad Kurama pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
pass("2. Kurama Mode evolves, zooms camera out <= 0.86, portrait & 15 states x 2 facings render");

// 3. Combo rows 1–3: Claw Swipe (L), Claw Cross (R), Nine-Tail Sweeping Whip
p1.x = 460; p2.x = 600; p1.state = "idle"; p2.state = "idle";
const combo3 = [];
press(env, "p1", "attack"); combo3.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); combo3.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.30); combo3.push(p1.activeMove.name);
assert.deepEqual(combo3, ["Kurama Claw Swipe", "Kurama Claw Cross", "Nine-Tail Sweeping Whip"]);
advance(env, 0.7);
pass("3. Rows 1–3: Claw Swipe (L) → Claw Cross (R) → Nine-Tail Sweeping Whip");

// 4. Row 4: Attack 1 -> Attack 2 = Tailed Beast Bomb Snap
p1.x = 300; p2.x = 900; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "heavy"); advance(env, 0.32);
assert.equal(p1.activeMove.name, "Tailed Beast Bomb Snap");
assert.ok(w.projectiles.some(pr => pr.style === "beast_bomb"), "Must spawn beast_bomb orb");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.8);
pass("4. Row 4: Attack 1 → Attack 2 fires Tailed Beast Bomb Snap");

// 5. Row 5: Attack 1 x 2 -> Attack 2 = Tailed Beast Beam (horizontal yellow-white laser)
p1.x = 300; p2.x = 840; p1.state = "idle"; p2.state = "idle"; p2.hp = p2.maxHp;
w.beams.length = 0;
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.26);
press(env, "p1", "heavy"); advance(env, 0.42);
assert.equal(p1.activeMove.name, "Tailed Beast Beam");
assert.ok(w.beams.length >= 1, "Must spawn horizontal Tailed Beast Beam");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.55);
assert.ok(p2.hp < p2.maxHp, "Tailed Beast Beam must deal hitbox damage");
advance(env, 0.6);
assert.equal(w.beams.length, 0, "Beam must clean up after duration");
pass("5. Row 5: Attack 1 × 2 → Attack 2 fires Tailed Beast Beam laser & cleans up");

// 6. Row 6: Speed -> Attack 1 = Heavy Pouncing Claw Slam
p1.x = 240; p2.x = 1040; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "attack");
assert.equal(p1.activeMove.name, "Heavy Pouncing Claw Slam");
advance(env, 0.65);
pass("6. Row 6: Speed → Attack 1 triggers Heavy Pouncing Claw Slam");

// 7. Row 7: Speed -> Attack 2 = Aerial Tailed Beast Orb
p1.x = 240; p2.x = 1040; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Aerial Tailed Beast Orb");
assert.ok(w.projectiles.some(pr => pr.style === "beast_bomb" && pr.vy > 0), "Aerial Tailed Beast Orb must descend diagonally");
advance(env, 0.9);
pass("7. Row 7: Speed → Attack 2 spawns descending Aerial Tailed Beast Orb");

// 8. Row 8: Dodge -> Attack 2 = Armored Tail Parry Counter
p1.x = 320; p2.x = 920; p1.dashCooldown = 0; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "dash"); advance(env, 0.30);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Armored Tail Parry Counter");
assert.ok(w.projectiles.some(pr => pr.style === "beast_bomb"), "Counter must launch jaw-blast beast_bomb");
advance(env, 0.7);
pass("8. Row 8: Dodge → Attack 2 triggers Armored Tail Parry Counter");

// 9. Row 9: Signature = Nine-Tail Rasengan (9 converging cyan-blue Rasengans)
p1.x = 320; p2.x = 960; p1.energy = 100; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle"; p2.hp = p2.maxHp;
w.projectiles.length = 0;
press(env, "p1", "special3");
assert.equal(p1.activeSpecialDef.name, "Nine-Tail Rasengan");
advance(env, 0.38);
const rasenOrbs = w.projectiles.filter(pr => pr.style === "tail_rasengan");
assert.equal(rasenOrbs.length, 9, `Must fire all 9 tail_rasengan orbs (got ${rasenOrbs.length})`);
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.85);
assert.ok(p2.hp < p2.maxHp, "Nine-Tail Rasengan barrage must damage opponent");
advance(env, 1.4);
assert.equal(w.projectiles.filter(pr => pr.style === "tail_rasengan").length, 0, "All 9 orbs must clean up");
pass("9. Row 9: Nine-Tail Rasengan spawns 9 cyan-blue orbs, deals barrage dmg & cleans up");

// 10. Row 10: Final = Super Tailed Beast Bomb Beam (216 ticks, miss bypass, exact single hit)
p1.x = 240; p2.x = 1220; p1.energy = 100; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Super Tailed Beast Bomb Beam");
advance(env, 2.5);
assert.ok(!w.shot, "Missed Kurama ultimate must NOT force cinematic");
p1.x = 420; p2.x = 760; p1.energy = 100; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.track.style === "kurama_beam", "Hit must trigger kurama_beam cinematic");
assert.equal(w.shot.track.ticks, 216, "Kurama cinematic must be 216 ticks (3.6s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.ok(!w.shot, "Kurama cinematic must exit cleanly");
const expectedDmg = Math.round(348 * naruto.evolutions[2].statMul.atk);
assert.equal(p2.maxHp - p2.hp, expectedDmg, `Super Tailed Beast Bomb Beam must deal exact single hit (${expectedDmg})`);
pass("10. Row 10: Super Tailed Beast Bomb Beam single hit, miss bypass & clean return");

// 11. Revert cycle clears beams/orbs and smoothly restores camera zoom
p1.state = "idle"; p1.energy = 100;
w.beams.push({ owner: 0, originX: 400, endX: 900, y: 400, thickness: 40, colors: { beamOuter: "#f00", beamCore: "#fff" }, life: 1, tickTimer: 0, tickInterval: 0.1, tickDmg: 10, kbX: 0, kbY: 0, dir: 1 });
press(env, "p1", "overdrive");
assert.equal(p1.stage, 0, "Must cycle cleanly back to Base from Kurama Mode");
assert.equal(w.beams.filter(b => b.owner === 0).length, 0, "Revert must clear owner beams");
advance(env, 1.2);
assert.ok(w.cam.zoom >= 0.94, `Camera zoom must smoothly restore on revert (got ${w.cam.zoom.toFixed(3)})`);
pass("11. Revert cycle clears beams/orbs and smoothly restores camera zoom");

// 12. Zero body afterimages in Six Paths (stage 1) & Kurama Mode (stage 2) during run, dash & speed
for (const stg of [1, 2]) {
  p1.stage = stg; p1.overdrive = true; p1.energy = 100; p1.dashCooldown = 0; p1.speedCooldown = 0; p1.x = 300; p2.x = 980; p1.state = "idle";
  w.afterimages = [];
  sandbox.GameEngine.setAction("right", true, "p1", "test"); advance(env, 0.25); sandbox.GameEngine.setAction("right", false, "p1", "test");
  press(env, "p1", "dash"); advance(env, 0.25);
  press(env, "p1", "speed"); advance(env, 0.25);
  assert.equal(w.afterimages.filter(i => i.slot === 0).length, 0, `Naruto stage ${stg} must spawn zero body afterimages`);
}
pass("12. Zero body afterimages in Six Paths Sage Mode & Kurama Mode (run, dash & speed)");

// 13. Base Naruto finisher is Triple-Clone Giant Wind Style Rasengan (EXACTLY 3 Narutos) + all 4 Elemental Rasengans!
p1.stage = 0; p1.overdrive = false; p1.energy = 100; p1.ultCooldown = 0; p1.x = 460; p2.x = 720; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
// Portrait & 15 states x 2 facings
const baseSvg = FighterRigs.portrait(naruto, 0);
assert.ok(baseSvg.includes("narBaseBg"), "Upgraded Base portrait SVG missing");
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.14,
      activeMove: Combat.normal(naruto, 0, 2, false),
      activeSpecialDef: CharacterRegistry.getSpecial(naruto, 2, 0),
      activeUltDef: CharacterRegistry.getUlt(naruto, 0),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(Number.isFinite(pose.headX) && Number.isFinite(pose.rHandX), `Bad Base Naruto pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
// Combo table: N1=Shinobi Jab -> N1x2=Spinning Kick -> N1x3=Normal Rasengan
const baseCombo = [];
press(env, "p1", "attack"); baseCombo.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); baseCombo.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.30); baseCombo.push(p1.activeMove.name);
assert.deepEqual(baseCombo, ["Shinobi Jab", "Spinning Kick", "Normal Rasengan"]);
advance(env, 0.7);
// Water Rasengan (Attack 2)
p1.state = "idle"; w.projectiles.length = 0;
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Water Rasengan");
assert.ok(w.projectiles.some(pr => pr.style === "water_rasengan"), "Must spawn water_rasengan projectile");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.8);
// Lightning Rasengan (Attack 1 -> Attack 2)
p1.state = "idle";
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "heavy"); advance(env, 0.30);
assert.equal(p1.activeMove.name, "Lightning Rasengan");
advance(env, 0.7);
// Triple-Clone Giant Wind Style Rasengan (FX OFF: cloneCount === 2 => EXACTLY 3 Narutos!)
assert.equal(naruto.ult.id, "triple_clone_wind_rasengan");
assert.equal(naruto.ult.name, "Triple-Clone Giant Wind Style Rasengan");
p1.energy = 100; p1.ultCooldown = 0; p1.x = 460; p2.x = 720; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(false);
press(env, "p1", "ult");
advance(env, 0.55);
const fxOffPose = Renderer.getPose(p1, 0.5);
assert.equal(fxOffPose.naruto?.cloneCount, 2, "FX OFF Base ult must render 1 Main + 2 Clones = EXACTLY 3 Narutos");
assert.equal(fxOffPose.naruto?.sphere?.kind, "wind", "FX OFF Base ult must use Wind Style Rasengan");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 2.2);
// Triple-Clone Giant Wind Style Rasengan (FX ON: 216 ticks, stage stays 0, NO Kurama!)
p1.energy = 100; p1.ultCooldown = 0; p1.x = 460; p2.x = 720; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.move.id === "triple_clone_wind_rasengan", "FX ON Base ult must open Triple-Clone Giant Wind Style Rasengan");
assert.equal(w.shot.actor.stage, 0, "Base Naruto cinematic actor must remain stage 0 (NO Kurama)");
assert.equal(w.shot.track.ticks, 216, "Base Naruto cinematic must be 216 ticks (3.6s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.ok(!w.shot, "Base Naruto cinematic must return cleanly");
pass("13. Upgraded Base Naruto: 4 Elemental Rasengans, 15 states x 2 facings & 3-Naruto Final Move (FX ON & OFF)");

console.log(out.join("\n"));
console.log(`\nALL ${out.length} NARUTO KURAMA MODE CHECKS PASSED.`);
