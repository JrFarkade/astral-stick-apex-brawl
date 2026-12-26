// Headless Node simulation test suite for Nico Robin (Devil Child, 2 forms only).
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
const robin = GAME_DATA.FIGHTERS.find(f => f.id === "nico_robin");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Registered as 34th fighter, strictly 2 forms, isFemale: true
assert.ok(robin, "Nico Robin missing");
assert.ok(GAME_DATA.FIGHTERS.length >= 34, `Expected >= 34 fighters, got ${GAME_DATA.FIGHTERS.length}`);
assert.equal(robin.rig, "hana_bloom");
assert.equal(robin.isFemale, true);
assert.equal(robin.evolutions.length, 2, "Nico Robin must have EXACTLY 2 forms");
assert.equal(robin.evolutions[0].name, "Base");
assert.equal(robin.evolutions[1].name, "Onigashima Raid");
assert.equal(Combat.normal(robin, 0, 0, true).name, "Cien Fleur: Delphinium");
assert.equal(Combat.normal(robin, 1, 0, true).name, "Gigante Fleur: Giant Stomp");
assert.equal(CharacterRegistry.getUlt(robin, 0).name, "Cien Fleur: Gigantesco Mano");
assert.equal(CharacterRegistry.getUlt(robin, 1).name, "Gigante Fleur: Half-Body Lotus");
pass("1. 34th fighter registered, strictly 2 forms, isFemale: true & full moveset verified");

// 2. Both portraits & all 5 SVG icons
const pt0 = FighterRigs.portrait(robin, 0);
const pt1 = FighterRigs.portrait(robin, 1);
assert.ok(pt0.includes("nrBg0") && pt0.includes("#ea580c")); // Base orange sunglasses!
assert.ok(pt1.includes("nrBg1") && !pt1.includes("#ea580c")); // Evo NO sunglasses!
const presets = new Set(sandbox.ActionIcons.presets());
for (const k of ["robin_petal", "robin_clutch", "robin_palm", "robin_stomp", "robin_lotus"]) {
  assert.ok(presets.has(k), `Missing icon: ${k}`);
}
pass("2. Distinct portraits (sunglasses Base only) & all 5 SVG icons verified");

// Start Training vs Zoro
GameEngine.startMatch({ mode: "training", p1Id: "nico_robin", p2Id: "zoro", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
const reset = (x1 = 420, x2 = 560, stage = 0) => {
  p1.stage = stage; p1.state = "idle"; p1.stateTime = 0; p1.x = x1; p2.x = x2;
  p1.vx = 0; p2.vx = 0; p2.vy = 0; p1.facing = 1; p1.energy = 100;
  p1.specialCooldowns = [0, 0, 0]; p1.ultCooldown = 0; p1.comboStep = 0; p1.comboBuffer = null;
  p2.state = "idle"; p2.hp = p2.maxHp; w.decals = []; w.shot = null;
};

// 3. Render stress: 2 stages x 15 states x 2 facings
for (const stage of [0, 1]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(robin, stage, 0, true),
        activeSpecialDef: CharacterRegistry.getSpecial(robin, 0, stage),
        activeUltDef: CharacterRegistry.getUlt(robin, stage),
      };
      const pose = Renderer.getPose(f, 0.7);
      checkPoseFinite(pose, `s${stage}/${st}/${facing}`);
      FighterRigs.draw(ctx2d, f, pose, 0.7, 1);
    }
  }
}
pass("3. 2 stages × 15 states × 2 facings posed and drawn cleanly with zero NaN");

// 4. Strict 2-form evolution cycle (Base -> Onigashima Raid -> Base)
reset();
press(env, "p1", "overdrive"); advance(env, 0.55);
assert.equal(p1.stage, 1);
press(env, "p1", "overdrive"); advance(env, 0.55);
assert.equal(p1.stage, 0);
pass("4. Strict 2-form cycle verified (Base → Onigashima Raid → Base)");

// 5. Stage 1 Giant Stomp leaves pink #f472b6 groundCrack decal & Defense Bloom hits front/rear
reset(440, 560, 1);
press(env, "p1", "heavy"); advance(env, 0.45);
assert.ok(w.decals.some(d => d.crack && d.color === "#f472b6"), "Giant Stomp must leave pink #f472b6 groundCrack");
assert.ok(p2.hp < p2.maxHp);

reset(500, 340, 0); // behind Robin!
press(env, "p1", "special3"); advance(env, 0.6);
assert.ok(p2.hp < p2.maxHp, "Defense Bloom must hit opponent behind Robin");
pass("5. Stage 1 Giant Stomp pink groundCrack & Defense Bloom radial hit verified");

// 6. Both cinematics (192t Gigantesco Mano & 216t Half-Body Lotus), exact single hit & miss bypass
const verifyUlt = (stage, style, ticks) => {
  reset(420, 620, stage);
  const startHp = p2.hp;
  press(env, "p1", "ult"); advance(env, 0.55);
  assert.ok(w.shot && w.shot.track.style === style && w.shot.track.ticks === ticks);
  Renderer.renderWorld(ctx2d, 1280, 720, w);
  advance(env, ticks / 60 + 0.45);
  assert.equal(w.shot, null);
  const ultDef = CharacterRegistry.getUlt(robin, stage);
  const expected = Math.round(ultDef.dmg * robin.stats.attackMul * robin.evolutions[stage].statMul.atk);
  assert.equal(startHp - p2.hp, expected, `Stage ${stage} exact single hit (${expected}, got ${startHp - p2.hp})`);
  // Miss bypass
  reset(180, 1140, stage);
  press(env, "p1", "ult"); advance(env, 0.7);
  assert.equal(w.shot, null, `Stage ${stage} missed Ult must bypass cinematic`);
};
verifyUlt(0, "robin_gigantesco", 192);
verifyUlt(1, "robin_lotus", 216);
pass("6. Both cinematics verified (Gigantesco Mano 192t, Half-Body Lotus 216t) + miss bypass");

// 7. Cross-character synergy: Sanji automatically refuses to hit Nico Robin (isFemale: true)!
GameEngine.startMatch({ mode: "training", p1Id: "sanji", p2Id: "nico_robin", arenaId: "spire" });
advance(env, 1.4);
const sw = GameEngine.getWorld();
const [sp1, nr2] = sw.fighters;
sp1.x = 460; nr2.x = 540; sp1.energy = 100; nr2.hp = nr2.maxHp;
press(env, "p1", "attack"); advance(env, 0.25);
assert.equal(nr2.hp, nr2.maxHp, "Sanji must automatically refuse to hit Nico Robin (isFemale: true)");
assert.ok(sp1.chivalryTimer > 0);
pass("7. Cross-character synergy verified: Sanji automatically refuses to hit Nico Robin (isFemale: true)");

// 8. Boa Hancock CAN hit Nico Robin normally (and stone her!)
GameEngine.startMatch({ mode: "training", p1Id: "boa_hancock", p2Id: "nico_robin", arenaId: "spire" });
advance(env, 1.4);
const bw = GameEngine.getWorld();
const [bp1, nr] = bw.fighters;
bp1.stage = 1; bp1.x = 420; nr.x = 620; bp1.energy = 100; nr.hp = nr.maxHp; bp1.specialCooldowns = [0, 0, 0];
press(env, "p1", "special3"); advance(env, 0.6);
assert.equal(nr.state, "stone", "Boa Hancock's Stone Beam must petrify Nico Robin normally");
pass("8. Boa Hancock's Mero Mero Mellow petrifies Nico Robin normally (non-Luffy)");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} NICO ROBIN CHECKS PASSED.`);
