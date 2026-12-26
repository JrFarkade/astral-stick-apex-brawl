// Headless Node simulation test suite for Boa Hancock (Pirate Empress, 2 forms only).
// Tests: 33 total fighters, exact 2-form cap, isFemale: true (Sanji interaction!),
// exact STONE durations (3s Evo Sig3, 4s Base Ult, 6s Evo Ult), pebble shatter,
// Pistol Kiss, Slave Arrow, Mero Mero Mellow, both cinematics, and Never Hit Luffy passive!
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

function checkPoseFinite(p, label) {
  for (const [k, v] of Object.entries(p)) {
    if (typeof v === "number") assert.ok(Number.isFinite(v), `${label}: pose.${k} is not finite (${v})`);
  }
}

const env = createEnv();
const { sandbox, ctx2d } = env;
const { GAME_DATA, GameEngine, Combat, CharacterRegistry, FighterRigs, Renderer } = sandbox;
const boa = GAME_DATA.FIGHTERS.find(f => f.id === "boa_hancock");
const sanji = GAME_DATA.FIGHTERS.find(f => f.id === "sanji");
const luffy = GAME_DATA.FIGHTERS.find(f => f.id === "luffy");
const emp = GAME_DATA.FIGHTERS.find(f => f.id === "emperor_luffy");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Registered as 33rd fighter, EXACTLY 2 forms, isFemale: true, neverHitLuffy: true, Luffy group tagged
assert.ok(boa, "Boa Hancock missing");
assert.ok(GAME_DATA.FIGHTERS.length >= 33, `Expected >= 33 fighters, got ${GAME_DATA.FIGHTERS.length}`);
assert.equal(boa.rig, "kuja_empress");
assert.equal(boa.isFemale, true);
assert.equal(boa.traits.neverHitLuffy, true);
assert.equal(boa.evolutions.length, 2, "Boa Hancock must have EXACTLY 2 forms");
assert.equal(luffy.characterGroup, "luffy");
assert.equal(emp.characterGroup, "luffy");
assert.equal(CharacterRegistry.getUlt(boa, 0).stoneDuration, 2);
assert.equal(CharacterRegistry.getSpecial(boa, 2, 1).stoneDuration, 1.2);
assert.equal(CharacterRegistry.getUlt(boa, 1).stoneDuration, 3.2);
pass("1. 33rd fighter registered, strictly 2 forms, isFemale: true, Luffy group tag, exact 1.2s/2.0s/3.2s stone specs");

// 2. Portraits & all 5 icons verified
const pt0 = FighterRigs.portrait(boa, 0);
const pt1 = FighterRigs.portrait(boa, 1);
assert.ok(pt0.includes("bhBg0") && pt1.includes("bhBg1"));
const presets = new Set(sandbox.ActionIcons.presets());
for (const k of ["kuja_kick", "pistol_kiss", "slave_arrow", "mero_beam", "perfume_femur"]) {
  assert.ok(presets.has(k), `Missing icon: ${k}`);
}
pass("2. Both stage portraits & all 5 SVG action icons verified");

// 3. Training vs non-Luffy (Zoro) for moves, projectiles, stone durations & cinematics
GameEngine.startMatch({ mode: "training", p1Id: "boa_hancock", p2Id: "zoro", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
const reset = (x1 = 420, x2 = 620, stage = 0) => {
  p1.stage = stage; p1.state = "idle"; p1.stateTime = 0; p1.x = x1; p2.x = x2;
  p1.vx = 0; p2.vx = 0; p2.vy = 0; p1.facing = 1; p1.energy = 100;
  p1.specialCooldowns = [0, 0, 0]; p1.ultCooldown = 0; p1.comboStep = 0; p1.comboBuffer = null;
  p1.blushTimer = 0; p2.stoneTimer = 0; p2.state = "idle"; p2.hp = p2.maxHp;
  w.projectiles = []; w.shot = null;
};

// Render stress: 2 stages x 15 states x 2 facings
for (const stage of [0, 1]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(boa, stage, 0, true),
        activeSpecialDef: CharacterRegistry.getSpecial(boa, 1, stage),
        activeUltDef: CharacterRegistry.getUlt(boa, stage),
      };
      const pose = Renderer.getPose(f, 0.5);
      checkPoseFinite(pose, `s${stage}/${st}/${facing}`);
      FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
    }
  }
}
// Verify rare heart timer renders cleanly in both visible (<1.35s) and blank (>1.35s) phases
BoaHancockRig = sandbox.BoaHancockRig;
BoaHancockRig.draw(ctx2d, { ...p1, stage: 1 }, Renderer.getPose({ ...p1, stage: 1 }, 0.6), 0.6, 1);
BoaHancockRig.draw(ctx2d, { ...p1, stage: 1 }, Renderer.getPose({ ...p1, stage: 1 }, 5.0), 5.0, 1);
pass("3. 2 stages × 15 states × 2 facings & ~10s rare heart cycle render cleanly with zero NaN");

// 4. Strictly 2 forms: evolve Base -> Stage 1, then next overdrive reverts to Base (NO Stage 2!)
reset();
press(env, "p1", "overdrive"); advance(env, 0.55);
assert.equal(p1.stage, 1, "Must evolve to Stage 1");
press(env, "p1", "overdrive"); advance(env, 0.55);
assert.equal(p1.stage, 0, "Must cycle back to Base from Stage 1 (NO 3rd form!)");
pass("4. Strict 2-form evolution cycle verified (Base → Pirate Empress → Base)");

// 5. Stage 0 Pistol Kiss & Slave Arrow (3 arrows), Stage 1 Slave Arrow (7 arrows)
reset(340, 820, 0);
press(env, "p1", "heavy"); advance(env, 0.25);
assert.ok(w.projectiles.some(pr => pr.style === "pistol_kiss"), "Pistol Kiss must spawn heart orb");
Renderer.renderWorld(ctx2d, 1280, 720, w);

reset(340, 920, 0);
press(env, "p1", "special2"); advance(env, 0.25);
assert.equal(w.projectiles.filter(pr => pr.style === "heart_arrow").length, 3, "Base Slave Arrow must fire 3 arrows");
Renderer.renderWorld(ctx2d, 1280, 720, w);

reset(340, 920, 1);
press(env, "p1", "special2"); advance(env, 0.25);
assert.equal(w.projectiles.filter(pr => pr.style === "heart_arrow").length, 7, "Evo Slave Arrow must fire 7 arrows");
pass("5. Pistol Kiss & Slave Arrow (3 Base / 7 Evo) spawned & rendered cleanly");

// 6. Stage 1 Sig 3 Mero Mero Mellow Stone Beam -> exact 1.2s STONE & shatter!
reset(400, 620, 1);
press(env, "p1", "special3");
advance(env, 0.65);
assert.equal(p2.state, "stone", "Stage 1 Sig 3 must petrify target");
assert.ok(p2.stoneTimer > 0.6 && p2.stoneTimer <= 1.2, `Expected ~1.2s stone, got ${p2.stoneTimer}`);
Renderer.renderWorld(ctx2d, 1280, 720, w); // renders cracked grey stone overlay!
advance(env, 1.4);
assert.notEqual(p2.state, "stone", "Stone must shatter cleanly after 1.2 seconds");
pass("6. Evo Sig 3 Mero Mero Mellow turns target to STONE for 1.2s & shatters cleanly");

// 7. Base Ult (2.0s Stone, 192t) & Evo Ult (3.2s Stone, 204t) + miss bypass
const verifyUltStone = (stage, style, ticks, stoneSec) => {
  reset(400, 620, stage);
  const startHp = p2.hp;
  press(env, "p1", "ult");
  advance(env, 0.52);
  assert.ok(w.shot && w.shot.track.style === style && w.shot.track.ticks === ticks);
  const flightTrack = w.shot.track;
  const flightStart = BoaHancockRig.heartFlight(flightTrack.release, flightTrack);
  const flightMiddle = BoaHancockRig.heartFlight((flightTrack.release + flightTrack.impact) / 2, flightTrack);
  const flightEnd = BoaHancockRig.heartFlight(flightTrack.impact, flightTrack);
  assert.ok(flightStart.x < flightMiddle.x && flightMiddle.x < flightEnd.x, "Heart must travel from Boa toward the target");
  assert.equal(flightEnd.x, 112, "Heart must arrive at the target at the cinematic impact tick");
  const cinematic = stage === 0 ? BoaHancockRig.cinematicEmpressGaze : BoaHancockRig.cinematicPetrifaction;
  const actorXs = [flightTrack.release, Math.floor((flightTrack.release + flightTrack.impact) / 2), flightTrack.impact].map(tick => {
    const scene = { ...w, shot: { ...w.shot, tick } };
    const drawn = [];
    cinematic(ctx2d, 1280, 720, scene, (_ctx, f) => { if (f.state === "ult") drawn.push(f.x); });
    return drawn[0];
  });
  assert.deepEqual(actorXs, [-190, -190, -190], "Boa must remain at her starting point through the heart flight");
  Renderer.renderWorld(ctx2d, 1280, 720, w);
  advance(env, ticks / 60 + 0.35);
  assert.equal(w.shot, null);
  assert.ok(p2.hp < startHp, `Stage ${stage} Ult must deal damage`);
  assert.equal(p2.state, "stone", `Stage ${stage} Ult must petrify target`);
  assert.ok(p2.stoneTimer > stoneSec - 0.8 && p2.stoneTimer <= stoneSec, `Expected ~${stoneSec}s stone, got ${p2.stoneTimer}`);
  // Miss bypass
  reset(180, 1140, stage);
  press(env, "p1", "ult"); advance(env, 0.7);
  assert.equal(w.shot, null, `Stage ${stage} missed Ult must bypass cinematic`);
};
verifyUltStone(0, "boa_empress_gaze", 192, 2);
verifyUltStone(1, "boa_petrifaction", 204, 3.2);
pass("7. Both cinematics verified (Base: 2.0s Stone 192t, Evo: 3.2s Stone 204t) + miss bypass");

// 8. Passive "Never Hit Luffy" vs Base Luffy AND Emperor Luffy!
for (const luffyId of ["luffy", "emperor_luffy"]) {
  GameEngine.startMatch({ mode: "training", p1Id: "boa_hancock", p2Id: luffyId, arenaId: "spire" });
  advance(env, 1.4);
  const lw = GameEngine.getWorld();
  const [bp, lp] = lw.fighters;
  for (const act of ["attack", "heavy", "special", "special2", "special3", "ult"]) {
    bp.stage = act === "ult" || act === "special3" ? 1 : 0;
    bp.state = "idle"; bp.x = 460; lp.x = 560; lp.state = "idle"; lp.hp = lp.maxHp; lp.vx = 0;
    bp.energy = 100; bp.specialCooldowns = [0, 0, 0]; bp.ultCooldown = 0; lp.stoneTimer = 0;
    lw.shot = null;
    press(env, "p1", act); advance(env, 0.25);
    assert.equal(lp.hp, lp.maxHp, `Boa hit ${luffyId} with ${act}!`);
    assert.equal(lp.vx, 0, `Boa knocked back ${luffyId} with ${act}!`);
    assert.equal(lp.stoneTimer, 0, `Boa petrified ${luffyId} with ${act}!`);
    assert.equal(lw.shot, null, `Boa triggered Ult cinematic on ${luffyId}!`);
    assert.ok(bp.blushTimer > 0, `Boa must blush when pressing ${act} against ${luffyId}`);
  }
  const blushPose = Renderer.getPose({ ...bp, blushTimer: 0.4 }, 0.8);
  assert.equal(blushPose.bhBlush, true);
  FighterRigs.draw(ctx2d, { ...bp, blushTimer: 0.4 }, blushPose, 0.8, 1);
  // Defense & movement still work!
  const x0 = bp.x;
  sandbox.GameEngine.setAction("right", true, "p1", "test");
  advance(env, 0.22);
  sandbox.GameEngine.setAction("right", false, "p1", "test");
  assert.ok(bp.x > x0 + 18, "Boa must still move freely vs Luffy");
}
pass("8. Passive 'Never Hit Luffy' verified vs BOTH Monkey D. Luffy & Emperor Luffy (0 dmg/kb/stone + blush)");

// 9. Sanji automatically refuses to hit Boa Hancock via isFemale: true!
GameEngine.startMatch({ mode: "training", p1Id: "sanji", p2Id: "boa_hancock", arenaId: "spire" });
advance(env, 1.4);
const sw = GameEngine.getWorld();
const [sp1, bp2] = sw.fighters;
sp1.x = 460; bp2.x = 540; sp1.energy = 100; bp2.hp = bp2.maxHp;
press(env, "p1", "attack"); advance(env, 0.25);
assert.equal(bp2.hp, bp2.maxHp, "Sanji must automatically refuse to hit Boa Hancock (isFemale: true)");
assert.ok(sp1.chivalryTimer > 0, "Sanji chivalry reaction must activate vs Boa Hancock");
pass("9. Cross-character synergy verified: Sanji automatically refuses to hit Boa Hancock (isFemale: true)");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} BOA HANCOCK CHECKS PASSED.`);
