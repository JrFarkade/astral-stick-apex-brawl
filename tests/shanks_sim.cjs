// Headless Node simulation test suite for Red-Haired Shanks attack upgrade.
// Verifies strict guardrails (untouched appearance, stats, 3 forms, and 84-tick Divine Departure cinematic)
// plus Gryphon Fang, refined combo/signatures, and all 5 contextual combos.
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
const shanks = GAME_DATA.FIGHTERS.find(f => f.id === "shanks");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Strict guardrails: stats, forms, aura styles, Final Move renamed ONLY
assert.ok(shanks);
assert.equal(shanks.rig, "red_saber");
assert.equal(shanks.stats.hp, 1030);
assert.equal(shanks.stats.speed, 382);
assert.equal(shanks.stats.guardMax, 106);
assert.equal(shanks.stats.attackMul, 1);
assert.equal(JSON.stringify(shanks.evolutions.map(e => [e.name, e.energyCost, e.drainRate, e.auraOverride.style])), JSON.stringify([
  ["Base", 0, 0, "wind"],
  ["Still Edge", 50, 6, "wind_vortex"],
  ["King Tide", 85, 9, "apex_storm"],
]));
const ult0 = CharacterRegistry.getUlt(shanks, 0);
const ult2 = CharacterRegistry.getUlt(shanks, 2);
assert.equal(ult0.id, "red_meridian");
assert.equal(ult0.name, "Divine Departure");
assert.equal(ult0.dmg, 278);
assert.equal(ult0.reach, 450);
assert.equal(ult2.reach, 510);
assert.equal(ult0.guardDmg, 52);
assert.equal(ult0.cost, 80);
assert.equal(ult0.cooldown, 5);
assert.equal(ult0.cinematic.style, "meridian");
assert.equal(ult0.cinematic.ticks, 84);
assert.equal(ult0.cinematic.release, 46);
assert.equal(ult0.cinematic.impact, 58);
assert.equal(ult0.cinematic.return, 72);
pass("1. Strict guardrails intact (stats, 3 forms, aura styles, Divine Departure 84t cinematic unchanged)");

// 2. All move names & preserved frame/cost/damage numbers
assert.equal(Combat.normal(shanks, 0, 0, false).name, "Gryphon Quick Draw");
assert.equal(Combat.normal(shanks, 0, 1, false).name, "Conqueror's Piercing Thrust");
assert.equal(Combat.normal(shanks, 0, 2, false).name, "Crimson Horizon Sweep");
assert.equal(Combat.normal(shanks, 0, 0, true).name, "Gryphon Fang");
assert.equal(Combat.normal(shanks, 0, 0, false).dmg, 33);
assert.equal(Combat.normal(shanks, 0, 1, false).dmg, 40);
assert.equal(Combat.normal(shanks, 0, 2, false).dmg, 52);
assert.equal(CharacterRegistry.getSpecial(shanks, 0, 0).name, "Gryphon Flash");
assert.equal(CharacterRegistry.getSpecial(shanks, 0, 0).dmg, 58);
assert.equal(CharacterRegistry.getSpecial(shanks, 0, 0).step, 220);
assert.equal(CharacterRegistry.getSpecial(shanks, 0, 1).startup, 0.075);
assert.equal(CharacterRegistry.getSpecial(shanks, 0, 2).startup, 0.07);
assert.equal(CharacterRegistry.getSpecial(shanks, 1, 0).name, "Red Hair's Blitz");
assert.equal(CharacterRegistry.getSpecial(shanks, 1, 0).dmg, 96);
assert.equal(CharacterRegistry.getSpecial(shanks, 1, 0).speed, 1120);
assert.equal(CharacterRegistry.getSpecial(shanks, 2, 0).name, "Conqueror's Haki Burst");
assert.equal(CharacterRegistry.getSpecial(shanks, 2, 0).dmg, 146);
assert.equal(CharacterRegistry.getSpecial(shanks, 2, 0).reach, 245);
assert.equal(CharacterRegistry.getSpecial(shanks, 2, 2).reach, 280);
assert.equal(CharacterRegistry.getSpecial(shanks, 2, 2).guardDmg, 56);
pass("2. All refined combo & signature move names, costs, and Stage 1/2 scaling verified");

// Start Training Dojo
GameEngine.startMatch({ mode: "training", p1Id: "shanks", p2Id: "luffy", arenaId: "spire" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 420; p2.x = 540; p1.facing = 1; p1.energy = 100; p2.energy = 100;

// 3. One-arm invariant + 3 stages x 15 states x 2 facings render cleanly
for (const stage of [0, 1, 2]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(shanks, stage, 0, true),
        activeSpecialDef: CharacterRegistry.getSpecial(shanks, 2, stage),
        activeUltDef: CharacterRegistry.getUlt(shanks, stage),
      };
      const pose = Renderer.getPose(f, 1.1);
      assert.equal(pose.armCount, 1, `One-arm invariant broken on s${stage}/${st}`);
      assert.equal(pose.missingArm, "left");
      FighterRigs.draw(ctx2d, f, pose, 1.1, 1);
    }
  }
}
pass("3. One-arm invariant & 3 stages × 15 states × 2 facings posed and drawn cleanly");

// 4. Custom Normal 2: Gryphon Fang + small crimson ground crack
w.decals = [];
p1.stage = 0; p1.state = "idle"; p1.x = 460; p2.x = 550; p2.hp = p2.maxHp; p2.state = "idle"; p1.facing = 1;
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Gryphon Fang");
assert.equal(p1.activeMove.pose, "fang");
advance(env, 0.45);
assert.ok(w.decals.some(d => d.crack && d.color === "#ff2244"), "Gryphon Fang must leave crimson #ff2244 ground crack");
assert.ok(p2.hp < p2.maxHp, "Gryphon Fang must damage opponent");
pass("4. Custom Normal 2 (Gryphon Fang) leaves crimson ground crack & deals damage");

// 5. All 5 contextual combos live
const resetPair = (x1 = 440, x2 = 540) => {
  p1.stage = 0; p1.state = "idle"; p1.stateTime = 0; p1.x = x1; p2.x = x2;
  p1.vx = 0; p2.vx = 0; p2.vy = 0; p1.facing = 1; p1.energy = 100;
  p1.speedCooldown = 0; p1.dashCooldown = 0; p1.comboStep = 0; p1.comboBuffer = null;
  p2.state = "idle"; p2.hp = p2.maxHp; w.decals = [];
};
// 5a. Speed -> Attack 1: Gryphon Lunge Cut
resetPair(240, 1040);
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "attack");
assert.equal(p1.activeMove.name, "Gryphon Lunge Cut");
advance(env, 0.45);
// 5b. Speed -> Attack 2: Falling Crimson Fang
resetPair(240, 1040);
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Falling Crimson Fang");
advance(env, 0.5);
assert.ok(w.decals.some(d => d.crack && d.color === "#ff2244"), "Falling Crimson Fang must leave crimson ground crack");
// 5c. Attack 1 -> Attack 2: Haki Guard-Break
resetPair(460, 550);
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "heavy"); advance(env, 0.28);
assert.equal(p1.activeMove.name, "Haki Guard-Break");
assert.equal(p1.activeMove.guardDmg, 36);
advance(env, 0.5);
// 5d. Attack 1 x 2 -> Attack 2: Sovereign Launcher
resetPair(460, 545);
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.26);
press(env, "p1", "heavy"); advance(env, 0.36);
assert.equal(p1.activeMove.name, "Sovereign Launcher");
assert.equal(p1.activeMove.pose, "launcher");
assert.equal(p1.activeMove.kbY, -510);
advance(env, 0.5);
// 5e. Dodge -> Attack 2: Future Sight Counter
resetPair(320, 920);
press(env, "p1", "dash"); advance(env, 0.30);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Future Sight Counter");
assert.equal(p1.activeMove.pose, "point");
advance(env, 0.45);
pass("5. All 5 contextual combos triggered cleanly via live inputs");

// 6. Signature moves: Gryphon Flash, Red Hair's Blitz (afterimages + spark), Conqueror's Haki Burst (front & rear)
resetPair(420, 540);
p1.specialCooldowns = [0, 0, 0];
press(env, "p1", "special");
assert.equal(p1.activeSpecialDef.name, "Gryphon Flash");
advance(env, 0.45);
assert.equal(p2.maxHp - p2.hp, 58, "Gryphon Flash must deal 58 dmg");

resetPair(360, 510);
p1.specialCooldowns = [0, 0, 0];
w.afterimages = [];
press(env, "p1", "special2");
assert.equal(p1.activeSpecialDef.name, "Red Hair's Blitz");
advance(env, 0.42);
assert.equal(w.afterimages.length, 0, "Global policy: zero body afterimages for any fighter/form");
assert.equal(p2.maxHp - p2.hp, 96, "Red Hair's Blitz must deal 96 dmg");

// Conqueror's Haki Burst hits BOTH front and rear
resetPair(500, 680);
p1.specialCooldowns = [0, 0, 0];
press(env, "p1", "special3");
assert.equal(p1.activeSpecialDef.name, "Conqueror's Haki Burst");
advance(env, 0.7);
assert.equal(p2.maxHp - p2.hp, 146, "Conqueror's Haki Burst front dmg must be 146");

resetPair(500, 320);
p1.specialCooldowns = [0, 0, 0]; p1.facing = 1;
press(env, "p1", "special3");
advance(env, 0.7);
assert.equal(p2.maxHp - p2.hp, 146, "Conqueror's Haki Burst rear dmg must be 146");
pass("6. All 3 Signature moves verified (Gryphon Flash, Red Hair's Blitz + afterimages, Conqueror's Haki Burst front/rear)");

// 7. Divine Departure (84-tick meridian cinematic untouched, single hit, miss bypass)
resetPair(420, 620);
p1.ultCooldown = 0; w.shot = null;
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Divine Departure");
advance(env, 0.55);
assert.ok(w.shot && w.shot.track.style === "meridian" && w.shot.track.ticks === 84);
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 1.7);
assert.equal(w.shot, null, "Divine Departure cinematic must exit cleanly");
assert.equal(p2.maxHp - p2.hp, 278, "Divine Departure must deal exact 278 single hit");

resetPair(180, 1120);
p1.ultCooldown = 0; w.shot = null;
press(env, "p1", "ult");
advance(env, 0.8);
assert.equal(w.shot, null, "Missed Divine Departure must bypass cinematic");
pass("7. Divine Departure 84t cinematic renders, deals exact 278 single hit, and bypasses on miss");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} SHANKS CHECKS PASSED.`);
