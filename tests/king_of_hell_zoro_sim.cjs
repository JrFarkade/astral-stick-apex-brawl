// Headless Node simulation test suite for King of Hell Zoro (independent 32nd fighter).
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
    if (typeof v === "number") {
      assert.ok(Number.isFinite(v), `${label}: pose.${k} is not finite (${v})`);
    }
  }
}

const env = createEnv();
const { sandbox, ctx2d } = env;
const { GAME_DATA, GameEngine, Combat, FighterRigs, Renderer, Techniques, CharacterRegistry } = sandbox;
const out = [];
const pass = (m) => out.push(`PASS: ${m}`);

// 1. Both Roronoa Zoro & King of Hell Zoro exist separately; total roster = 32
const origZoro = GAME_DATA.FIGHTERS.find(f => f.id === "zoro");
const koh = GAME_DATA.FIGHTERS.find(f => f.id === "king_of_hell_zoro");
assert.ok(origZoro, "Original Roronoa Zoro missing");
assert.ok(koh, "King of Hell Zoro missing");
assert.equal(origZoro.rig, "three_blade");
assert.equal(koh.rig, "king_of_hell");
assert.notEqual(origZoro.name, koh.name);
assert.ok(GAME_DATA.FIGHTERS.length >= 32, `Expected >= 32 total fighters, got ${GAME_DATA.FIGHTERS.length}`);
assert.equal(origZoro.evolutions[0].name, "Base");
assert.equal(koh.evolutions[0].name, "Base");
assert.equal(koh.evolutions[1].name, "Timeskip / Haki Awakened");
assert.equal(koh.evolutions[2].name, "King of Hell");
pass("1. Independent fighter registered (32 total); original Roronoa Zoro untouched");

// 2. Stage-specific moveset names & all 5 contextual combos
assert.equal(Combat.normal(koh, 0, 0, false).name, "Ittoryu: Quick Slash");
assert.equal(Combat.normal(koh, 0, 1, false).name, "Ittoryu: Return Cut");
assert.equal(Combat.normal(koh, 0, 2, false).name, "Ittoryu: Lion's Song Dash");
assert.equal(Combat.normal(koh, 0, 0, true).name, "Ittoryu: 36 Pound Phoenix");
assert.equal(CharacterRegistry.getSpecial(koh, 0, 0).name, "Shishi Sonson (Lion's Song)");
assert.equal(CharacterRegistry.getSpecial(koh, 1, 0).name, "Ittoryu: Flying Dragon Blaze");
assert.equal(CharacterRegistry.getSpecial(koh, 2, 0).name, "Ittoryu: Spinning Parry Cut");
assert.equal(CharacterRegistry.getUlt(koh, 0).name, "Nitoryu: Dai Shinkan / Sai Kuru");

assert.equal(Combat.normal(koh, 1, 0, false).name, "Nitoryu: Twin Cut");
assert.equal(Combat.normal(koh, 1, 1, false).name, "Nitoryu: Rising X");
assert.equal(Combat.normal(koh, 1, 2, false).name, "720° Cross Cleave");
assert.equal(Combat.normal(koh, 1, 0, true).name, "Nitoryu: Tower Climb");
assert.equal(CharacterRegistry.getSpecial(koh, 0, 1).name, "Nitoryu: Taka Nami (Hawk Wave)");
assert.equal(CharacterRegistry.getSpecial(koh, 1, 1).name, "Nitoryu: 72 Pound Phoenix");
assert.equal(CharacterRegistry.getSpecial(koh, 2, 1).name, "Nitoryu: Nigiri / Toro");
assert.equal(CharacterRegistry.getUlt(koh, 1).name, "Santoryu: Sanzen Sekai");

assert.equal(Combat.normal(koh, 2, 0, false).name, "Santoryu: Oni Cut");
assert.equal(Combat.normal(koh, 2, 1, false).name, "Santoryu: Enma Cleave");
assert.equal(Combat.normal(koh, 2, 2, false).name, "Purgatory Slam");
assert.equal(Combat.normal(koh, 2, 0, true).name, "Enma: Black Rope Dragon Twister");
assert.equal(CharacterRegistry.getSpecial(koh, 0, 2).name, "Three-Sword: Bird Dance");
assert.equal(CharacterRegistry.getSpecial(koh, 1, 2).name, "1080 Pound Phoenix");
assert.equal(CharacterRegistry.getSpecial(koh, 2, 2).name, "Hellfire Cross");
assert.equal(CharacterRegistry.getUlt(koh, 2).name, "King of Hell: Three-Sword Serpent Dragon / Damnation");

for (const ctxKey of ["speedLight", "speedHeavy", "singleHitHeavy", "comboHeavy", "dodgeHeavy"]) {
  const m = Combat.normal(koh, 2, 0, ctxKey !== "speedLight", ctxKey);
  assert.ok(m && m.name, `Missing contextual combo: ${ctxKey}`);
}
pass("2. All 3-stage moveset names & 5 contextual combos verified");

// 3. Icons & portraits
const presetSet = new Set(sandbox.ActionIcons.presets());
for (const iconKey of ["koh_blade", "koh_wave_blue", "koh_wave_green", "koh_wave_purple", "koh_dragon", "koh_hellfire", "koh_damn"]) {
  assert.ok(presetSet.has(iconKey), `Missing icon preset: ${iconKey}`);
  const icon = sandbox.ActionIcons.render(iconKey, koh.colors);
  assert.ok(icon && icon.includes("<svg"), `Failed to render SVG icon: ${iconKey}`);
}
const pBase = FighterRigs.portrait(koh, 0);
const pMid = FighterRigs.portrait(koh, 1);
const pApex = FighterRigs.portrait(koh, 2);
assert.ok(pBase.includes("kohBaseBg"), "Base portrait SVG missing");
assert.ok(pMid.includes("svg") && pMid !== pBase && pMid !== pApex, "Stage 1 must reuse SwordRig portrait");
assert.ok(pApex.includes("kohApexBg"), "King of Hell portrait SVG missing");
pass("3. All 7 SVG icons and 3 distinct stage portraits verified");

// Start match in training mode
GameEngine.startMatch({ mode: "training", p1Id: "king_of_hell_zoro", p2Id: "luffy", arenaId: "sanctum" });
advance(env, 1.4);
const w = GameEngine.getWorld();
const [p1, p2] = w.fighters;
p1.x = 340; p2.x = 860; p1.facing = 1; p1.energy = 100; p2.energy = 100;

// 4. Strict bandana & blade-count rules across all 3 stages
const samplePose = (stage, state, extra = {}) => {
  const f = { ...p1, def: koh, stage, state, stateTime: 0.16, facing: 1, ...extra };
  const p = {};
  FighterRigs.pose(f, p, 1.2);
  checkPoseFinite(p, `stage${stage}/${state}`);
  return p;
};
// Stage 0: bicep bandana normally + 1 blade; head bandana + 2 blades ONLY in Ult!
for (const st of ["idle", "run", "attack", "special"]) {
  const p = samplePose(0, st, {
    activeMove: Combat.normal(koh, 0, 0, false),
    activeSpecialDef: CharacterRegistry.getSpecial(koh, 0, 0),
  });
  assert.equal(p.bandanaOnHead, false, `Stage 0 ${st} must keep bandana on left bicep`);
  assert.equal(p.kohBlades, 1, `Stage 0 ${st} must use 1 blade`);
}
{
  const p = samplePose(0, "ult", { activeUltDef: CharacterRegistry.getUlt(koh, 0) });
  assert.equal(p.bandanaOnHead, true, "Stage 0 Ult must tie bandana on head");
  assert.equal(p.kohBlades, 2, "Stage 0 Ult must draw 2 blades");
}
// Stage 1: SwordRig non-mutating reuse -> 2 blades normally, 3 blades ONLY in Ult!
for (const st of ["idle", "run", "attack", "special"]) {
  const p = samplePose(1, st, {
    activeMove: Combat.normal(koh, 1, 0, false),
    activeSpecialDef: CharacterRegistry.getSpecial(koh, 2, 1),
  });
  assert.equal(p.kohBlades, 2, `Stage 1 ${st} must use 2 blades`);
  const drawn = p.swords.filter(s => s.socket !== "waist").length;
  assert.equal(drawn, 2, `Stage 1 ${st} SwordRig must draw exactly 2 blades (got ${drawn})`);
}
{
  const p = samplePose(1, "ult", { activeUltDef: CharacterRegistry.getUlt(koh, 1) });
  assert.equal(p.kohBlades, 3, "Stage 1 Ult must use 3 blades");
  const drawn = p.swords.filter(s => s.socket !== "waist").length;
  assert.equal(drawn, 3, `Stage 1 Ult SwordRig must draw exactly 3 blades (got ${drawn})`);
}
// Stage 2: permanent head bandana + 3 blades always!
for (const st of ["idle", "run", "attack", "special", "ult"]) {
  const p = samplePose(2, st, {
    activeMove: Combat.normal(koh, 2, 0, false),
    activeSpecialDef: CharacterRegistry.getSpecial(koh, 2, 2),
    activeUltDef: CharacterRegistry.getUlt(koh, 2),
  });
  assert.equal(p.bandanaOnHead, true, `Stage 2 ${st} must keep bandana permanently on head`);
  assert.equal(p.kohBlades, 3, `Stage 2 ${st} must keep 3 blades always`);
}
pass("4. Strict bandana toggle & blade-count progression verified across all 3 stages");

// 5. Render stress check: 3 stages x 15 states x 2 facings
for (const stage of [0, 1, 2]) {
  for (const facing of [1, -1]) {
    for (const st of ["idle", "run", "jump", "fall", "charge", "dash", "block", "speed", "transform", "attack", "special", "ult", "hitstun", "victory", "ko"]) {
      const f = {
        ...p1, stage, facing, state: st, stateTime: 0.16,
        activeMove: Combat.normal(koh, stage, 0, false),
        activeSpecialDef: CharacterRegistry.getSpecial(koh, 2, stage),
        activeUltDef: CharacterRegistry.getUlt(koh, stage),
      };
      const p = {};
      FighterRigs.pose(f, p, 0.8);
      checkPoseFinite(p, `render/s${stage}/${st}/${facing}`);
      FighterRigs.draw(ctx2d, f, p, 0.8, 1);
    }
  }
}
pass("5. 3 stages × 15 states × 2 facings posed and drawn cleanly with zero NaN");

// 6. Mandatory Space / special3 forward movement fix across ALL 3 stages!
const testSp3Forward = (stage) => {
  p1.stage = stage; p1.state = "idle"; p1.stateTime = 0; p1.specialCooldowns = [0, 0, 0]; p1.ultCooldown = 0;
  p1.x = 300; p1.vx = 0; p1.facing = 1; p1.energy = 100; p2.x = 900;
  const startX = p1.x;
  press(env, "p1", "special3");
  advance(env, 0.72);
  const dx = p1.x - startX;
  assert.ok(dx > 45, `Stage ${stage} special3 (${CharacterRegistry.getSpecial(koh, 2, stage).name}) must translate forward (got dx=${dx.toFixed(1)})`);
  return dx;
};
const dx0 = testSp3Forward(0);
const dx1 = testSp3Forward(1);
const dx2 = testSp3Forward(2);
pass(`6. Space/special3 forward dash fix verified (dx: s0=${dx0.toFixed(1)}, s1=${dx1.toFixed(1)}, s2=${dx2.toFixed(1)})`);

// 7. Wave projectiles (blue, green, purple) spawn and render cleanly
for (const [stage, style] of [[0, "koh_wave_blue"], [1, "koh_wave_green"], [2, "koh_wave_purple"]]) {
  w.projectiles = [];
  p1.stage = stage; p1.state = "idle"; p1.specialCooldowns = [0, 0, 0]; p1.x = 320; p1.facing = 1; p1.energy = 100;
  press(env, "p1", "special2");
  advance(env, 0.45);
  const proj = w.projectiles.find(p => p.style === style);
  assert.ok(proj, `Stage ${stage} special2 must spawn ${style} (got ${w.projectiles.map(p => p.style)})`);
  Renderer.renderWorld(ctx2d, 1280, 720, w);
}
pass("7. All 3 wave projectiles (koh_wave_blue, koh_wave_green, koh_wave_purple) spawned & rendered");

// 8. Evolve Base -> Timeskip -> King of Hell; zero afterimages in Stage 1 & 2
w.afterimages = [];
p1.stage = 0; p1.state = "idle"; p1.energy = 100; p1.x = 400; p2.x = 760; p1.speedCooldown = 0;
press(env, "p1", "overdrive"); advance(env, 0.6);
assert.equal(p1.stage, 1);
press(env, "p1", "speed"); advance(env, 0.25);
assert.equal(w.afterimages.filter(a => a.slot === 0).length, 0, "Stage 1 must emit zero afterimages");
p1.speedCooldown = 0;
press(env, "p1", "overdrive"); advance(env, 0.65);
assert.equal(p1.stage, 2);
press(env, "p1", "speed"); advance(env, 0.25);
assert.equal(w.afterimages.filter(a => a.slot === 0).length, 0, "Stage 2 must emit zero afterimages");
pass("8. Evolution chain Base → Timeskip → King of Hell with zero evolved afterimages");

// 9. Purgatory Slam (Stage 2 cut2) leaves green groundCrack decal via real 3-hit combo
w.decals = [];
p1.stage = 2; p1.state = "idle"; p1.x = 500; p1.facing = 1; p2.x = 590; p2.state = "idle"; p2.hp = p2.maxHp;
const sawMoves = [];
for (let step = 0; step < 3; step++) {
  p2.x = p1.x + 85;
  press(env, "p1", "attack");
  sawMoves.push(p1.activeMove?.name);
  advance(env, 0.2);
}
advance(env, 0.5);
const greenCrack = w.decals.find(d => d.crack && d.color === "#4ade80");
assert.ok(greenCrack, `Purgatory Slam should leave green #4ade80 groundCrack (saw: ${JSON.stringify(sawMoves)}, decals: ${JSON.stringify(w.decals)})`);
pass("9. Purgatory Slam leaves green #4ade80 groundCrack decal");

// 10. All 3 distinct cinematics (180t, 196t, 216t), single hit, miss bypass
const verifyCinematic = (stage, expectedStyle, expectedTicks) => {
  p1.stage = stage; p1.state = "idle"; p1.energy = 100; p1.ultCooldown = 0; p1.x = 460; p1.facing = 1;
  p2.x = 640; p2.state = "idle"; p2.hp = p2.maxHp; w.shot = null;
  const startHp = p2.hp;
  press(env, "p1", "ult");
  advance(env, 0.52);
  assert.ok(w.shot, `Stage ${stage} Ult must trigger cinematic on hit`);
  assert.equal(w.shot.track.style, expectedStyle);
  assert.equal(w.shot.track.ticks, expectedTicks);
  for (const t of [0, 20, w.shot.track.release, w.shot.track.impact, w.shot.track.return, expectedTicks - 1]) {
    const saved = w.shot.tick;
    w.shot.tick = t;
    Renderer.renderWorld(ctx2d, 1280, 720, w);
    w.shot.tick = saved;
  }
  advance(env, expectedTicks / 60 + 0.4);
  assert.equal(w.shot, null, `Stage ${stage} cinematic must finish cleanly`);
  const ultDef = CharacterRegistry.getUlt(koh, stage);
  const expectedDmg = Math.round(ultDef.dmg * koh.stats.attackMul * koh.evolutions[stage].statMul.atk);
  assert.equal(startHp - p2.hp, expectedDmg, `Stage ${stage} cinematic must deal exact single hit (${expectedDmg}, got ${startHp - p2.hp})`);
  // Miss bypass
  p1.stage = stage; p1.state = "idle"; p1.energy = 100; p1.ultCooldown = 0; p1.x = 180; p1.facing = 1;
  p2.x = 1120; p2.state = "idle"; w.shot = null;
  press(env, "p1", "ult");
  advance(env, 0.6);
  assert.equal(w.shot, null, `Stage ${stage} Ult must bypass cinematic on miss`);
};
verifyCinematic(0, "koh_stage0", 180);
verifyCinematic(1, "koh_stage1", 196);
verifyCinematic(2, "koh_damn", 216);
pass("10. All 3 distinct cinematics (180t, 196t, 216t) render, hit once, and bypass on miss");

// 11. Cyclic ↑ BASE revert clears koh_wave_* projectiles and preserves energy
p1.stage = 2; p1.state = "idle"; p1.energy = 77;
w.projectiles.push(
  { owner: 0, style: "koh_wave_blue", x: 500, y: 500, vx: 100, vy: 0, radius: 20, life: 2 },
  { owner: 0, style: "koh_wave_green", x: 500, y: 500, vx: 100, vy: 0, radius: 20, life: 2 },
  { owner: 0, style: "koh_wave_purple", x: 500, y: 500, vx: 100, vy: 0, radius: 20, life: 2 }
);
press(env, "p1", "overdrive");
advance(env, 0.6);
assert.equal(p1.stage, 0, "Should revert cleanly from King of Hell to Base");
assert.ok(p1.energy >= 70, `Revert should preserve energy (got ${p1.energy})`);
assert.equal(w.projectiles.filter(p => p.style && p.style.startsWith("koh_wave_")).length, 0, "Revert must clear koh_wave_* projectiles");
pass("11. Cyclic ↑ BASE revert restores Base, preserves energy, clears koh_wave_* projectiles");

console.log(out.join("\n"));
console.log(`\nALL ${out.length}/${out.length} KING OF HELL ZORO CHECKS PASSED.`);
