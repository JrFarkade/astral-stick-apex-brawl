// Headless Node simulation test suite for Sasuke Uchiha — Curse Mark Level 2 (CM2, Evolution 1 / Awk)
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
const sasuke = GAME_DATA.FIGHTERS.find(f => f.id === "sasuke");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Base & Complete Body Susanoo untouched
assert.ok(sasuke);
assert.equal(sasuke.evolutions[0].name, "Base");
assert.equal(sasuke.evolutions[1].name, "Curse Mark Level 2");
assert.equal(sasuke.evolutions[2].name, "Complete Body Susanoo");
assert.equal(Combat.normal(sasuke, 0, 0, false).name, "Quick Cut");
assert.equal(Combat.normal(sasuke, 0, 1, false).name, "Precision Draw");
assert.equal(Combat.normal(sasuke, 0, 2, false).name, "Lightning Thrust");
assert.equal(CharacterRegistry.getUlt(sasuke, 0).name, "Susanoo Sentinel");
assert.equal(CharacterRegistry.getUlt(sasuke, 2).name, "Indra's Arrow");
pass("1. Base Sasuke and Complete Body Susanoo (stage 2) preserved intact");

// Start Training match
GameEngine.startMatch({ mode: "training", p1Id: "sasuke", p2Id: "naruto", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 460; p2.x = 680; p1.energy = 100; p2.energy = 100;

// 2. Evolve to CM2 (stage 1), check portrait & 15 states x 2 facings
press(env, "p1", "overdrive");
assert.equal(p1.stage, 1);
assert.equal(p1.state, "transform");
advance(env, 0.65);
assert.equal(p1.state, "idle");
assert.ok(FighterRigs.portrait(sasuke, 1).includes("svg"), "CM2 portrait missing");
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "guardbreak", "victory", "ko"]) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.14,
      activeMove: Combat.normal(sasuke, 1, 2, false),
      activeSpecialDef: CharacterRegistry.getSpecial(sasuke, 0, 1),
      activeUltDef: CharacterRegistry.getUlt(sasuke, 1),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(Number.isFinite(pose.headX) && Number.isFinite(pose.wingAngBack), `Non-finite CM2 pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
pass("2. CM2 evolves cleanly, portrait & 16 states x 2 facings render");

// 3. Rows 1–3: Wing & Claw 3-stage combo
p1.x = 500; p2.x = 610; p1.state = "idle"; p2.state = "idle";
const comboNames = [];
press(env, "p1", "attack"); comboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); comboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.30); comboNames.push(p1.activeMove.name);
assert.deepEqual(comboNames, ["Right-Hand Claw Slash", "Left-Hand Claw Spin", "Giant Hand-Wing Slam"]);
advance(env, 0.65);
pass("3. Rows 1–3: Right Claw → Left Claw Spin → Giant Hand-Wing Slam");

// 4. Row 4: Attack 1 → Attack 2 = Point-Blank Blue Chidori
p1.x = 500; p2.x = 620; p1.recentSpeedTimer = 0; p1.recentDashTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "heavy"); advance(env, 0.28);
assert.equal(p1.activeMove.name, "Point-Blank Blue Chidori");
advance(env, 0.6);
pass("4. Row 4: Attack 1 → Attack 2 triggers Point-Blank Blue Chidori");

// 5. Row 5: Attack 1 × 2 → Attack 2 = Rising Wing-Launch Chidori
p1.x = 500; p2.x = 620; p1.recentSpeedTimer = 0; p1.recentDashTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25);
press(env, "p1", "heavy"); advance(env, 0.32);
assert.equal(p1.activeMove.name, "Rising Wing-Launch Chidori");
advance(env, 0.65);
pass("5. Row 5: Attack 1 × 2 → Attack 2 triggers Rising Wing-Launch Chidori");

// 6. Row 6: Speed → Attack 1 = Diving Clawed Wing-Tackle
p1.x = 340; p2.x = 640; p1.energy = 100; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed"); advance(env, 0.2);
press(env, "p1", "attack");
assert.equal(p1.activeMove.name, "Diving Clawed Wing-Tackle");
advance(env, 0.6);
pass("6. Row 6: Speed → Attack 1 triggers Diving Clawed Wing-Tackle");

// 7. Row 7: Speed → Attack 2 = Piercing Chidori Dash
p1.x = 340; p2.x = 640; p1.energy = 100; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed"); advance(env, 0.2);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Piercing Chidori Dash");
advance(env, 0.65);
pass("7. Row 7: Speed → Attack 2 triggers Piercing Chidori Dash");

// 8. Row 8: Dodge → Attack 2 = Wing-Guard Chidori Counter
p1.x = 480; p2.x = 620; p1.energy = 100; p1.dashCooldown = 0; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "dash"); advance(env, 0.28);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Wing-Guard Chidori Counter");
advance(env, 0.65);
pass("8. Row 8: Dodge → Attack 2 triggers Wing-Guard Chidori Counter");

// 9. Row 9: Signature = Onyx Chidori
p1.x = 460; p2.x = 640; p1.energy = 100; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle"; p2.hp = p2.maxHp;
press(env, "p1", "special");
assert.equal(p1.activeSpecialDef.name, "Onyx Chidori");
advance(env, 0.55);
assert.ok(p2.hp < p2.maxHp, "Onyx Chidori must deal damage on hit");
pass("9. Row 9: Signature triggers Onyx Chidori black-and-white lightning burst");

// 10. Row 10: Final = Twin-Wing Giant Chidori (216 ticks, miss bypass, exact single hit)
p1.x = 300; p2.x = 1200; p1.energy = 100; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Twin-Wing Giant Chidori");
advance(env, 2.5);
assert.ok(!w.shot, "Missed Twin-Wing Giant Chidori must NOT force cinematic");
p1.x = 460; p2.x = 700; p1.energy = 100; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.track.style === "cm2_twin_wing", "Confirmed hit must open cm2_twin_wing cinematic");
assert.equal(w.shot.track.ticks, 216, "Twin-Wing Giant Chidori cinematic must be 216 ticks (3.6s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.ok(!w.shot, "CM2 cinematic must return cleanly");
const expectedDmg = Math.round(312 * sasuke.evolutions[1].statMul.atk * sasuke.stats.attackMul);
assert.equal(p2.maxHp - p2.hp, expectedDmg, `Twin-Wing Giant Chidori must deal exact single hit (${expectedDmg})`);
pass("10. Row 10: Twin-Wing Giant Chidori single hit, miss bypass & clean return");

// 11. Complete Body Susanoo (stage 2) stays untouched & cycles cleanly back to Base
p1.energy = 100; p1.state = "idle";
press(env, "p1", "overdrive");
assert.equal(p1.stage, 2, "Must still evolve cleanly to Complete Body Susanoo (stage 2)");
advance(env, 0.6);
assert.equal(CharacterRegistry.getUlt(sasuke, 2).name, "Indra's Arrow", "Complete Body Susanoo must keep Indra's Arrow");
press(env, "p1", "overdrive");
assert.equal(p1.stage, 0, "Must cycle cleanly back to Base Form");
pass("11. Complete Body Susanoo untouched & cyclic revert back to Base works cleanly");

console.log(out.join("\n"));
console.log(`\nALL ${out.length} SASUKE CM2 CHECKS PASSED.`);
