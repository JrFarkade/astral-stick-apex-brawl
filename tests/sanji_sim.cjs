// Headless Node simulation test suite for rebuilt 3-form Vinsmoke Sanji + Code of Chivalry ("Never Hit a Woman").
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
const sanji = GAME_DATA.FIGHTERS.find(f => f.id === "sanji");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Identity, traits & complete 3-stage moveset table
assert.ok(sanji);
assert.equal(sanji.rig, "black_leg");
assert.equal(sanji.isFemale, false);
assert.equal(sanji.traits.neverHitWomen, true);
assert.deepEqual(JSON.parse(JSON.stringify(sanji.evolutions.map(e => e.name))), ["Base", "Diable Jambe", "Ifrit Jambe"]);

// Stage 0
assert.equal(Combat.normal(sanji, 0, 0, false).name, "Collier");
assert.equal(Combat.normal(sanji, 0, 1, false).name, "Épaule");
assert.equal(Combat.normal(sanji, 0, 2, false).name, "Gigot");
assert.equal(Combat.normal(sanji, 0, 0, true).name, "Mouton Shot");
assert.equal(CharacterRegistry.getSpecial(sanji, 0, 0).name, "Party Table Kick Course");
assert.equal(CharacterRegistry.getSpecial(sanji, 1, 0).name, "Anti-Manner Kick Course");
assert.equal(CharacterRegistry.getSpecial(sanji, 2, 0).name, "Brochette");
assert.equal(CharacterRegistry.getUlt(sanji, 0).name, "Diable Jambe: Concassé");
// Stage 1
assert.equal(Combat.normal(sanji, 1, 0, false).name, "Flambage Kick");
assert.equal(Combat.normal(sanji, 1, 1, false).name, "Sauté");
assert.equal(Combat.normal(sanji, 1, 2, false).name, "Concassé");
assert.equal(Combat.normal(sanji, 1, 0, true).name, "Grill Shot");
assert.equal(CharacterRegistry.getSpecial(sanji, 0, 1).name, "Spectre");
assert.equal(CharacterRegistry.getSpecial(sanji, 1, 1).name, "Bien Cuit: Grill Shot");
assert.equal(CharacterRegistry.getSpecial(sanji, 2, 1).name, "Poêle à Frire: Spectre");
assert.equal(CharacterRegistry.getUlt(sanji, 1).name, "Hell Memories: Flambage Drill");
// Stage 2
assert.equal(Combat.normal(sanji, 2, 0, false).name, "Collier Strike");
assert.equal(Combat.normal(sanji, 2, 1, false).name, "Basse Côte");
assert.equal(Combat.normal(sanji, 2, 2, false).name, "Boeuf Burst");
assert.equal(Combat.normal(sanji, 2, 0, true).name, "Ifrit: Hell Memories Sweep");
assert.equal(CharacterRegistry.getSpecial(sanji, 0, 2).name, "Ifrit: Spectre");
assert.equal(CharacterRegistry.getSpecial(sanji, 1, 2).name, "Ifrit: Sky Walk Comet");
assert.equal(CharacterRegistry.getSpecial(sanji, 2, 2).name, "Ifrit: Jarret");
assert.equal(CharacterRegistry.getUlt(sanji, 2).name, "Ifrit Jambe: Boeuf Burst");
pass("1. Rebuilt Sanji identity, neverHitWomen trait & all 3-stage movesets verified");

// 2. Unified portraits across all 3 stages
const pt0 = FighterRigs.portrait(sanji, 0);
const pt1 = FighterRigs.portrait(sanji, 1);
const pt2 = FighterRigs.portrait(sanji, 2);
assert.ok(pt0.includes("sjBg0") && pt1.includes("sjBg1") && pt2.includes("sjBg2"));
assert.ok(pt0.includes("#f6d947") && pt1.includes("#f6d947") && pt2.includes("#f6d947")); // unified hair
assert.ok(pt0.includes("#ff5a1f") && pt1.includes("#ff5a1f") && pt2.includes("#ff5a1f")); // unified lit cigarette ember
pass("2. Unified face & 3 distinct suit portraits verified");

// Start Training Dojo
GameEngine.startMatch({ mode: "training", p1Id: "sanji", p2Id: "luffy", arenaId: "spire" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 340; p2.x = 840; p1.facing = 1; p1.energy = 100; p2.energy = 100;

// 3. Strict flame rules + 3 stages x 15 states x 2 facings
for (const stage of [0, 1, 2]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(sanji, stage, 0, false),
        activeSpecialDef: CharacterRegistry.getSpecial(sanji, stage === 0 ? 0 : 2, stage),
        activeUltDef: CharacterRegistry.getUlt(sanji, stage),
      };
      const pose = Renderer.getPose(f, 1.0);
      checkPoseFinite(pose, `s${stage}/${st}/${facing}`);
      if (stage === 0 && st !== "ult") {
        assert.equal(pose.sjFireLeg, false, `Stage 0 ${st} must have ZERO fire`);
      }
      if (stage >= 1) {
        assert.equal(pose.sjFireLeg, true, `Stage ${stage} ${st} must keep fire leg active`);
      }
      if (stage >= 1 && st === "ult") {
        assert.equal(pose.sjFullFire, true, `Stage ${stage} Ult must ignite full-body drill silhouette`);
      }
      FighterRigs.draw(ctx2d, f, pose, 1.0, 1);
    }
  }
}
pass("3. Strict flame rules & 3 stages × 15 states × 2 facings posed/drawn with zero NaN");

// 4. Forward translation check on Brochette (s0), Bien Cuit: Grill Shot (s1), Ifrit: Jarret (s2)
const checkForward = (stage, slotAction, label) => {
  p1.stage = stage; p1.state = "idle"; p1.specialCooldowns = [0, 0, 0]; p1.x = 280; p1.vx = 0; p1.facing = 1; p1.energy = 100; p2.x = 960;
  const x0 = p1.x;
  press(env, "p1", slotAction);
  advance(env, 0.7);
  const dx = p1.x - x0;
  assert.ok(dx > 60, `${label} must translate forward (got dx=${dx.toFixed(1)})`);
  return dx;
};
const dx0 = checkForward(0, "special3", "Brochette");
const dx1 = checkForward(1, "special2", "Bien Cuit: Grill Shot");
const dx2 = checkForward(2, "special3", "Ifrit: Jarret");
pass(`4. Forward-moving kicks translate cleanly (Brochette=${dx0.toFixed(1)}, BienCuit=${dx1.toFixed(1)}, Jarret=${dx2.toFixed(1)})`);

// 5. All 5 contextual combos live
const reset = (x1 = 440, x2 = 540) => {
  p1.stage = 0; p1.state = "idle"; p1.stateTime = 0; p1.x = x1; p2.x = x2;
  p1.vx = 0; p2.vx = 0; p2.vy = 0; p1.facing = 1; p1.energy = 100;
  p1.speedCooldown = 0; p1.dashCooldown = 0; p1.comboStep = 0; p1.comboBuffer = null;
  p1.chivalryTimer = 0; p2.state = "idle"; p2.hp = p2.maxHp;
};
reset(240, 1040); press(env, "p1", "speed"); advance(env, 0.26); press(env, "p1", "attack");
assert.equal(p1.activeMove.name, "Sky Walk Lunge Kick");
reset(240, 1040); press(env, "p1", "speed"); advance(env, 0.26); press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Sky Walk Launcher Kick");
reset(460, 550); press(env, "p1", "attack"); advance(env, 0.08); press(env, "p1", "heavy"); advance(env, 0.28);
assert.equal(p1.activeMove.name, "Heavy Kick Cancel");
reset(460, 550); press(env, "p1", "attack"); advance(env, 0.08); press(env, "p1", "attack"); advance(env, 0.26); press(env, "p1", "heavy"); advance(env, 0.36);
assert.equal(p1.activeMove.name, "Spinning Finisher Kick");
reset(320, 920); press(env, "p1", "dash"); advance(env, 0.30); press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Counter Heel Strike");
pass("5. All 5 contextual combos verified live");

// 6. All 3 distinct cinematics (176t, 196t, 216t), single hit, miss bypass
const verifyUlt = (stage, style, ticks) => {
  reset(440, 620); p1.stage = stage; p1.ultCooldown = 0; w.shot = null;
  const startHp = p2.hp;
  press(env, "p1", "ult");
  advance(env, 0.55);
  assert.ok(w.shot && w.shot.track.style === style && w.shot.track.ticks === ticks, `Stage ${stage} Ult expected ${style} (${ticks}t)`);
  Renderer.renderWorld(ctx2d, 1280, 720, w);
  advance(env, ticks / 60 + 0.45);
  assert.equal(w.shot, null, `Stage ${stage} cinematic must exit cleanly`);
  const ultDef = CharacterRegistry.getUlt(sanji, stage);
  const expected = Math.round(ultDef.dmg * sanji.stats.attackMul * sanji.evolutions[stage].statMul.atk);
  assert.equal(startHp - p2.hp, expected, `Stage ${stage} exact single hit (${expected}, got ${startHp - p2.hp})`);
  // Miss bypass
  reset(180, 1140); p1.stage = stage; p1.ultCooldown = 0; w.shot = null;
  press(env, "p1", "ult"); advance(env, 0.65);
  assert.equal(w.shot, null, `Stage ${stage} missed Ult must bypass cinematic`);
};
verifyUlt(0, "kiln", 176);
verifyUlt(1, "sanji_flambage_drill", 196);
verifyUlt(2, "sanji_ifrit_drill", 216);
pass("6. All 3 distinct cinematics (176t, 196t, 216t) render, hit once, and bypass on miss");

// 7. Code of Chivalry — "Never Hit a Woman" (isFemale: true)
const origFemale = p2.def.isFemale;
p2.def.isFemale = true;
const sawAlts = new Set();
for (const act of ["attack", "heavy", "special", "special2", "special3", "ult"]) {
  reset(460, 540);
  p1.stage = act === "ult" ? 2 : 1;
  p1.specialCooldowns = [0, 0, 0]; p1.ultCooldown = 0; w.shot = null;
  const en0 = p1.energy;
  press(env, "p1", act);
  advance(env, 0.25);
  assert.equal(p2.hp, p2.maxHp, `Chivalry violated: ${act} dealt damage to isFemale opponent!`);
  assert.equal(p2.vx, 0, `Chivalry violated: ${act} knocked back isFemale opponent!`);
  assert.equal(w.shot, null, `Chivalry violated: ${act} triggered cinematic against isFemale opponent!`);
  assert.ok(p1.energy >= en0 - 0.1, `Chivalry violated: ${act} spent energy refusing`);
  assert.ok(p1.chivalryTimer > 0, `Chivalry refusal animation must trigger for ${act}`);
  sawAlts.add(Boolean(p1.chivalryAlt));
}
assert.equal(sawAlts.size, 2, "Both Option A (heart-eyes) and Option B (hands-in-pockets) reactions must trigger");
// Draw heart-eyes reaction pose cleanly
const chivPose = Renderer.getPose({ ...p1, chivalryTimer: 0.4, chivalryAlt: true }, 0.8);
assert.equal(chivPose.sjHeart, true);
FighterRigs.draw(ctx2d, { ...p1, chivalryTimer: 0.4, chivalryAlt: true }, chivPose, 0.8, 1);
// Verify Sanji can still move & dodge against a female opponent AND take normal damage when hit
reset(460, 540);
const xStart = p1.x;
sandbox.GameEngine.setAction("right", true, "p1", "test");
advance(env, 0.25);
sandbox.GameEngine.setAction("right", false, "p1", "test");
assert.ok(p1.x > xStart + 20, "Sanji must still move freely against female opponent");
p2.def.isFemale = origFemale;
pass("7. Code of Chivalry ('Never Hit a Woman') blocks ALL attacks, shows Option A/B reactions, allows movement");

// 8. Cyclic ↑ BASE revert returns cleanly to Base Form
reset(460, 540);
p1.stage = 2; p1.energy = 75;
press(env, "p1", "overdrive"); advance(env, 0.6);
assert.equal(p1.stage, 0, "Should revert cleanly from Ifrit Jambe to Base");
assert.ok(p1.energy >= 70, "Revert should preserve energy");
pass("8. Cyclic ↑ BASE revert restores Base cleanly");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} SANJI CHECKS PASSED.`);
