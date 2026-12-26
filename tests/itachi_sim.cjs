// Headless Node simulation test suite for Itachi Uchiha (Crow Sovereign, 2 forms only).
// Verifies: 35th fighter, strictly 2 forms, portraits, icons, pose/draw stress,
// camera zoom-out in Susanoo, projectiles (fireball, amaterasu, yasaka x3, yata wave),
// Genjutsu: Crow Storm radial hit, orange groundCrack, both cinematics (196t / 216t),
// 15s Tsukuyomi sky timer + render + smooth fade, revert projectile cleanup, and 0 afterimages.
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
const { GAME_DATA, GameEngine, Combat, CharacterRegistry, FighterRigs, Renderer, ItachiRig } = sandbox;
const itachi = GAME_DATA.FIGHTERS.find(f => f.id === "itachi");
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Registered as 35th fighter, strictly 2 forms, isFemale: false
assert.ok(itachi, "Itachi Uchiha missing");
assert.ok(GAME_DATA.FIGHTERS.length >= 35, `Expected >= 35 fighters, got ${GAME_DATA.FIGHTERS.length}`);
assert.equal(itachi.rig, "crimson_crow");
assert.equal(itachi.isFemale, false);
assert.equal(itachi.evolutions.length, 2, "Itachi Uchiha must have EXACTLY 2 forms");
assert.equal(itachi.evolutions[0].name, "Base");
assert.equal(itachi.evolutions[1].name, "Susanoo");
assert.equal(Combat.normal(itachi, 0, 0, true).name, "Fire Style: Fireball Jutsu");
assert.equal(Combat.normal(itachi, 1, 0, true).name, "Yata Shield Bash");
assert.equal(CharacterRegistry.getUlt(itachi, 0).name, "Tsukuyomi");
assert.equal(CharacterRegistry.getUlt(itachi, 1).name, "Totsuka Blade: Spirit Sealing Slash");
assert.equal(typeof ItachiRig.drawRotatingSharingan, "function");
assert.equal(typeof ItachiRig.drawCrow, "function");
pass("1. 35th fighter registered, strictly 2 forms, isFemale: false & full moveset verified");

// 2. Both portraits & all 5 SVG icons
const pt0 = FighterRigs.portrait(itachi, 0);
const pt1 = FighterRigs.portrait(itachi, 1);
assert.ok(pt0.includes("itBg0") && pt0.includes("#b91c1c"), "Base portrait missing itBg0/cloud");
assert.ok(pt1.includes("itBg1") && pt1.includes("#ea580c"), "Susanoo portrait missing itBg1/orange");
const presets = new Set(sandbox.ActionIcons.presets());
for (const k of ["itachi_crow", "itachi_fireball", "itachi_sharingan", "totsuka_blade", "yata_shield"]) {
  assert.ok(presets.has(k), `Missing icon: ${k}`);
}
pass("2. Distinct portraits (itBg0/itBg1) & all 5 SVG icons verified");

// Start Training vs Zoro
GameEngine.startMatch({ mode: "training", p1Id: "itachi", p2Id: "zoro", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
const reset = (x1 = 420, x2 = 560, stage = 0) => {
  p1.stage = stage; p1.state = "idle"; p1.stateTime = 0; p1.x = x1; p2.x = x2;
  p1.vx = 0; p2.vx = 0; p2.vy = 0; p1.facing = 1; p1.energy = 100;
  p1.specialCooldowns = [0, 0, 0]; p1.ultCooldown = 0; p1.comboStep = 0; p1.comboBuffer = null;
  p2.state = "idle"; p2.hp = p2.maxHp; w.decals = []; w.projectiles = []; w.shot = null;
  w.tsukuyomiTimer = 0; w.tsukuyomiAlpha = 0;
};

// 3. Render stress: 2 stages x 15 states x 2 facings
for (const stage of [0, 1]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(itachi, stage, 0, true),
        activeSpecialDef: CharacterRegistry.getSpecial(itachi, 0, stage),
        activeUltDef: CharacterRegistry.getUlt(itachi, stage),
      };
      const pose = Renderer.getPose(f, 0.7);
      checkPoseFinite(pose, `s${stage}/${st}/${facing}`);
      FighterRigs.draw(ctx2d, f, pose, 0.7, 1);
    }
  }
}
pass("3. 2 stages × 15 states × 2 facings posed and drawn cleanly with zero NaN");

// 4. Strict 2-form evolution cycle + Susanoo camera zoom-out & restore
reset(440, 560, 0);
advance(env, 0.6);
const baseZoom = w.cam.zoom;
press(env, "p1", "overdrive"); advance(env, 0.65);
assert.equal(p1.stage, 1, "Must evolve to Susanoo");
advance(env, 0.8);
assert.ok(w.cam.zoom <= 0.86, `Susanoo must zoom camera out (<= 0.86), got ${w.cam.zoom.toFixed(3)}`);
press(env, "p1", "overdrive"); advance(env, 0.65);
assert.equal(p1.stage, 0, "Must revert cleanly to Base");
advance(env, 1.0);
assert.ok(w.cam.zoom > baseZoom - 0.12 && w.cam.zoom > 0.88, `Camera zoom should restore after revert, got ${w.cam.zoom.toFixed(3)}`);
pass("4. Strict 2-form cycle (Base → Susanoo → Base) & camera zoom-out/restore verified");

// 5. Projectiles: Fireball Jutsu, Amaterasu, Yasaka Magatama (3 beads), Yata Mirror Wave
reset(320, 900, 0);
press(env, "p1", "heavy"); advance(env, 0.25);
assert.ok(w.projectiles.some(pr => pr.style === "itachi_fireball"), "Heavy must spawn itachi_fireball");
Renderer.renderWorld(ctx2d, 1280, 720, w);

reset(320, 900, 0);
press(env, "p1", "special2"); advance(env, 0.3);
assert.ok(w.projectiles.some(pr => pr.style === "amaterasu_flame"), "Base Sig 2 must spawn amaterasu_flame");
Renderer.renderWorld(ctx2d, 1280, 720, w);

reset(320, 900, 1);
press(env, "p1", "special2"); advance(env, 0.3);
assert.equal(w.projectiles.filter(pr => pr.style === "yasaka_bead").length, 3, "Susanoo Sig 2 must spawn 3 yasaka_bead projectiles");
Renderer.renderWorld(ctx2d, 1280, 720, w);

reset(320, 900, 1);
press(env, "p1", "special3"); advance(env, 0.35);
assert.ok(w.projectiles.some(pr => pr.style === "yata_wave"), "Susanoo Sig 3 must spawn yata_wave");
Renderer.renderWorld(ctx2d, 1280, 720, w);
pass("5. All 4 projectile types verified (fireball, amaterasu, yasaka x3, yata wave) + rendered cleanly");

// 6. Base Genjutsu: Crow Storm radial rear hit + Susanoo orange #ea580c groundCrack
reset(500, 340, 0); // opponent behind Itachi
press(env, "p1", "special3"); advance(env, 0.45);
assert.ok(p2.hp < p2.maxHp, "Genjutsu: Crow Storm must hit opponent behind Itachi");

reset(440, 560, 1);
press(env, "p1", "attack"); advance(env, 0.16);
press(env, "p1", "attack"); advance(env, 0.18);
press(env, "p1", "attack"); advance(env, 0.32);
assert.ok(w.decals.some(d => d.crack && d.color === "#ea580c"), "Susanoo combo finisher must leave orange #ea580c groundCrack");
pass("6. Crow Storm radial rear hit & Susanoo orange #ea580c groundCrack verified");

// 7. Both cinematics (196t Tsukuyomi & 216t Totsuka Blade), exact single hit, miss bypass & 15s Tsukuyomi sky
const verifyUlt = (stage, style, ticks, expectTsukuyomi) => {
  reset(420, 620, stage);
  const startHp = p2.hp;
  press(env, "p1", "ult"); advance(env, 0.55);
  assert.ok(w.shot && w.shot.track.style === style && w.shot.track.ticks === ticks, `Expected ${style} (${ticks}t)`);
  Renderer.renderWorld(ctx2d, 1280, 720, w);
  advance(env, ticks / 60 + 0.45);
  assert.equal(w.shot, null, `${style} cinematic must finish cleanly`);
  const ultDef = CharacterRegistry.getUlt(itachi, stage);
  const expected = Math.round(ultDef.dmg * itachi.stats.attackMul * itachi.evolutions[stage].statMul.atk);
  assert.equal(startHp - p2.hp, expected, `Stage ${stage} exact single hit (${expected}, got ${startHp - p2.hp})`);

  if (expectTsukuyomi) {
    assert.ok(w.tsukuyomiTimer > 13.5 && w.tsukuyomiTimer <= 15.0, `Tsukuyomi timer must start at 15s, got ${w.tsukuyomiTimer}`);
    assert.ok(w.tsukuyomiAlpha > 0.5, `Tsukuyomi alpha should fade in cleanly, got ${w.tsukuyomiAlpha}`);
    Renderer.renderWorld(ctx2d, 1280, 720, w);
    advance(env, 16.0);
    assert.equal(w.tsukuyomiTimer, 0, "Tsukuyomi timer must expire back to 0");
    assert.ok(w.tsukuyomiAlpha < 0.05, `Tsukuyomi sky alpha must fade cleanly back near 0, got ${w.tsukuyomiAlpha}`);
  } else {
    assert.equal(w.tsukuyomiTimer, 0, "Susanoo Totsuka Blade must NOT trigger Tsukuyomi timer");
  }

  // Miss bypass
  reset(180, 1140, stage);
  press(env, "p1", "ult"); advance(env, 0.7);
  assert.equal(w.shot, null, `Stage ${stage} missed Ult must bypass cinematic`);
};
verifyUlt(0, "itachi_tsukuyomi", 196, true);
verifyUlt(1, "itachi_totsuka", 216, false);
pass("7. Both cinematics verified (Tsukuyomi 196t + 15s sky/moon/crows fade, Totsuka 216t) + miss bypass");

// 8. Revert clears Itachi projectiles & zero body afterimages globally
reset(320, 900, 1);
press(env, "p1", "special2"); advance(env, 0.25); // spawn 3 yasaka_bead
assert.ok(w.projectiles.length >= 1);
p1.stage = 1; p1.state = "idle"; p1.energy = 100;
press(env, "p1", "overdrive"); advance(env, 0.65);
assert.equal(p1.stage, 0);
assert.equal(w.projectiles.filter(pr => ["itachi_fireball", "amaterasu_flame", "yasaka_bead", "yata_wave"].includes(pr.style)).length, 0, "Revert must clear active Itachi projectiles");
assert.equal(w.afterimages.length, 0, "Global zero body afterimages policy violated");
pass("8. Revert clears active Itachi projectiles & preserves 0 body afterimages");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} ITACHI UCHIHA CHECKS PASSED.`);
