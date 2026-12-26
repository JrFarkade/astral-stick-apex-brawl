// Headless Node simulation test suite for Sasuke Uchiha — Complete Body Susanoo (Perfect Susanoo / Apex, Evolution 2)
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

// 1. Verify Base & Curse Mark Level 2 preserved untouched + Complete Body Susanoo spelling
assert.ok(sasuke);
assert.equal(sasuke.evolutions[0].name, "Base");
assert.equal(sasuke.evolutions[1].name, "Curse Mark Level 2");
assert.equal(sasuke.evolutions[2].name, "Complete Body Susanoo");
assert.equal(Combat.normal(sasuke, 0, 0, false).name, "Quick Cut");
assert.equal(Combat.normal(sasuke, 1, 0, false).name, "Right-Hand Claw Slash");
assert.equal(Combat.normal(sasuke, 1, 2, false).name, "Giant Hand-Wing Slam");
assert.equal(Combat.normal(sasuke, 1, 0, true, "speedHeavy").name, "Piercing Chidori Dash");
assert.equal(Combat.normal(sasuke, 1, 0, true, "comboHeavy").name, "Rising Wing-Launch Chidori");
pass("1. Base & Curse Mark Level 2 preserved untouched; Complete Body Susanoo registered");

// Start match in training mode (Sasuke vs Kurama-capable Naruto!)
GameEngine.startMatch({ mode: "training", p1Id: "sasuke", p2Id: "naruto", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 420; p2.x = 760; p1.energy = 100; p2.energy = 100;

// 2. Evolve Base -> CM2 -> Complete Body Susanoo, check camera zoom-out, portrait, and 15 states x 2 facings
press(env, "p1", "overdrive"); advance(env, 0.6);
assert.equal(p1.stage, 1);
press(env, "p1", "overdrive"); advance(env, 0.7);
assert.equal(p1.stage, 2);
assert.equal(p1.state, "idle");
assert.ok(w.cam.zoom <= 0.90, `Camera must smoothly zoom out for giant Susanoo (got ${w.cam.zoom.toFixed(3)})`);
advance(env, 0.8);
assert.ok(w.cam.zoom <= 0.86, `Camera zoom must settle <= 0.86 (got ${w.cam.zoom.toFixed(3)})`);
const svg = FighterRigs.portrait(sasuke, 2);
assert.ok(svg.includes("svg") && svg.includes("susBg"), "Susanoo portrait SVG missing");
assert.equal(sandbox.SusanooArt.isLegacy(), false);
sandbox.SusanooArt.setLegacy(true);
assert.equal(sandbox.SusanooArt.isLegacy(), true);
assert.ok(FighterRigs.portrait(sasuke, 2).includes("susBg"));
FighterRigs.draw(ctx2d, p1, Renderer.getPose(p1, 0.5), 0.5, 1);
sandbox.SusanooArt.setLegacy(false);
assert.equal(sandbox.SusanooArt.isLegacy(), false);
for (const facing of [1, -1]) {
  for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
    const f = {
      ...p1, facing, state: st, stateTime: 0.16,
      activeMove: Combat.normal(sasuke, 2, 0, false),
      activeSpecialDef: CharacterRegistry.getSpecial(sasuke, 2, 2),
      activeUltDef: CharacterRegistry.getUlt(sasuke, 2),
    };
    const pose = Renderer.getPose(f, 0.5);
    assert.ok(pose.susanoo && Number.isFinite(pose.headX) && Number.isFinite(pose.rHandX), `Bad Susanoo pose in ${st}`);
    FighterRigs.draw(ctx2d, f, pose, 0.5, 1);
  }
}
pass("2. Complete Body Susanoo evolves, zooms camera out <= 0.86, portrait & 15 states x 2 facings render");

// 3. Wing-Wall Guard block pose
p1.state = "block";
const blkPose = Renderer.getPose(p1, 0.5);
assert.equal(blkPose.wingShield, true, "Block must sweep feathered wings forward as Wing-Wall Guard");
p1.state = "idle";
pass("3. Wing-Wall Guard folds feathered wings forward during block");

// 4. Rows 1-3: Right Katana Sweep -> Left Katana Rising Slash -> Twin-Blade X-Cross Slam (+ ground crack!)
p1.x = 460; p2.x = 610; p1.state = "idle"; p2.state = "idle"; w.decals = [];
const combo3 = [];
press(env, "p1", "attack"); combo3.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.25); combo3.push(p1.activeMove.name); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.30); combo3.push(p1.activeMove.name);
assert.deepEqual(combo3, ["Susanoo Right Katana Sweep", "Susanoo Left Katana Rising Slash", "Twin-Blade X-Cross Slam"]);
assert.ok(w.decals.some(d => d.crack), "Twin-Blade X-Cross Slam must leave a ground crack decal");
advance(env, 0.7);
pass("4. Rows 1–3: Right Sweep → Left Rising Slash → Twin-Blade X-Cross Slam + ground crack");

// 5. Row 4: Attack 1 -> Attack 2 = Purple Crescent Wave
p1.x = 300; p2.x = 920; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "heavy"); advance(env, 0.34);
assert.equal(p1.activeMove.name, "Purple Crescent Wave");
assert.ok(w.projectiles.some(pr => pr.style === "susanoo_wave"), "Must spawn susanoo_wave projectile");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.8);
pass("5. Row 4: Attack 1 → Attack 2 fires Purple Crescent Wave");

// 6. Row 5: Attack 1 x 2 -> Attack 2 = Amaterasu-Coated Blade Wave
p1.x = 300; p2.x = 920; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "attack"); advance(env, 0.08);
press(env, "p1", "attack"); advance(env, 0.26);
press(env, "p1", "heavy"); advance(env, 0.42);
assert.equal(p1.activeMove.name, "Amaterasu-Coated Blade Wave");
assert.ok(w.projectiles.some(pr => pr.style === "amaterasu_wave"), "Must spawn amaterasu_wave projectile");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.8);
pass("6. Row 5: Attack 1 × 2 → Attack 2 fires Amaterasu-Coated Blade Wave");

// 7. Row 6: Speed -> Attack 1 = Gliding Dual-Sword Thrust
p1.x = 240; p2.x = 1040; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "attack");
assert.equal(p1.activeMove.name, "Gliding Dual-Sword Thrust");
advance(env, 0.65);
pass("7. Row 6: Speed → Attack 1 triggers Gliding Dual-Sword Thrust");

// 8. Row 7: Speed -> Attack 2 = Twin-Katana Meteor Cleave (+ ground crack!)
p1.x = 240; p2.x = 1040; p1.speedCooldown = 0; p1.state = "idle"; p2.state = "idle"; w.decals = [];
press(env, "p1", "speed"); advance(env, 0.26);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Twin-Katana Meteor Cleave");
assert.ok(w.decals.some(d => d.crack), "Meteor Cleave must leave a ground crack decal");
advance(env, 0.7);
pass("8. Row 7: Speed → Attack 2 triggers Twin-Katana Meteor Cleave + ground crack");

// 9. Row 8: Dodge -> Attack 2 = Wing-Shield Parry Counter
p1.x = 320; p2.x = 920; p1.dashCooldown = 0; p1.state = "idle"; p2.state = "idle";
w.projectiles.length = 0;
press(env, "p1", "dash"); advance(env, 0.30);
press(env, "p1", "heavy");
assert.equal(p1.activeMove.name, "Wing-Shield Parry Counter");
assert.ok(w.projectiles.some(pr => pr.style === "susanoo_wave"), "Parry counter must fire shockwave");
advance(env, 0.7);
pass("9. Row 8: Dodge → Attack 2 triggers Wing-Shield Parry Counter");

// 10. Row 9: Signature = Blaze Release: Susanoo Kagutsuchi Bow
p1.x = 300; p2.x = 960; p1.energy = 100; p1.specialCooldowns = [0, 0, 0]; p1.state = "idle"; p2.state = "idle"; p2.hp = p2.maxHp;
w.projectiles.length = 0;
press(env, "p1", "special3");
assert.equal(p1.activeSpecialDef.name, "Blaze Release: Susanoo Kagutsuchi Bow");
advance(env, 0.35);
assert.ok(w.projectiles.some(pr => pr.style === "amaterasu_arrow"), "Must fire amaterasu_arrow projectile");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 0.9);
assert.ok(p2.hp < p2.maxHp, "Kagutsuchi Bow arrow must damage opponent");
pass("10. Row 9: Susanoo Kagutsuchi Bow fires black-flame Amaterasu arrow & damages target");

// 11. Row 10: Final = Indra's Arrow (216 ticks, miss bypass, exact single hit)
p1.x = 240; p2.x = 1220; p1.energy = 100; p1.ultCooldown = 0; p1.state = "idle"; p2.state = "idle";
GameEngine.setSpecialEffect(true);
press(env, "p1", "ult");
assert.equal(p1.activeUltDef.name, "Indra's Arrow");
advance(env, 2.5);
assert.ok(!w.shot, "Missed Indra's Arrow must NOT force cinematic");
p1.x = 420; p2.x = 760; p1.energy = 100; p1.ultCooldown = 0; p2.hp = p2.maxHp; p1.state = "idle"; p2.state = "idle";
press(env, "p1", "ult");
advance(env, 0.7);
assert.ok(w.shot && w.shot.track.style === "indra_arrow", "Hit must trigger indra_arrow cinematic");
assert.equal(w.shot.track.ticks, 216, "Indra's Arrow cinematic must be 216 ticks (3.6s)");
Renderer.renderWorld(ctx2d, 1280, 720, w);
advance(env, 3.8);
assert.ok(!w.shot, "Indra's Arrow cinematic must exit cleanly");
const expectedDmg = Math.round(344 * sasuke.stats.attackMul * sasuke.evolutions[2].statMul.atk);
assert.equal(p2.maxHp - p2.hp, expectedDmg, `Indra's Arrow must deal exact single hit (${expectedDmg})`);
pass("11. Row 10: Indra's Arrow single hit, miss bypass & clean return");

// 12. Revert cycle clears Susanoo arrows/waves and smoothly restores camera zoom
p1.state = "idle"; p1.energy = 100;
w.projectiles.push({ owner: 0, kind: "wave", style: "amaterasu_arrow", x: 500, y: 480, vx: 0, vy: 0, radius: 30, dmg: 10, kbX: 0, kbY: 0, guardDmg: 0, colors: { primary: "#000", secondary: "#fff" }, life: 1, hitIds: [] });
press(env, "p1", "overdrive");
assert.equal(p1.stage, 0, "Must cycle cleanly back to Base from Complete Body Susanoo");
assert.equal(w.projectiles.filter(pr => pr.owner === 0 && pr.style === "amaterasu_arrow").length, 0, "Revert must clear Susanoo arrows");
advance(env, 1.2);
assert.ok(w.cam.zoom >= 0.94, `Camera zoom must smoothly restore on revert (got ${w.cam.zoom.toFixed(3)})`);
pass("12. Revert cycle clears Susanoo projectiles and smoothly restores camera zoom");

// 13. Zero body afterimages in Sasuke CM2 (stage 1) & Complete Body Susanoo (stage 2) during run, dash & speed
for (const stg of [1, 2]) {
  p1.stage = stg; p1.overdrive = true; p1.energy = 100; p1.dashCooldown = 0; p1.speedCooldown = 0; p1.x = 300; p2.x = 980; p1.state = "idle";
  w.afterimages = [];
  sandbox.GameEngine.setAction("right", true, "p1", "test"); advance(env, 0.25); sandbox.GameEngine.setAction("right", false, "p1", "test");
  press(env, "p1", "dash"); advance(env, 0.25);
  press(env, "p1", "speed"); advance(env, 0.25);
  assert.equal(w.afterimages.filter(i => i.slot === 0).length, 0, `Sasuke stage ${stg} must spawn zero body afterimages`);
}
pass("13. Zero body afterimages in Curse Mark Level 2 & Complete Body Susanoo (run, dash & speed)");

console.log(out.join("\n"));
console.log(`\nALL ${out.length} SASUKE SUSANOO CHECKS PASSED.`);
