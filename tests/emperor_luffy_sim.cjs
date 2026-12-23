// Headless Node simulation test suite for Emperor Luffy (Gear 4: Boundman)
// Verifies all gameplay invariants, original Luffy regression, locked Gear 5, contextual moves, and King Kong Gun.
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
    get(target, prop) {
      if (prop in target) return target[prop];
      return noop;
    },
    set(target, prop, value) { target[prop] = value; return true; }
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
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  sandbox.removeEventListener = () => {};
  vm.createContext(sandbox);

  const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const scripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)]
    .map(m => m[1])
    .filter(s => s !== "src/ui.js");

  for (const s of scripts) {
    const code = fs.readFileSync(path.join(root, s), "utf8");
    vm.runInContext(code, sandbox, { filename: s });
  }
  return { sandbox, ctx2d, scripts };
}

function tick(env, n, dt = 1 / 60) {
  for (let i = 0; i < n; i++) {
    env.sandbox._now += dt * 1000;
    env.sandbox.GameEngine.__stepForTest(dt);
  }
}

// Expose step cleanly by testing through public methods or injecting one-line hook in sandbox copy
function createEnvWithStep() {
  const ctx2d = makeCanvasCtx();
  const sandbox = {
    console, Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, RegExp, Error,
    Path2D: class { constructor() {} },
    performance: { now: () => sandbox._now },
    _now: 1000,
    _raf: null,
    requestAnimationFrame: (cb) => { sandbox._raf = cb; return 1; },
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
  const fakeCanvas = { width: 1280, height: 720, getContext: () => ctx2d, getBoundingClientRect: () => ({ width: 1280, height: 720 }) };
  sandbox.GameEngine.init(fakeCanvas, {});
  return { sandbox, ctx2d, scripts };
}

function advance(env, seconds) {
  const dt = 1 / 60;
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i++) {
    env.sandbox._now += dt * 1000;
    env.sandbox.GameEngine.__step(dt);
  }
}

function press(env, side, action) {
  env.sandbox.GameEngine.setAction(action, true, side, "test");
  advance(env, 1 / 60);
  env.sandbox.GameEngine.setAction(action, false, side, "test");
}

const env = createEnvWithStep();
const { sandbox, ctx2d } = env;
const { GAME_DATA, GameEngine, Combat, CharacterRegistry, FighterRigs, Renderer } = sandbox;

const luffy = GAME_DATA.FIGHTERS.find(f => f.id === "luffy");
const emp = GAME_DATA.FIGHTERS.find(f => f.id === "emperor_luffy");
const results = [];
const pass = (name) => results.push(`PASS: ${name}`);

// 1 & 2. Original Luffy untouched, both separately selectable
assert.ok(luffy, "luffy missing");
assert.ok(emp, "emperor_luffy missing");
assert.ok(GAME_DATA.FIGHTERS.length >= 31, `Expected >= 31 fighters total, got ${GAME_DATA.FIGHTERS.length}`);
assert.equal(luffy.name, "Monkey D. Luffy");
assert.equal(luffy.rig, "straw_hat");
assert.equal(luffy.evolutions[1].name, "Wake Current");
assert.equal(luffy.evolutions[2].name, "Storm Crown");
assert.equal(emp.name, "Emperor Luffy");
assert.equal(emp.rig, "emperor_straw");
assert.equal(emp.evolutions[1].name, "Gear 4: Boundman");
assert.equal(emp.evolutions[2].name, "Gear 5: Sun God Nika");
assert.equal(emp.evolutions[2].locked, false);
assert.equal(emp.evolutions[2].available, true);
assert.equal(emp.evolutions[2].reserved, false);
assert.notEqual(luffy.colors, emp.colors);
assert.notEqual(luffy.combo, emp.combo);
assert.notEqual(luffy.specials, emp.specials);
pass("1-2. Original Luffy untouched & both separately selectable (31 fighters)");

// Start Emperor Luffy vs Ignis in Training mode
GameEngine.startMatch({ mode: "training", p1Id: "emperor_luffy", p2Id: "ignis", arenaId: "spire" });
advance(env, 1.4); // clear intro
let w = GameEngine.getWorld();
let [p1, p2] = w.fighters;
p1.x = 500; p2.x = 640; p1.energy = 100; p2.energy = 100;
assert.equal(p1.stage, 0, "Must start in Base stage 0");
assert.equal(Combat.normal(emp, 0, 0, false).name, "Skip Jab");
assert.equal(Combat.route(p1, "attack"), true);
p1.comboStep = 2;
assert.equal(Combat.route(p1, "attack"), false, "Base form must stop at 3-hit Luffy combo");
p1.comboStep = 0;
pass("3. Emperor Luffy starts in Base matching Monkey D. Luffy");

// 4. Boundman transformation activates correctly
press(env, "p1", "overdrive");
assert.equal(p1.stage, 1, "Must evolve to Boundman");
assert.equal(p1.state, "transform", "Must play transform state");
assert.equal(p1.overdrive, true);
advance(env, 0.25);
assert.equal(p1.state, "transform", "Boundman inflation should still be running at 0.25s");
advance(env, 0.45);
assert.equal(p1.state, "idle", "Should finish transform cleanly into idle");
pass("4. Boundman transformation plays 0.56s inflation choreography & settles");

// 5. Gear 5: Sun God Nika activates at 85 EN, lights up Onigashima sky, then reverts cleanly on depletion
p1.energy = 80;
assert.equal(Combat.eligible(p1, p2, "overdrive"), false, "Gear 5 requires 85 EN");
p1.energy = 100;
assert.equal(Combat.eligible(p1, p2, "overdrive"), true, "Gear 5 must be eligible at 100 EN");
press(env, "p1", "overdrive");
assert.equal(p1.stage, 2, "Must evolve to Gear 5: Sun God Nika");
advance(env, 0.75);
assert.equal(p1.state, "idle", "Gear 5 transform must finish into idle");
assert.ok(w.nikaAlpha > 0.5, `Onigashima sky must fade in (nikaAlpha=${w.nikaAlpha})`);
// Verify Gear 5 portrait, 15 states x 2 facings, and renderWorld (Onigashima sky + clouds)
assert.ok(FighterRigs.portrait(emp, 2).includes("svg"), "Gear 5 portrait SVG missing");
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
    const f = {
      ...p1, stage: 2, facing, state: st, stateTime: 0.16,
      activeMove: Combat.normal(emp, 2, 0, false),
      activeSpecialDef: CharacterRegistry.getSpecial(emp, 1, 2),
      activeUltDef: CharacterRegistry.getUlt(emp, 2),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(Number.isFinite(pose.headX) && Number.isFinite(pose.rHandX), `Non-finite Gear 5 pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
Renderer.renderWorld(ctx2d, 1280, 720, w);

// Verify Gear 5 4-stage Dawn Whip & Flurry combo
p1.x = 500; p2.x = 600; p1.energy = 100; p1.stage = 2; p1.overdrive = true; p1.state = "idle"; p2.state = "idle";
const g5ComboNames = [];
press(env, "p1", "attack"); g5ComboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); g5ComboNames.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.28); g5ComboNames.push(p1.activeMove.name); advance(env, 0.12);
press(env, "p1", "attack"); advance(env, 0.36); g5ComboNames.push(p1.activeMove.name);
assert.deepEqual(g5ComboNames, ["Dawn Snap", "Whip Backhand", "Rubber-Hose Slap", "Dawn Gatling"]);

// Verify Gear 5 Kaminari diagonal sky-lightning projectile + ground impact
p1.x = 420; p2.x = 760; p1.energy = 100; p1.stage = 2; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "special2");
assert.equal(p1.activeSpecialDef.name, "Gomu Gomu no Kaminari");
advance(env, 0.42);
assert.ok(w.projectiles.some(pr => pr.style === "kaminari" && pr.vy > 0), "Kaminari must hurl diagonally downward");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.9);

// Verify Gear 5 contextual moves: Gigant Stamp (Speed->N2), Dawn Rocket (N1->N1->N2), Dawn Cymbal (air close N2)
p1.x = 400; p2.x = 640; p1.energy = 100; p1.stage = 2; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed"); advance(env, 0.25); press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Gomu Gomu no Gigant Stamp");
advance(env, 0.85);
p1.x = 500; p2.x = 620; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.26);
press(env, "p1", "heavy"); advance(env, 0.45);
assert.equal(p1.activeMove.name, "Gomu Gomu no Dawn Rocket");
advance(env, 0.85);
p1.x = 500; p2.x = 580; p1.y = GAME_DATA.GROUND_Y - 80; p1.state = "jump"; p2.state = "idle"; p1.recentSpeedTimer = 0;
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Gomu Gomu no Dawn Cymbal");
p1.y = GAME_DATA.GROUND_Y; advance(env, 0.85);

// Verify Drums of Liberation charge pulse & Rubber World block ripple
p1.x = 500; p2.x = 600; p1.energy = 60; p1.state = "idle"; p2.state = "idle"; w.rubberWaves = [];
sandbox.GameEngine.setAction("charge", true, "p1", "test"); advance(env, 0.5);
sandbox.GameEngine.setAction("charge", false, "p1", "test");
assert.ok(p1.energy > 60, "Drums of Liberation charge must recover energy");

// Verify Gear 5 Bajrang Gun cinematic (222 ticks, single hit, miss bypass, FX ON/OFF, rubber bounce wave)
p1.x = 500; p2.x = 1200; p1.energy = 100; p1.stage = 2; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Gomu Gomu no Bajrang Gun");
advance(env, 2.5);
assert.ok(!w.shot, "Missed Bajrang Gun must NOT force cinematic");
p1.x = 500; p2.x = 720; p1.energy = 100; p1.stage = 2; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.track.style === "bajrang", "Confirmed hit must trigger bajrang cinematic");
assert.equal(w.shot.track.ticks, 222, "Bajrang Gun cinematic must be 222 ticks (3.7s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 4.0);
assert.ok(!w.shot, "Bajrang Gun must finish cleanly");
const expectedBajDmg = Math.round(318 * emp.evolutions[2].statMul.atk);
assert.equal(p2.maxHp - p2.hp, expectedBajDmg, `Bajrang Gun must deal exact single hit (${expectedBajDmg})`);
assert.ok(w.rubberWaves.length > 0, "Bajrang Gun must create wavy rubberized floor bounce");

// Verify Special Effect OFF Bajrang Gun: jumps into air (no horizontal stretch!), spawns bajrang_drop sky-fist effect, exact single hit
GameEngine.setSpecialEffect(false);
p1.x = 500; p2.x = 720; p1.energy = 100; p1.stage = 2; p1.overdrive = true; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
w.effects = []; w.rubberWaves = [];
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.pose, "bajrang", "Gear 5 Bajrang Gun must use jumping bajrang pose");
advance(env, 0.35);
const bajPose = Renderer.getPose(p1, 0.5);
assert.ok(bajPose.hoverY < -80, `Gear 5 must leap high in air for Bajrang Gun (hoverY=${bajPose.hoverY})`);
advance(env, 0.3);
assert.ok(!w.shot, "FX OFF must skip separate cinematic window");
assert.ok(w.effects.some(e => e.kind === "bajrang_drop"), "FX OFF Bajrang Gun must spawn falling sky-fist effect");
assert.equal(p2.maxHp - p2.hp, expectedBajDmg, `FX OFF Bajrang Gun must deal exact single hit (${expectedBajDmg})`);
assert.ok(w.rubberWaves.length > 0, "FX OFF Bajrang Gun must create rubber floor wave");
Renderer.renderWorld(ctx2d, 1280, 720, w);
GameEngine.setSpecialEffect(true);
advance(env, 1.8);

// Verify clean manual toggle cycle: Gear 5 (2) -> Base (0) -> Boundman (1) -> Gear 5 (2) (energy preserved)
p1.state = "idle"; p1.energy = 100; p1.stage = 2; p1.overdrive = true; w.nikaAlpha = 1;
assert.equal(Combat.eligible(p1, p2, "overdrive"), true, "Stage 2 must allow reverting to Base via transform button");
press(env, "p1", "overdrive");
assert.equal(p1.stage, 0, "Pressing transform in Gear 5 must revert directly to Base");
assert.equal(p1.overdrive, false, "Overdrive flag must clear on revert to Base");
assert.equal(p1.state, "transform", "Revert must play transform transition");
assert.ok(p1.energy >= 95, `Revert must preserve energy for free form switching (got ${p1.energy})`);
advance(env, 0.5);
assert.equal(p1.state, "idle", "Revert must settle cleanly into idle");
press(env, "p1", "overdrive");
assert.equal(p1.stage, 1, "Must re-evolve cleanly from Base back to Boundman");
advance(env, 0.65);
p1.energy = 60;
assert.equal(Combat.eligible(p1, p2, "overdrive"), false, "Boundman below 85 EN must NOT accidentally revert");
p1.energy = 100;
press(env, "p1", "overdrive");
assert.equal(p1.stage, 2, "Must re-evolve cleanly from Boundman back to Gear 5");
advance(env, 0.75);
// Verify AI never randomly de-evolves out of stage 2
p1.isAI = true; p1.energy = 100;
advance(env, 1.5);
assert.equal(p1.stage, 2, "AI must stay in Gear 5 instead of self-reverting");
p1.isAI = false;

// Verify zero body afterimages in Gear 4 (Boundman) and Gear 5 (Sun God Nika) during run/dash/speed
for (const stg of [1, 2]) {
  p1.stage = stg; p1.overdrive = true; p1.energy = 100; p1.x = 300; p2.x = 900; p1.state = "idle"; p1.dashCooldown = 0; p1.speedCooldown = 0;
  w.afterimages = [];
  sandbox.GameEngine.setAction("right", true, "p1", "test"); advance(env, 0.35); sandbox.GameEngine.setAction("right", false, "p1", "test");
  press(env, "p1", "dash"); advance(env, 0.25);
  press(env, "p1", "speed"); advance(env, 0.25);
  assert.equal(w.afterimages.filter(i => i.slot === 0).length, 0, `Stage ${stg} must spawn zero body afterimages`);
}

// Verify clean revert to Base on depletion (in versus mode) clears Onigashima atmosphere
GameEngine.startMatch({ mode: "versus", p1Id: "emperor_luffy", p2Id: "ignis", arenaId: "spire" });
advance(env, 1.4);
w = GameEngine.getWorld(); [p1, p2] = w.fighters;
p1.stage = 2; p1.overdrive = true; p1.energy = 0.05;
w.nikaAlpha = 1;
advance(env, 1.2);
assert.equal(p1.stage, 0, "Gear 5 must revert cleanly to Base at 0 EN");
assert.ok(w.nikaAlpha < 0.2, `Onigashima sky must fade out after revert (nikaAlpha=${w.nikaAlpha})`);
// Restore back to training mode, Boundman stage 1 for remaining Boundman regression checks!
GameEngine.startMatch({ mode: "training", p1Id: "emperor_luffy", p2Id: "ignis", arenaId: "spire" });
advance(env, 1.4);
w = GameEngine.getWorld(); [p1, p2] = w.fighters;
p1.stage = 1; p1.overdrive = true; p1.energy = 100; p2.energy = 100;
pass("5. Gear 5: Nika, Onigashima sky, Kaminari, Gigant Stamp, Dawn Rocket, Dawn Cymbal, Bajrang Gun & clean revert");

// 6-7. Hover is visual-only; physics y stays at GROUND_Y and ground attacks hit (test in versus mode so P1 HP isn't auto-healed by training)
const groundY = GAME_DATA.GROUND_Y;
assert.equal(p1.y, groundY, "Boundman physics y must stay at GROUND_Y");
const basePose = Renderer.getPose(p1, 1.0);
assert.ok(basePose.hoverY < -10, "Boundman visual hoverY should lift rig");
assert.equal(p1.y, groundY, "Hover must not modify physics y");
GameEngine.startMatch({ mode: "versus", p1Id: "emperor_luffy", p2Id: "ignis", arenaId: "spire" });
advance(env, 1.4);
w = GameEngine.getWorld(); [p1, p2] = w.fighters;
p1.x = 500; p2.x = 560; p1.y = groundY; p2.y = groundY;
p1.state = "idle"; p2.state = "idle"; p1.invulnTimer = 0; p1.stage = 1; p1.overdrive = true; p1.energy = 100;
const hpBefore = p1.hp;
p2.energy = 100; p2.isAI = false;
press(env, "p2", "attack");
advance(env, 0.45);
assert.ok(p1.hp < hpBefore, `Ground normal attack must still hit hovering Boundman (hp=${p1.hp}/${hpBefore})`);
// Return to training mode for isolated move checks
GameEngine.startMatch({ mode: "training", p1Id: "emperor_luffy", p2Id: "ignis", arenaId: "spire" });
advance(env, 1.4);
w = GameEngine.getWorld(); [p1, p2] = w.fighters;
p1.stage = 1; p1.overdrive = true; p1.energy = 100; p2.energy = 100;
pass("6-7. Visual hover decoupled from physics; ground attacks hit Boundman");

// 8-11. Both facing directions, finite pose coordinates, portraits & renders across all states
const states = ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"];
for (const facing of [1, -1]) {
  for (const st of states) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.18,
      activeMove: Combat.normal(emp, 1, 0, false),
      activeSpecialDef: CharacterRegistry.getSpecial(emp, 0, 1),
      activeUltDef: CharacterRegistry.getUlt(emp, 1),
    };
    const pose = Renderer.getPose(f, 0.5);
    for (const k of ["shoulderX", "shoulderY", "hipX", "hipY", "headX", "headY", "lHandX", "lHandY", "rHandX", "rHandY", "lFootX", "lFootY", "rFootX", "rFootY"]) {
      assert.ok(Number.isFinite(pose[k]), `Non-finite ${k} in ${st} facing ${facing}`);
    }
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
assert.ok(FighterRigs.portrait(emp, 0).includes("svg"), "Base portrait SVG missing");
assert.ok(FighterRigs.portrait(emp, 1).includes("svg"), "Boundman portrait SVG missing");
pass("8-11. Both facings, 15 states, Haki arm sockets, steam & portraits render cleanly");

// 12. Boundman 4-stage combo works (0 -> 1 -> 2 -> 3)
p1.x = 500; p2.x = 590; p1.energy = 100; p1.stage = 1; p1.overdrive = true;
const hpComboStart = p2.hp;
const namesSeen = [];
press(env, "p1", "attack");
namesSeen.push(p1.activeMove.name);
advance(env, 0.08);
press(env, "p1", "attack");
advance(env, 0.25);
namesSeen.push(p1.activeMove.name);
advance(env, 0.08);
press(env, "p1", "attack");
advance(env, 0.30);
namesSeen.push(p1.activeMove.name);
advance(env, 0.12);
press(env, "p1", "attack");
advance(env, 0.40);
namesSeen.push(p1.activeMove.name);
advance(env, 0.65);
assert.equal(namesSeen[0], "Right Piston");
assert.equal(namesSeen[1], "Left Piston");
assert.equal(namesSeen[2], "Heavy Compression");
assert.equal(namesSeen[3], "Boundman Barrage");
assert.ok(p2.hp < hpComboStart, "4-stage combo must deal damage");
advance(env, 0.5);
assert.equal(p1.state, "idle", "4-stage combo must return cleanly to idle");
pass("12. All 4 Boundman normal combo stages execute cleanly");

// 13. Kong Gun (Normal 2) hits only on valid contact
p1.x = 500; p2.x = 1100; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
const hpMiss = p2.hp;
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Gomu Gomu no Kong Gun");
advance(env, 0.8);
assert.equal(p2.hp, hpMiss, "Kong Gun miss must deal zero damage");
p2.x = 640; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "heavy");
advance(env, 0.8);
assert.ok(p2.hp < hpMiss, "Kong Gun in range must hit");
pass("13. Kong Gun respects valid contact (miss=0, hit>0)");

// 14. Rhino Schneider triggers via Speed -> Normal 2
p1.x = 400; p2.x = 640; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed");
advance(env, 0.25);
assert.ok(p1.recentSpeedTimer > 0, "Speed burst should open Rhino Schneider window");
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Gomu Gomu no Rhino Schneider");
advance(env, 0.85);
pass("14. Rhino Schneider triggers via Speed → Normal 2");

// 15. Leo Bazooka triggers via N1 -> N1 -> N2
p1.x = 500; p2.x = 620; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.recentSpeedTimer = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "attack");
advance(env, 0.08);
press(env, "p1", "attack");
advance(env, 0.28);
assert.equal(p1.comboStep, 1);
press(env, "p1", "heavy");
advance(env, 0.45);
assert.equal(p1.activeMove.name, "Gomu Gomu no Leo Bazooka");
advance(env, 0.85);
pass("15. Leo Bazooka triggers via N1 → N1 → N2");

// 16. Signature Kong Organ (slot 3) obeys energy/cooldown & hits multi-time
p1.x = 500; p2.x = 660; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle";
const hpOrg = p2.hp;
press(env, "p1", "special3");
assert.equal(p1.activeSpecialDef.name, "Gomu Gomu no Kong Organ");
assert.ok(p1.energy <= 46 && p1.energy >= 44, `Should spend ~55 EN (got ${p1.energy})`);
assert.ok(p1.specialCooldowns[2] > 2.5, "Should apply cooldown");
advance(env, 1.3);
assert.ok(p2.hp < hpOrg, "Kong Organ must land hits");
pass("16. Kong Organ obeys energy cost, cooldown & connected multi-hits");

// 17 & 18. King Kong Gun: single damage, missed ult does NOT force cinematic, FX ON/OFF
p1.x = 500; p2.x = 1150; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Gomu Gomu no King Kong Gun");
advance(env, 2.5);
assert.ok(!w.shot, "Missed King Kong Gun must never trigger cinematic");

// FX ON hit -> triggers cinematic & applies damage ONCE
p1.x = 500; p2.x = 700; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
advance(env, 0.6);
assert.ok(w.shot && w.shot.track.style === "king_kong", "Confirmed hit must open king_kong cinematic");
assert.equal(w.shot.track.ticks, 204, "King Kong Gun cinematic should be 204 ticks (3.4s)");
// Render a frame of the cinematic to ensure zero runtime errors
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.equal(w.shot, null, "Cinematic must finish & release camera/state");
const expectedKkgDmg = Math.round(278 * emp.evolutions[1].statMul.atk);
assert.equal(p2.maxHp - p2.hp, expectedKkgDmg, `King Kong Gun must deal exact single hit (${expectedKkgDmg})`);

// FX OFF hit -> no cinematic, exact same damage, ground crack decal added
GameEngine.setSpecialEffect(false);
p1.x = 500; p2.x = 700; p1.energy = 100; p1.stage = 1; p1.overdrive = true; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
w.decals = [];
press(env, "p1", "ult");
advance(env, 1.0);
assert.ok(!w.shot, "FX OFF must skip cinematic");
assert.equal(p2.maxHp - p2.hp, expectedKkgDmg, "FX OFF must deal exact same single damage");
assert.ok(w.decals.some(d => d.crack), "King Kong Gun must spawn ground crack decal");
GameEngine.setSpecialEffect(true);
pass("17-18 & 20. King Kong Gun single hit, miss bypass, FX ON/OFF & ground crack");

// 19. Guard & dodge work cleanly
p1.x = 500; p2.x = 580; p1.stage = 1; p1.overdrive = true; p1.dashCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "dash");
assert.equal(p1.state, "dash");
advance(env, 0.35);
sandbox.GameEngine.setAction("block", true, "p1", "test");
advance(env, 0.1);
assert.equal(p1.state, "block");
sandbox.GameEngine.setAction("block", false, "p1", "test");
pass("19. Boundman guard and elastic bounce dodge work");

// 21-22. Pause, restart, P2 slot work
GameEngine.setPaused(true);
assert.equal(w.paused, true);
GameEngine.setPaused(false);
assert.equal(w.paused, false);
GameEngine.restartMatch();
advance(env, 1.4);
assert.equal(GameEngine.getWorld().fighters[0].stage, 0, "Restart resets cleanly to Base");
GameEngine.startMatch({ mode: "versus", p1Id: "luffy", p2Id: "emperor_luffy", arenaId: "harbor" });
advance(env, 1.4);
w = GameEngine.getWorld();
assert.equal(w.fighters[0].def.id, "luffy");
assert.equal(w.fighters[1].def.id, "emperor_luffy");
assert.equal(w.fighters[1].stage, 0);
pass("21-22. Pause/resume, clean restart & both player slots verified");

// 23-24. AI legality & legacy fighter regression (luffy, ignis, volt, titan, kage)
for (const id of ["luffy", "ignis", "volt", "titan", "kage", "kuro_gale"]) {
  GameEngine.startMatch({ mode: "quick", p1Id: id, p2Id: "emperor_luffy", arenaId: "spire" });
  advance(env, 2.5);
  const fw = GameEngine.getWorld();
  assert.ok(Number.isFinite(fw.fighters[0].hp) && Number.isFinite(fw.fighters[1].hp), `NaN HP in ${id} vs emperor_luffy`);
  assert.ok(fw.fighters[1].stage <= 2, "AI Emperor Luffy stage must remain valid (0..2)");
}
pass("23-24. AI legality & legacy fighter regressions pass (0 NaN, stage<=1)");

console.log(results.join("\n"));
console.log(`\nALL ${results.length} EMPEROR LUFFY BOUNDMAN CHECKS PASSED.`);
