// Headless Node simulation test suite for Naruto Uzumaki — Six Paths Sage Mode (Evolution 1 / Awk)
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
const { GAME_DATA, GameEngine, Combat, CharacterRegistry, FighterRigs, Renderer, NarutoRig } = sandbox;
const naruto = GAME_DATA.FIGHTERS.find(f => f.id === "naruto");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Base & Kurama Link preserved
assert.ok(naruto);
assert.equal(naruto.evolutions[0].name, "Base");
assert.equal(naruto.evolutions[1].name, "Six Paths Sage Mode");
assert.equal(naruto.evolutions[2].name, "Kurama Mode");
assert.equal(Combat.normal(naruto, 0, 0, false).name, "Shinobi Jab");
assert.equal(Combat.normal(naruto, 0, 1, false).name, "Spinning Kick");
assert.equal(Combat.normal(naruto, 0, 2, false).name, "Normal Rasengan");
pass("1. Upgraded Base Naruto and Evolution 2 (Kurama Mode) registered cleanly");

// Start match in training mode
GameEngine.startMatch({ mode: "training", p1Id: "naruto", p2Id: "sasuke", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 460; p2.x = 680; p1.energy = 100; p2.energy = 100;

// Base stays 3-hit combo
p1.comboStep = 2;
assert.equal(Combat.route(p1, "attack"), false, "Base Naruto must stop at 3 hits");
p1.comboStep = 0;

// 2. Evolve to Six Paths Sage Mode (stage 1)
press(env, "p1", "overdrive");
assert.equal(p1.stage, 1);
assert.equal(p1.state, "transform");
advance(env, 0.6);
assert.equal(p1.state, "idle");
assert.ok(FighterRigs.portrait(naruto, 1).includes("svg"), "Six Paths portrait missing");
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.14,
      activeMove: Combat.normal(naruto, 1, 0, false),
      activeSpecialDef: CharacterRegistry.getSpecial(naruto, 2, 1),
      activeUltDef: CharacterRegistry.getUlt(naruto, 1),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(Number.isFinite(pose.headX) && Number.isFinite(pose.rHandX), `Non-finite Six Paths pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
pass("2. Six Paths Sage Mode evolves cleanly, portrait & 15 states x 2 facings render");

// 3. 4-stage Twin Truth-Seeking Rod combo
p1.x = 500; p2.x = 600; p1.state = "idle"; p2.state = "idle";
const comboNames = [];
press(env, "p1", "attack"); comboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); comboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.30); comboNames.push(p1.activeMove.name); advance(env, 0.12);
press(env, "p1", "attack"); advance(env, 0.46); comboNames.push(p1.activeMove.name);
assert.deepEqual(comboNames, ["Primary Rod Swipe", "Cross Rod Slash", "Dual-Rod Whirl", "Truth-Seeking Thrust"]);
advance(env, 0.6);
pass("3. All 4 Twin Truth-Seeking Rod combo stages execute cleanly");

// 4. Normal 2: Rasengan
p1.x = 500; p2.x = 640; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Rasengan");
advance(env, 0.7);
pass("4. Normal 2 executes Rasengan lunge cleanly");

// 5. Contextual Speed -> N2: Truth-Seeking Orb Launch (deducts orbs, travels across arena & reforms cleanly!)
p1.x = 220; p2.x = 1180; p1.energy = 100; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle"; p2.hp = p2.maxHp;
NarutoRig.resetOrbs(p1);
press(env, "p1", "speed"); advance(env, 0.25);
const hpBeforeOrb = p2.hp;
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Truth-Seeking Orb Launch");
assert.equal(p1._tso.spent, 2, "Launching orbs must deduct 2 orbs from halo");
assert.ok(w.projectiles.some(pr => pr.style === "tso_orb"), `Must spawn tso_orb projectiles (p1=${Math.round(p1.x)}, p2=${Math.round(p2.x)}, projs=${w.projectiles.length}, hp=${p2.hp}/${hpBeforeOrb})`);
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.6);
assert.ok(p2.hp < hpBeforeOrb, "Truth-Seeking Orb must hit opponent");
advance(env, 2.8);
assert.equal(p1._tso.spent, 0, "Spent orbs must reform back into halo");
pass("5. Truth-Seeking Orb Launch deducts, fires, detonates & reforms orbs");

// 6. Contextual N1 -> N1 -> N2: Rasengan Rush Finisher
p1.x = 500; p2.x = 620; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.24);
press(env, "p1", "heavy"); advance(env, 0.42);
assert.equal(p1.activeMove.name, "Rasengan Rush Finisher");
advance(env, 0.7);
pass("6. Rasengan Rush Finisher triggers via N1 → N1 → N2");

// 7. Signature Slot 3: Wind Release: Rasenshuriken + vortex dome detonation
p1.x = 400; p2.x = 760; p1.energy = 100; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "special3");
assert.equal(p1.activeSpecialDef.name, "Wind Release: Rasenshuriken");
advance(env, 0.35);
assert.ok(w.projectiles.some(pr => pr.style === "wind_disc"), "Must spawn 4-bladed wind_disc Rasenshuriken");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.8);
pass("7. Wind Release: Rasenshuriken launches 4-bladed disc & detonates vortex dome");

// 8. Final: Six Paths: Ultra-Big Ball Rasenshuriken (216 ticks, miss bypass, exact single hit)
p1.x = 400; p2.x = 1200; p1.energy = 100; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Six Paths: Ultra-Big Ball Rasenshuriken");
advance(env, 2.5);
assert.ok(!w.shot, "Missed ultimate must NOT force cinematic");
p1.x = 460; p2.x = 720; p1.energy = 100; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.track.style === "six_paths", "Confirmed hit must open six_paths cinematic");
assert.equal(w.shot.track.ticks, 216, "Six Paths cinematic must be 216 ticks (3.6s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.ok(!w.shot, "Six Paths cinematic must return cleanly");
const expectedDmg = Math.round(298 * naruto.evolutions[1].statMul.atk);
assert.equal(p2.maxHp - p2.hp, expectedDmg, `Six Paths ult must deal exact single hit (${expectedDmg})`);
pass("8. Six Paths: Ultra-Big Ball Rasenshuriken single hit, miss bypass & clean return");

// 9. Evolve forward to Kurama Mode (stage 2) & cycle back to Base (clears orbs)
p1.energy = 100; p1.state = "idle";
press(env, "p1", "overdrive");
assert.equal(p1.stage, 2, "Must still evolve cleanly to Kurama Mode (stage 2)");
advance(env, 0.6);
press(env, "p1", "overdrive");
assert.equal(p1.stage, 0, "Must cycle cleanly back to Base from Kurama Mode");
assert.equal(p1._tso.spent, 0, "Orbs must reset cleanly on revert to Base");
pass("9. Kurama Mode intact & cyclic revert resets orbs cleanly");

console.log(out.join("\n"));
console.log(`\nALL ${out.length} NARUTO SIX PATHS CHECKS PASSED.`);
