// Core fighting game simulation engine: state machine, hitboxes, beams, clashes, AI, modes
window.GameEngine = (() => {
  const DATA = window.GAME_DATA;
  const { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y, STAGE_LEFT, STAGE_RIGHT } = DATA;
  const GRAVITY = 1750;
  const { rules, eligible } = Combat;
  const guardPress = { p1: null, p2: null };
  const actionOrder = ["overdrive","dash","speed","ult",...Combat.slots,"heavy","attack"];

  let canvas = null;
  let ctx = null;
  let rafId = 0;
  const STEP = 1 / 60;
  let lastTs = null;
  let accumulator = 0;
  const sources = { p1: new Map(), p2: new Map() };
  const pending = { p1: [], p2: [] };
  let stickX = 0;
  let specialEffectEnabled = true;
  let callbacks = {};

  const inputState = {
    p1: { left: false, right: false, up: false, down: false, speed: false, heavy: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false },
    p2: { left: false, right: false, up: false, down: false, speed: false, heavy: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false },
  };
  const pressed = {
    p1: {},
    p2: {},
  };

  function getReg() {
    return window.CharacterRegistry;
  }

  function getEvo(f) {
    const reg = getReg();
    return reg ? reg.getEvolution(f.def, f.stage || 0) : null;
  }

  function getCols(f) {
    const reg = getReg();
    return reg ? reg.resolveColors(f.def, f.stage || 0) : f.def.colors;
  }

  let world = null;

  function makeFighter(def, slot, x, facing, isAI) {
    if (getReg() && !def._normalized) getReg().normalize(def);
    return {
      def,
      slot,
      isAI,
      x,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing,
      hp: def.stats.hp,
      maxHp: def.stats.hp,
      hpGhost: def.stats.hp,
      energy: 35,
      maxEnergy: 100,
      guard: def.stats.guardMax,
      maxGuard: def.stats.guardMax,
      state: "idle",
      stateTime: 0,
      comboStep: 0,
      comboBuffer: false,
      activeMove: null,
      moveHitDone: false,
      hitstunDuration: 0,
      invulnTimer: 0,
      flashTimer: 0,
      dashCooldown: 0,
      speedCooldown: 0,
      recentSpeedTimer: 0,
      normalKind: "attack",
      normalPressure: 0,
      jumpsLeft: 2,
      stage: 0,
      overdrive: false,
      chargeTick: 0,
      comboCount: 0,
      comboDamage: 0,
      comboTimer: 0,
      roundsWon: 0,
      totalDamageDealt: 0,
      maxComboHit: 0,
      aiTimer: 0,
      aiAction: "approach",
      specialFired: false,
      activeSpecialSlot: 0,
      activeSpecialDef: null,
      specialCooldowns: [0, 0, 0],
      dashStrikeHit: false,
      ultFired: false,
      activeUltDef: null,
      ultCooldown: 0,
      beamRef: null,
      recentDashTimer: 0,
    };
  }

  function makeAmbient(arena) {
    const arr = [];
    const count = arena.ambient === "petals" ? 38 : 36;
    for (let i = 0; i < count; i++) {
      const petals = arena.ambient === "petals";
      arr.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * GROUND_Y,
        vx: petals ? 22 + Math.random() * 26 : (Math.random() - 0.5) * 18,
        vy: arena.ambient === "embers" ? -20 - Math.random() * 28 : arena.ambient === "sparks" ? 42 + Math.random() * 48 : petals ? 18 + Math.random() * 24 : -6 + Math.random() * 12,
        r: petals ? 2.5 + Math.random() * 2.5 : 1.5 + Math.random() * 2.8,
        alpha: 0.28 + Math.random() * 0.55,
        color: petals ? (i % 3 ? "#fda4af" : "#ffe4e6") : arena.accent,
        petal: petals,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }

  function createWorld(opts) {
    const p1Def = DATA.FIGHTERS.find((f) => f.id === opts.p1Id) || DATA.FIGHTERS[0];
    const p2Def = DATA.FIGHTERS.find((f) => f.id === opts.p2Id) || DATA.FIGHTERS[1];
    const arena = DATA.ARENAS.find((a) => a.id === opts.arenaId) || DATA.ARENAS[0];
    const mode = opts.mode || "quick";
    const isDemo = !!opts.demo;
    const isTag = mode === "tag" && Array.isArray(opts.p1Team) && opts.p1Team.length >= 2 && Array.isArray(opts.p2Team) && opts.p2Team.length >= 2;
    const byId = (id, fb) => DATA.FIGHTERS.find((f) => f.id === id) || fb;
    const p1Lead = makeFighter(p1Def, 0, 360, 1, isDemo);
    const p2Lead = makeFighter(p2Def, 1, 920, -1, isDemo || (mode !== "versus" && (mode !== "tag" || !opts.p2Human)));
    if (typeof opts.p1StartHpRatio === "number" && opts.p1StartHpRatio > 0) {
      p1Lead.hp = Math.max(1, Math.min(p1Lead.maxHp, Math.round(p1Lead.maxHp * opts.p1StartHpRatio)));
      p1Lead.hpGhost = p1Lead.hp;
    }
    if (typeof opts.p1StartEnergy === "number") {
      p1Lead.energy = Math.max(0, Math.min(p1Lead.maxEnergy, opts.p1StartEnergy));
    }
    const teams = isTag ? [
      { activeIdx: 0, tagCd: 0, members: [p1Lead, makeFighter(byId(opts.p1Team[1], p2Def), 0, 360, 1, isDemo)] },
      { activeIdx: 0, tagCd: 0, members: [p2Lead, makeFighter(byId(opts.p2Team[1], p1Def), 1, 920, -1, isDemo || !opts.p2Human)] },
    ] : null;

    return {
      mode,
      demo: isDemo,
      demoSwapTimer: isDemo ? 18 : 0,
      difficulty: opts.difficulty || "rival",
      paused: false,
      phase: isDemo ? "fighting" : "intro",
      phaseTimer: isDemo ? 0 : 1.25,
      round: 1,
      timer: DATA.ROUND_TIME,
      time: 0,
      timeScale: 1,
      slowMoTimer: 0,
      inputTick: 0,
      hitstop: 0,
      screenFlash: 0,
      arena,
      fighters: [p1Lead, p2Lead],
      teams,
      projectiles: [],
      fields: [],
      beams: [],
      clash: null,
      particles: [],
      effects: [],
      decals: [],
      rubberWaves: [],
      nikaAlpha: 0,
      afterimages: [],
      ambient: makeAmbient(arena),
      cam: { x: 640, y: 400, zoom: 1.0, shake: 0, shakeX: 0, shakeY: 0 },
      trainingDummy: "idle",
      lastHitText: "—",
      arcadeIndex: opts.arcadeIndex || 0,
      arcadeOpponents: opts.arcadeOpponents || [],
      matchStartTime: performance.now(),
    };
  }

  function clearInputs() {
    callbacks.onResetInputs?.();
    guardPress.p1 = guardPress.p2 = null;
    stickX = 0;
    for (const f of world?.fighters || []) f.comboBuffer = false;
    for (const side of ["p1", "p2"]) {
      for (const k of Object.keys(inputState[side])) inputState[side][k] = false;
      sources[side].clear();
      pending[side].length = 0;
      pressed[side] = {};
    }
  }

  function spawnDust(x, y, dir, count = 4) {
    for (let i = 0; i < count; i++) {
      world.particles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y - 2,
        vx: -dir * (40 + Math.random() * 110) + (Math.random() - 0.5) * 40,
        vy: -20 - Math.random() * 70,
        r: 3 + Math.random() * 5,
        color: "rgba(255, 245, 230, 0.55)",
        life: 0.24 + Math.random() * 0.16,
        maxLife: 0.4,
        glow: false,
      });
    }
  }

  function spawnSparks(x, y, color, count = 10, speed = 420) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.45 + Math.random() * 0.55) * speed;
      world.effects.push({
        kind: "spark",
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        len: 12 + Math.random() * 18,
        color,
        life: 0.14 + Math.random() * 0.10,
        maxLife: 0.24,
      });
    }
  }

  function spawnParticles(x, y, color, count, speed = 320, glow = true) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.75) * speed;
      world.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: 2.2 + Math.random() * 4.2,
        color,
        life: 0.22 + Math.random() * 0.34,
        maxLife: 0.56,
        glow,
      });
    }
  }

  function spawnRing(x, y, color, rStart, rEnd, life = 0.28, width = 8) {
    world.effects.push({ kind: "ring", x, y, color, rStart, rEnd, life, maxLife: life, width });
  }

  function spawnText(x, y, text, color = "#ffffff", size = 24) {
    world.effects.push({ kind: "text", x, y, text, color, size, life: 0.65, maxLife: 0.65, vy: -55 });
  }

  function addShake(amount) {
    world.cam.shake = Math.min(28, Math.max(world.cam.shake, amount));
  }

  function faceOpponent(f, opp) {
    if (opp.x !== f.x) f.facing = opp.x > f.x ? 1 : -1;
  }

  function enterState(f, state) {
    if (f.state !== state) {
      f.state = state;
      f.stateTime = 0;
    }
  }

  function resetRound(keepScore = true) {
    clearInputs();
    if (world.clash) callbacks.onClashEnd?.();
    const [p1, p2] = world.fighters;
    const wins1 = keepScore ? p1.roundsWon : 0;
    const wins2 = keepScore ? p2.roundsWon : 0;
    const dmg1 = keepScore ? p1.totalDamageDealt : 0;
    const dmg2 = keepScore ? p2.totalDamageDealt : 0;
    const mc1 = keepScore ? p1.maxComboHit : 0;
    const mc2 = keepScore ? p2.maxComboHit : 0;

    world.fighters[0] = makeFighter(p1.def, 0, 360, 1, p1.isAI);
    world.fighters[1] = makeFighter(p2.def, 1, 920, -1, p2.isAI);
    if (world.teams) {
      for (let s = 0; s < 2; s++) {
        const team = world.teams[s];
        const fresh = team.members.map((m) => makeFighter(m.def, s, s === 0 ? 360 : 920, s === 0 ? 1 : -1, m.isAI));
        team.members = fresh;
        team.activeIdx = 0;
        team.tagCd = 0;
        world.fighters[s] = fresh[0];
      }
    }
    world.fighters[0].roundsWon = wins1;
    world.fighters[1].roundsWon = wins2;
    world.fighters[0].totalDamageDealt = dmg1;
    world.fighters[1].totalDamageDealt = dmg2;
    world.fighters[0].maxComboHit = mc1;
    world.fighters[1].maxComboHit = mc2;

    if (world.mode === "training") {
      world.fighters[0].energy = 100;
      world.fighters[1].energy = 100;
    }

    world.shot = null;
    world.fields = [];
    world.timeScale = 1;
    world.slowMoTimer = 0;
    world.projectiles = [];
    world.beams = [];
    world.clash = null;
    world.particles = [];
    world.effects = [];
    world.decals = [];
    world.rubberWaves = [];
    world.nikaAlpha = 0;
    world.afterimages = [];
    world.timer = DATA.ROUND_TIME;
    world.phase = "intro";
    world.phaseTimer = 1.25;
    world.hitstop = 0;
    world.screenFlash = 0;
    Object.assign(world.cam, { x: 640, y: 400, zoom: 1, shake: 0, shakeX: 0, shakeY: 0 });

    if (callbacks.onBanner) callbacks.onBanner(`ROUND ${world.round}`, `${p1.def.name} VS ${p2.def.name}`, 1.15);
    window.AudioFX.roundStart();
  }

  function guardBreak(f) {
    f.guard = f.maxGuard * .5;
    if (f.def.rig === "wind_clone" && f.stage === 1) window.NarutoRig?.scatterOrbs?.(f);
    enterState(f, "guardbreak");
    f.hitstunDuration = .72;
    spawnRing(f.x, f.y - 66, "#ff476e", 16, 120, .35, 10);
    spawnText(f.x, f.y - 138, "GUARD BREAK!", "#ff476e", 22);
    world.cam.zoom = Math.max(world.cam.zoom, 1.22);
    addShake(12);
    if (!world.demo) AudioFX.guardBreak();
  }

  function avoided(f) {
    if (f.state === "dash" && !f.evaded) {
      f.evaded = true;
      spawnText(f.x, f.y - 130, "DODGE", "#82eaff", 19);
      spawnRing(f.x, f.y - 58, "#82eaff", 18, 68, .2, 4);
    }
  }

  function applyDamage(attacker, defender, amount, kbX, kbY, hitstop, guardDmg, heavy = false, normal = false) {
    if (defender.state === "ko") return false;
    if (isChivalryBlocked(attacker, defender)) return false;
    if (defender.invulnTimer > 0) { avoided(defender); return false; }
    const held = guardPress[defender.slot ? "p2" : "p1"];
    if (held) held.used = true;

    const ev = getEvo(attacker);
    const atkMul = (ev && ev.statMul && ev.statMul.atk) || (attacker.overdrive ? 1.22 : 1.0);
    const dmgScale = attacker.def.stats.attackMul * atkMul;
    const rawDmg = Math.round(amount * dmgScale);

    // Check guard & Perfect Block (Parry!)
    const blocking = defender.state === "block" && (defender.x - attacker.x) * defender.facing < 0;
    if (blocking) {
      // Parry window: first 0.17s of raising block against non-beam hits
      if (defender.stateTime < rules.parry && !attacker.beamRef) {
        defender.energy = Math.min(defender.maxEnergy, defender.energy + 15);
        defender.flashTimer = 0.08;
        attacker.vx = -attacker.facing * 240;
        if (attacker.state === "attack") {
          enterState(attacker, "hitstun");
          attacker.hitstunDuration = 0.34;
        }
        world.hitstop = Math.max(world.hitstop, 0.09);
        world.screenFlash = 0.28;
        world.cam.zoom = Math.max(world.cam.zoom, 1.24);
        spawnRing(defender.x + defender.facing * 20, defender.y - 68, "#fde047", 14, 118, 0.30, 9);
        spawnSparks(defender.x + defender.facing * 24, defender.y - 68, "#fff7cc", 14, 480);
        spawnText(defender.x, defender.y - 134, "PARRY! +15", "#fde047", 24);
        addShake(9);
        if (!world.demo) window.AudioFX.overdrive();
        return true;
      }
      const chip = Math.max(4, Math.round(rawDmg * 0.16));
      defender.hp = Math.max(1, defender.hp - chip);
      defender.guard = Math.max(0, defender.guard - (guardDmg || 12));
      defender.vx = Math.sign(defender.x - attacker.x || attacker.facing) * kbX * 0.45;
      spawnParticles(defender.x + defender.facing * 20, defender.y - 68, defender.def.colors.secondary, 8, 220);
      if (defender.def.rig === "wind_clone" && defender.stage === 1) {
        spawnRing(defender.x + defender.facing * 26, defender.y - 68, "#ff9f1c", 10, 56, 0.2, 6);
        spawnSparks(defender.x + defender.facing * 26, defender.y - 68, "#18141c", 7, 320);
      }
      if (defender.def.rig === "lightning_blade" && defender.stage === 1) {
        // Hand-Wing Cocoon white-grey armored bone-and-flesh impact sparks
        spawnRing(defender.x + defender.facing * 26, defender.y - 68, "#e2e8f0", 10, 58, 0.2, 6);
        spawnSparks(defender.x + defender.facing * 26, defender.y - 68, "#94a3b8", 8, 340);
      }
      if (defender.def.rig === "emperor_straw" && defender.stage === 2 && world.rubberWaves) {
        if (world.rubberWaves.length >= 6) world.rubberWaves.shift();
        world.rubberWaves.push({ x: defender.x, life: 0.45, maxLife: 0.45, amp: Math.min(22, 8 + (guardDmg || 12) * 0.45) });
      }
      spawnSparks(defender.x + defender.facing * 22, defender.y - 68, defender.def.colors.secondary, 5, 300);
      spawnText(defender.x, defender.y - 118, "BLOCKED", "#93c5fd", 17);
      if (!world.demo) AudioFX.playRecipe(defender.def.sounds?.block, "block");

      if (defender.guard <= 0) guardBreak(defender);
      return true;
    }

    // Apply clean hit
    const training = world.mode === "training";
    defender.hp = Math.max(training ? 1 : 0, defender.hp - rawDmg);
    defender.flashTimer = 0.1;

    // Data-driven overdrive armor trait (e.g. Titan's Iron Core)
    const hasArmor = !!(defender.def.traits && defender.def.traits.overdriveArmor);
    const armor = hasArmor && defender.overdrive && !heavy && defender.state === "attack";
    if (!armor) {
      if (defender.state !== "stone") {
      enterState(defender, "hitstun");
    }
      defender.stateTime = 0;
      // Guarantee an escape after sustained corner pressure, even against rapid restarts.
      if (normal) defender.normalPressure++;
      defender.hitstunDuration = normal && defender.normalPressure >= 3 ? .15 : heavy ? .48 : .28;
      defender.vx = Math.sign(defender.x - attacker.x || attacker.facing) * kbX;
      defender.vy = kbY;
    }

    const aCol = getCols(attacker);
    const atkGainMul = ((ev && ev.statMul && ev.statMul.energyGain) || 1.0) * attacker.def.stats.energyGainMul;
    const defEv = getEvo(defender);
    const defGainMul = ((defEv && defEv.statMul && defEv.statMul.energyGain) || 1.0) * defender.def.stats.energyGainMul;
    attacker.energy = Math.min(attacker.maxEnergy, attacker.energy + (heavy ? 8 : 5) * atkGainMul);
    defender.energy = Math.min(defender.maxEnergy, defender.energy + 4 * defGainMul);

    attacker.comboCount += 1;
    attacker.comboDamage += rawDmg;
    attacker.comboTimer = 1.6;
    attacker.totalDamageDealt += rawDmg;
    if (attacker.comboCount > attacker.maxComboHit) attacker.maxComboHit = attacker.comboCount;

    if (world.mode === "training" && attacker.slot === 0) {
      world.lastHitText = `${rawDmg} DMG`;
    }

    // Archetype-aware impact spark & ring palette (Android-safe, zero extra draw filters)
    const rigSparks = {
      red_saber: ["#ff2244", "#ffe4a0"],
      king_saber: ["#ff1f42", "#f5e36e"],
      quake_bisento: ["#e0f7ff", "#7dd3fc"],
      black_leg: ["#ff7a29", "#fff1a6"],
      wind_clone: ["#38bdf8", "#ffb703"],
      lightning_blade: ["#60a5fa", "#c084fc"],
      armor_titan: ["#f97316", "#60a5fa"],
      spiral_mask: ["#fb923c", "#fde68a"],
      three_blade: ["#45ffae", "#deffeb"],
      straw_hat: ["#ff4534", "#ffdb79"],
      emperor_straw: ["#ff2442", "#fff2f2"],
    }[attacker.def.rig];
    const sparkColor = rigSparks ? rigSparks[0] : aCol.secondary;
    const ringColor = rigSparks ? rigSparks[1] : aCol.primary;

    world.hitstop = Math.max(world.hitstop, hitstop || (heavy ? 0.08 : 0.04));
    addShake(heavy ? 14 : 6);
    spawnParticles(defender.x, defender.y - 68, sparkColor, heavy ? 20 : 10, heavy ? 460 : 280);
    spawnSparks(defender.x, defender.y - 68, sparkColor, heavy ? 14 : 8, heavy ? 560 : 380);
    spawnRing(defender.x, defender.y - 68, ringColor, 10, heavy ? 95 : 54, 0.22, heavy ? 8 : 4);
    if (heavy && defender.y >= GROUND_Y - 12) {
      spawnDust(defender.x, GROUND_Y, Math.sign(defender.x - attacker.x || attacker.facing), 5);
      if (world.decals) {
        if (world.decals.length >= 8) world.decals.shift();
        world.decals.push({ x: defender.x, r: 28 + Math.random() * 18, color: ringColor, life: 4.0, maxLife: 4.0 });
      }
    }
    const moveForHit = attacker.state === "attack" ? attacker.activeMove :
      attacker.state === "special" ? attacker.activeSpecialDef :
      attacker.state === "ult" ? attacker.activeUltDef : null;
    if (attacker.def.rig === "wind_clone" && (moveForHit?.pose === "rasengan" || moveForHit?.pose === "rasengan_rush")) {
      spawnRing(defender.x, defender.y - 68, "#e0f7ff", 10, 84, 0.22, 6);
      spawnRing(defender.x, defender.y - 68, "#38bdf8", 14, 112, 0.28, 5);
    }
    if (attacker.def.rig === "lightning_blade" && (attacker.stage || 0) === 0) {
      if (moveForHit?.pose === "chidori") {
        spawnRing(defender.x, defender.y - 68, "#38bdf8", 10, 94, 0.22, 6);
        spawnSparks(defender.x, defender.y - 68, "#e0f2fe", 10, 480);
      } else if (moveForHit?.pose === "amaterasu") {
        spawnRing(defender.x, defender.y - 68, "#7c3aed", 12, 114, 0.26, 8);
        spawnSparks(defender.x, defender.y - 68, "#f5f3ff", 12, 520);
        world.screenFlash = Math.max(world.screenFlash, 0.2);
      } else if (moveForHit?.cinematic) {
        // Kirin-style cyan-blue jagged sky lightning bolt crashing down on target!
        world.effects.push({ kind: "sky_lightning", x: defender.x, yTop: -60, yBottom: GROUND_Y, life: 0.42, maxLife: 0.42 });
        spawnRing(defender.x, GROUND_Y - 8, "#38bdf8", 16, 148, 0.36, 9);
        world.screenFlash = Math.max(world.screenFlash, 0.45);
      }
    }
    if (attacker.def.rig === "lightning_blade" && attacker.stage === 1) {
      if (moveForHit?.pose === "onyx_chidori") {
        // Corrupted Onyx Chidori black-and-white lightning burst + brief dark flash
        world.screenFlash = Math.max(world.screenFlash, 0.28);
        spawnRing(defender.x, defender.y - 68, "#09090b", 14, 124, 0.28, 10);
        spawnRing(defender.x, defender.y - 68, "#f8fafc", 10, 96, 0.24, 5);
        spawnSparks(defender.x, defender.y - 68, "#09090b", 12, 460);
        spawnSparks(defender.x, defender.y - 68, "#f8fafc", 10, 520);
      } else if (moveForHit?.pose === "chidori" || moveForHit?.pose === "cm2_chidori" || moveForHit?.pose === "cm2_wing_chidori") {
        spawnRing(defender.x, defender.y - 68, "#38bdf8", 10, 92, 0.22, 6);
        spawnSparks(defender.x, defender.y - 68, "#e0f2fe", 10, 460);
      }
    }
    spawnText(defender.x + (Math.random() - 0.5) * 26, defender.y - 110, `${rawDmg}`, heavy ? "#ffd166" : "#ffffff", heavy ? 28 : 20);
    if (!world.demo) {
      const move = attacker.state === "attack" ? attacker.activeMove :
        attacker.state === "special" ? attacker.activeSpecialDef :
        attacker.state === "ult" ? attacker.activeUltDef : null;
      if (move?.impact) {
        AudioFX.playRecipe(move.impact);
        if (attacker.stage === 2 && heavy) AudioFX.playRecipe(attacker.def.sounds?.crackle);
      } else window.AudioFX.hit(heavy);
    }

    // KO check
    if (world.demo && defender.hp <= 0) defender.hp = defender.maxHp;
    return true;
  }

  // Data-driven Code of Chivalry & Love Passives:
  // - Sanji: neverHitWomen vs isFemale fighters (0 dmg/kb/stagger/energy, Option A/B refusal)
  // - Boa Hancock: neverHitLuffy vs characterGroup === "luffy" (0 dmg/kb/stagger/stone, blush + floating hearts)
  function isChivalryBlocked(attacker, opp) {
    if (!attacker?.def?.traits || !opp?.def) return false;
    if (attacker.def.traits.neverHitWomen && opp.def.isFemale) return true;
    if (attacker.def.traits.neverHitLuffy && opp.def.characterGroup === "luffy") return true;
    return false;
  }
  function triggerChivalryRefusal(f) {
    if (f.def?.traits?.neverHitLuffy) {
      if ((f.blushTimer || 0) > 0.12) return;
      f.blushTimer = 0.62;
      f.comboBuffer = null;
      f.vx *= 0.25;
      spawnText(f.x, f.y - 134, "♥ LUFFY...! ♥", "#f472b6", 17);
      for (let i = 0; i < 2; i++) {
        world.effects.push({ kind: "spark", x: f.x + (i ? 16 : -16), y: f.y - 112, vx: (i ? 22 : -22), vy: -78, len: 7, color: "#f472b6", life: 0.58, maxLife: 0.58 });
      }
      return;
    }
    if ((f.chivalryTimer || 0) > 0.12) return;
    f.chivalryTimer = 0.62;
    f.chivalryAlt = !f.chivalryAlt;
    f.comboBuffer = null;
    f.vx *= 0.25;
    if (f.chivalryAlt) {
      spawnText(f.x, f.y - 134, "♥ MY LADY! ♥", "#ff6eb4", 18);
      for (let i = 0; i < 4; i++) {
        world.effects.push({ kind: "spark", x: f.x + (Math.random() - 0.5) * 44, y: f.y - 108 - Math.random() * 24, vx: (Math.random() - 0.5) * 50, vy: -90 - Math.random() * 50, len: 8, color: "#ff6eb4", life: 0.6, maxLife: 0.6 });
      }
    } else {
      spawnText(f.x, f.y - 134, "I CAN'T KICK A LADY", "#f8fafc", 15);
    }
  }
  // Dedicated Petrification (STONE) status effect (exact seconds; Luffy variants are 100% immune!)
  function applyStone(defender, seconds) {
    if (!defender || !(seconds > 0) || defender.state === "ko") return false;
    if (defender.def?.characterGroup === "luffy") return false; // Mero Mero immunity!
    defender.stoneTimer = Math.max(defender.stoneTimer || 0, seconds);
    defender.beamRef = null;
    defender.vx = 0;
    defender.vy = Math.min(0, defender.vy * 0.1);
    defender.comboBuffer = null;
    enterState(defender, "stone");
    spawnRing(defender.x, defender.y - 68, "#94a3b8", 16, 92, 0.34, 8);
    spawnText(defender.x, defender.y - 138, `PETRIFIED! ${seconds}s`, "#e2e8f0", 17);
    return true;
  }

  // Resolve both fighters' contacts after both have acted, including same-tick guards.
  const contacts = [];
  function queueHit(...args) {
    if (isChivalryBlocked(args[0], args[1])) return;
    contacts.push(args);
  }

  function endRound(winner, loser) {
    if (world.phase !== "fighting") return;
    clearInputs();
    world.projectiles.length = 0;
    world.beams.length = 0;
    if (world.clash) callbacks.onClashEnd?.();
    world.clash = null;
    world.phase = "ko";
    world.phaseTimer = 2;
    for (const f of world.fighters) {
      f.beamRef = null;
      enterState(f, "idle");
    }
    if (!winner) {
      callbacks.onBanner?.("DRAW", "No point awarded", 1.8);
      return;
    }
    enterState(loser, "ko");
    loser.vx = -loser.facing * 420;
    loser.vy = -340;
    winner.roundsWon += 1;
    world.screenFlash = 0.85;
    world.timeScale = 0.28;
    world.slowMoTimer = 0.62;
    addShake(22);
    spawnRing(loser.x, loser.y - 60, "#ffd166", 20, 220, 0.55, 14);
    spawnParticles(loser.x, loser.y - 60, winner.def.colors.secondary, 36, 520);
    if (callbacks.onBanner) callbacks.onBanner("K.O.!", `${winner.def.name} takes the round`, 1.8);
    AudioFX.playRecipe(loser.def.sounds?.ko, "ko");
  }

  function beginComboStep(f, action, context = null) {
    f.normalKind = action;
    const heavy = action === "heavy";
    if (heavy) f.comboStep = f.def.normals?.heavyStep ?? f.def.combo.length - 1;
    const move = Combat.normal(f.def, f.stage, f.comboStep, heavy, context);
    enterState(f, "attack");
    // Chained attacks stay in the same state but have independent active windows.
    f.stateTime = 0;
    f.strikeLimit = null;
    f.strikeBeat = -1;
    f.soundedBeat = -1;
    f.activeMove = move;
    f.moveHitDone = false;
    f.comboBuffer = false;
    const ev = getEvo(f);
    const spdMul = (ev && ev.statMul && ev.statMul.dash) || (f.overdrive ? 1.15 : 1.0);
    f.vx = f.facing * move.lunge * spdMul;
    if (f.y < GROUND_Y - 2) {
      f.vy = Math.min(f.vy * 0.25, -80); // Crisp aerial juggle hover
    }
    if (!world.demo) {
      if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(move.sfx, "whoosh");
      else window.AudioFX.whoosh();
    }
    if (f.def.rig === "wind_clone" && f.stage === 1 && !world.demo && (move.pose === "rasengan" || move.pose === "rasengan_rush")) {
      spawnRing(f.x + f.facing * 52, f.y - 72, "#38bdf8", 8, 42, 0.2, 4);
    }
    if (move.spawnOrbs && f.def.rig === "wind_clone" && f.stage === 1) {
      const cnt = Math.min(2, window.NarutoRig?.spendOrbs?.(f, move.spawnOrbs) || move.spawnOrbs);
      for (let i = 0; i < cnt; i++) {
        world.projectiles.push({
          owner: f.slot,
          kind: "orb",
          style: "tso_orb",
          x: f.x + f.facing * (44 - i * 16),
          y: f.y - 76 + (i === 0 ? -12 : 12),
          vx: f.facing * (move.orbSpeed || 960),
          vy: 0,
          radius: 17,
          dmg: Math.round((move.dmg || 88) * 0.55),
          kbX: move.kbX || 380,
          kbY: move.kbY || -160,
          guardDmg: Math.round((move.guardDmg || 22) * 0.6),
          heavy: true,
          colors: { primary: "#ff8c1a", secondary: "#ffd166" },
          life: 1.35,
          hitIds: [],
        });
      }
    }
    if (move.spawnBeastBomb && f.def.rig === "wind_clone" && f.stage === 2) {
      const aerial = !!move.aerialBomb;
      const spd = move.bombSpeed || (aerial ? 920 : 880);
      const vx = f.facing * spd * (aerial ? 0.88 : 1);
      const vy = aerial ? spd * 0.44 : 0;
      world.projectiles.push({
        owner: f.slot,
        kind: "orb",
        style: "beast_bomb",
        x: f.x + f.facing * 86,
        y: aerial ? f.y - 128 : f.y - 92,
        vx,
        vy,
        radius: move.bombRadius || (aerial ? 32 : 28),
        dmg: move.dmg || 110,
        kbX: move.kbX || 480,
        kbY: move.kbY || -240,
        guardDmg: move.guardDmg || 30,
        heavy: true,
        colors: { primary: "#ff5500", secondary: "#fff3b0" },
        life: 1.65,
        hitIds: [],
      });
      spawnRing(f.x + f.facing * 82, aerial ? f.y - 128 : f.y - 92, "#ff8800", 12, 68, 0.24, 7);
      addShake(10);
    }
    if (move.spawnBeam && f.def.rig === "wind_clone" && f.stage === 2) {
      const originX = f.x + f.facing * 88;
      const bLen = f.facing > 0 ? STAGE_RIGHT + 180 : STAGE_LEFT - 180;
      const beam = {
        owner: f.slot,
        dir: f.facing,
        originX,
        endX: bLen,
        y: f.y - 92,
        thickness: 64,
        colors: { beamOuter: "#ff4500", beamCore: "#fffde0" },
        life: move.beamLife || 0.45,
        tickTimer: 0,
        tickInterval: 0.11,
        tickDmg: Math.round((move.dmg || 136) / 4),
        kbX: move.kbX || 520,
        kbY: move.kbY || -220,
      };
      f.beamRef = beam;
      world.beams.push(beam);
      spawnRing(originX, f.y - 92, "#ff9900", 16, 110, 0.28, 9);
      addShake(16);
    }
    if (move.spawnWaterRasengan && f.def.rig === "wind_clone" && (f.stage || 0) === 0) {
      world.projectiles.push({
        owner: f.slot,
        kind: "wave",
        style: "water_rasengan",
        x: f.x + f.facing * 56,
        y: f.y - 72,
        vx: f.facing * (move.waveSpeed || 860),
        vy: 0,
        radius: move.waveRadius || 38,
        dmg: move.dmg || 74,
        kbX: move.kbX || 520,
        kbY: move.kbY || -170,
        guardDmg: move.guardDmg || 22,
        heavy: true,
        pierce: false,
        colors: { primary: "#06b6d4", secondary: "#e0f7ff" },
        life: 0.92,
        hitIds: [],
      });
      spawnRing(f.x + f.facing * 54, f.y - 72, "#67e8f9", 10, 82, 0.28, 6);
      spawnParticles(f.x + f.facing * 54, f.y - 72, "#a5f3fc", 10, 320);
      addShake(8);
    }
    if (f.def.rig === "wind_clone" && (f.stage || 0) === 0 && move.pose === "lightning_rasengan") {
      spawnRing(f.x + f.facing * 52, f.y - 72, "#7dd3fc", 12, 96, 0.26, 6);
      spawnSparks(f.x + f.facing * 52, f.y - 72, "#e0f7ff", 12, 460);
      addShake(11);
    }
    if (move.spawnFireball && f.def.rig === "crimson_crow") {
      world.projectiles.push({
        owner: f.slot, kind: "orb", style: "itachi_fireball",
        x: f.x + f.facing * 46, y: f.y - 72, vx: f.facing * 920, vy: 0,
        radius: 32, dmg: move.dmg || 68, kbX: move.kbX || 430, kbY: move.kbY || -160,
        guardDmg: move.guardDmg || 22, heavy: true, pierce: false,
        colors: { primary: "#ea580c", secondary: "#fef08a" }, life: 1.35, hitIds: [],
      });
      spawnRing(f.x + f.facing * 46, f.y - 72, "#ea580c", 12, 64, 0.24, 6);
    }
    if (move.spawnHeartOrb && f.def.rig === "kuja_empress") {
      world.projectiles.push({
        owner: f.slot,
        kind: "orb",
        style: "pistol_kiss",
        x: f.x + f.facing * 42,
        y: f.y - 84,
        vx: f.facing * 1020,
        vy: 0,
        radius: 22,
        dmg: move.dmg || 62,
        kbX: move.kbX || 300,
        kbY: move.kbY || -110,
        guardDmg: move.guardDmg || 20,
        heavy: true,
        pierce: false,
        colors: { primary: "#ec4899", secondary: "#fbcfe8" },
        life: 1.35,
        hitIds: [],
      });
      spawnRing(f.x + f.facing * 42, f.y - 84, "#f472b6", 8, 52, 0.22, 5);
    }
    if (move.spawnSusanooWave && f.def.rig === "lightning_blade" && f.stage === 2) {
      const amaterasu = !!move.amaterasu;
      const spd = move.waveSpeed || (amaterasu ? 980 : 920);
      world.projectiles.push({
        owner: f.slot,
        kind: "wave",
        style: amaterasu ? "amaterasu_wave" : "susanoo_wave",
        x: f.x + f.facing * 92,
        y: f.y - 96,
        vx: f.facing * spd,
        vy: 0,
        radius: move.waveRadius || (amaterasu ? 46 : 42),
        dmg: move.dmg || (amaterasu ? 118 : 96),
        kbX: move.kbX || (amaterasu ? 520 : 440),
        kbY: move.kbY || -210,
        guardDmg: move.guardDmg || (amaterasu ? 34 : 26),
        heavy: true,
        pierce: !!amaterasu,
        colors: { primary: amaterasu ? "#09090d" : "#9333ea", secondary: "#f3e8ff" },
        life: 1.45,
        hitIds: [],
      });
      spawnRing(f.x + f.facing * 92, f.y - 96, amaterasu ? "#09090d" : "#c084fc", 16, 98, 0.28, 8);
      if (amaterasu) spawnParticles(f.x + f.facing * 92, f.y - 96, "#09090d", 12, 320, false);
      addShake(amaterasu ? 14 : 9);
    }
    if (move.groundCrack && world.decals && ((f.def.rig === "lightning_blade" && f.stage === 2) || (f.def.rig === "king_of_hell" && f.stage === 2) || (f.def.rig === "black_leg" && f.stage === 2) || (f.def.rig === "hana_bloom" && f.stage === 1) || (f.def.rig === "crimson_crow" && f.stage === 1) || f.def.rig === "red_saber")) {
      const colCr = f.def.rig === "king_of_hell" ? "#4ade80" : f.def.rig === "red_saber" ? "#ff2244" : f.def.rig === "black_leg" ? "#38bdf8" : f.def.rig === "hana_bloom" ? "#f472b6" : f.def.rig === "crimson_crow" ? "#ea580c" : "#9333ea";
      const radCr = f.def.rig === "red_saber" ? 44 : 68;
      if (world.decals.length >= 8) world.decals.shift();
      world.decals.push({ x: f.x + f.facing * (f.def.rig === "red_saber" ? 96 : 124), r: radCr, color: colCr, life: f.def.rig === "red_saber" ? 3.2 : 5.0, maxLife: f.def.rig === "red_saber" ? 3.2 : 5.0, crack: true });
      spawnDust(f.x + f.facing * (f.def.rig === "red_saber" ? 96 : 124), GROUND_Y, f.facing, f.def.rig === "red_saber" ? 6 : 10);
      spawnRing(f.x + f.facing * (f.def.rig === "red_saber" ? 96 : 124), GROUND_Y - 8, colCr, 14, f.def.rig === "red_saber" ? 84 : 128, 0.3, f.def.rig === "red_saber" ? 6 : 8);
      addShake(f.def.rig === "red_saber" ? 9 : 15);
    }
  }

  function startAttack(f, opp, action) {
    if (isChivalryBlocked(f, opp)) {
      triggerChivalryRefusal(f);
      return;
    }
    if (f.state === "attack") {
      f.comboBuffer = action;
      return;
    }
    faceOpponent(f, opp);
    f.comboStep = 0;
    const ctxMap = f.def.normals?.contextual;
    const evOv = getEvo(f)?.moveOverrides;
    const hasCtx = (k) => {
      if (evOv?.[k]) return true;
      const b = ctxMap?.[k];
      return !!b && (f.stage || 0) >= (b.minStage ?? 0) && (f.stage || 0) <= (b.maxStage ?? 99);
    };
    let ctx = null;
    if (action === "heavy") {
      if (f.y < GROUND_Y - 12 && opp && Math.abs(opp.x - f.x) < 135 && hasCtx("airCloseHeavy")) {
        ctx = "airCloseHeavy";
      } else if (hasCtx("dodgeHeavy") && (f.recentDashTimer || 0) > 0) {
        ctx = "dodgeHeavy";
        f.recentDashTimer = 0;
      } else if (hasCtx("speedHeavy") && (f.recentSpeedTimer > 0 || f.y < GROUND_Y - 12)) {
        ctx = "speedHeavy";
        f.recentSpeedTimer = 0;
      }
    } else if (action === "attack") {
      if (hasCtx("speedLight") && (f.recentSpeedTimer || 0) > 0) {
        ctx = "speedLight";
        f.recentSpeedTimer = 0;
      }
    }
    beginComboStep(f, action, ctx);
  }

  function startDash(f, inp) {
    f.evaded = false;
    let dx = 0;
    if (inp.left) dx -= 1;
    if (inp.right) dx += 1;
    if (!dx && !f.isAI && f.slot === 0) dx = Math.sign(stickX);
    if (dx === 0) dx = f.facing;
    f.facing = dx;
    const ev = getEvo(f);
    const col = getCols(f);
    const dashMul = (ev && ev.statMul && ev.statMul.dash) || (f.overdrive ? 1.18 : 1.0);
    enterState(f, "dash");
    f.vx = dx * f.def.stats.dashSpeed * dashMul;
    f.vy = Math.min(0, f.vy * 0.2);
    f.invulnTimer = f.def.stats.dashDuration;
    f.dashCooldown = f.overdrive ? (f.def.traits?.overdriveDashCooldown || .38) : rules.dodgeCooldown;
    spawnRing(f.x, f.y - 54, col.primary, 10, 56, 0.22, 5);
    if (f.def.rig === "wind_clone" && (f.stage || 0) === 0) {
      // Shadow Clone Feint white ninja smoke poof
      spawnParticles(f.x, f.y - 56, "#f1f5f9", 10, 220, false);
      spawnRing(f.x, f.y - 56, "#e2e8f0", 12, 62, 0.28, 6);
    }
    if (f.y >= GROUND_Y - 4) spawnDust(f.x, GROUND_Y, dx, 6);
    if (!world.demo) AudioFX.playRecipe(f.def.sounds?.dash, "dash");
  }

  function startSpeed(f, opp) {
    faceOpponent(f, opp);
    f.energy -= rules.speedCost;
    f.speedCooldown = rules.speedCooldown;
    f.vx = 0;
    enterState(f, "speed");
    spawnRing(f.x, f.y - 55, getCols(f).secondary, 10, 54, .14, 4);
    if (!world.demo) AudioFX.playRecipe(f.def.sounds?.dash, "dash");
  }

  // Resolve both approaches together after normal motion, before any contact check.
  function approach(a, b, dt) {
    if (a.state !== "speed" && b.state !== "speed") return;
    const room = Math.max(0, Math.abs(a.x - b.x) - rules.spacing);
    const share = room / (a.state === b.state ? 2 : 1);
    for (const f of [a, b]) {
      if (f.state !== "speed") continue;
      const opp = f === a ? b : a;
      const rate = rules.speedRate * (getEvo(f)?.statMul?.dash || 1);
      const distance = Math.min(share, dt * rate);
      if ((opp.x - f.x) * f.facing > 0) f.x += f.facing * distance;
      if (distance >= share || f.stateTime + dt >= rules.speedDuration ||
          (opp.x - f.x) * f.facing <= 0) {
        f.recentSpeedTimer = 0.35;
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
        if (f.y >= GROUND_Y) spawnDust(f.x, f.y, f.facing, 3);
      }
    }
  }

  function toggleOverdrive(f) {
    const evs = f.def.evolutions || [];
    const maxStage = Math.max(0, evs.length - 1);
    const nextStage = f.stage + 1;
    const nextEv = nextStage <= maxStage ? evs[nextStage] : null;

    if (nextEv && !Combat.isEvolutionLocked(nextEv) && f.energy >= nextEv.energyCost) {
      f.stage = nextStage;
      f.overdrive = f.stage > 0;
      const col = getCols(f);
      const tDur = nextEv.transformDuration || 0.36;
      enterState(f, "transform");
      f.vx = 0;
      f.vy = Math.min(0, f.vy * 0.2);
      f.invulnTimer = nextEv.transformDuration ? Math.min(0.32, tDur * 0.56) : 0.42;
      world.screenFlash = (nextEv.transformFx && nextEv.transformFx.flash) || 0.48;
      world.cam.zoom = Math.max(world.cam.zoom, (nextEv.transformFx && nextEv.transformFx.zoom) || 1.16);
      addShake(nextStage >= 2 ? 18 : 12);
      spawnRing(f.x, f.y - 60, col.secondary, 16, nextStage >= 2 ? 250 : 190, 0.46, nextStage >= 2 ? 16 : 12);
      spawnParticles(f.x, f.y - 60, col.primary, nextStage >= 2 ? 40 : 28, 520);
      spawnText(f.x, f.y - 146, nextEv.name.toUpperCase() + "!", col.secondary, nextStage >= 2 ? 26 : 22);
      const opp = world.fighters[f.slot === 0 ? 1 : 0];
      if (Math.abs(opp.x - f.x) < 190 && Math.abs(opp.y - f.y) < 150 && opp.state !== "ko") {
        opp.vx = Math.sign(opp.x - f.x || f.facing) * (nextStage >= 2 ? 420 : 320);
        opp.vy = -190;
      }
      if (nextEv.transformDuration && (f.def.rig === "emperor_straw" || f.def.rig === "wind_clone" || f.def.rig === "lightning_blade" || f.def.rig === "king_of_hell") && nextStage >= 1) {
        world.afterimages = world.afterimages.filter((img) => img.slot !== f.slot);
      }
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(nextEv.sfx, "overdrive");
        else window.AudioFX.overdrive();
        if (window.AudioFX.playVoice) window.AudioFX.playVoice(f.def, `evolve${nextStage}`);
      }
      return;
    }

    // At max unlocked form: allow transforming smoothly back to Base Form (stage 0) while preserving energy.
    if (f.stage > 0 && (!nextEv || Combat.isEvolutionLocked(nextEv))) {
      f.stage = 0;
      f.overdrive = false;
      f.beamRef = null;
      world.beams = world.beams.filter((b) => b.owner !== f.slot);
      world.projectiles = world.projectiles.filter((p) => !(p.owner === f.slot && (p.style === "tail_rasengan" || p.style === "beast_bomb" || p.style === "tso_orb" || p.style === "amaterasu_arrow" || p.style === "susanoo_wave" || p.style === "amaterasu_wave" || p.style === "water_rasengan" || p.style === "koh_wave_blue" || p.style === "koh_wave_green" || p.style === "koh_wave_purple" || p.style === "pistol_kiss" || p.style === "heart_arrow" || p.style === "mero_beam" || p.style === "itachi_fireball" || p.style === "amaterasu_flame" || p.style === "yasaka_bead" || p.style === "yata_wave")));
      if (f.def.rig === "wind_clone") window.NarutoRig?.resetOrbs?.(f);
      const col = getCols(f);
      enterState(f, "transform");
      f.vx = 0;
      f.vy = Math.min(0, f.vy * 0.2);
      f.invulnTimer = 0.24;
      world.screenFlash = 0.22;
      addShake(6);
      spawnRing(f.x, f.y - 60, col.secondary, 180, 18, 0.34, 8);
      spawnParticles(f.x, f.y - 60, col.primary, 18, 320);
      spawnText(f.x, f.y - 146, "BASE FORM", col.secondary, 20);
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(evs[0]?.sfx, "dash");
        else window.AudioFX.dash();
      }
      return;
    }
  }

  function startSpecial(f, opp, slotIndex = 0) {
    if (isChivalryBlocked(f, opp)) {
      triggerChivalryRefusal(f);
      return;
    }
    const reg = getReg();
    const sp = reg ? reg.getSpecial(f.def, slotIndex, f.stage || 0) : (slotIndex === 0 ? f.def.special : null);
    faceOpponent(f, opp);
    f.energy -= sp.cost;
    f.specialCooldowns[slotIndex] = sp.cooldown ?? rules.specialCooldowns[slotIndex];
    f.strikeBeat = -1;
    f.soundedBeat = -1;
    f.strikeLimit = null;
    f.activeSpecialSlot = slotIndex;
    f.activeSpecialDef = sp;
    f.dashStrikeHit = false;
    enterState(f, "special");
    f.specialFired = false;
    f.vx *= 0.2;
    const col = getCols(f);
    if (sp.vfx && sp.vfx.callout) {
      spawnText(f.x, f.y - 134, sp.name.toUpperCase() + "!", col.secondary, 19);
    }
    if (!world.demo) {
      if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(sp.sfx, "special");
      else window.AudioFX.special();
      if (window.AudioFX.playVoice) window.AudioFX.playVoice(f.def, `special${slotIndex + 1}`);
    }
  }

  function fireSpecial(f) {
    const sp = f.activeSpecialDef || f.def.special;
    if (!sp) return;
    const col = getCols(f);
    const ox = f.x + f.facing * 44;
    const oy = f.y - 72;
    if (sp.type === "field") {
      SpatialField.cast(world,f,world.fighters[f.slot===0?1:0],(x,y)=>{
        spawnRing(x,y,col.primary,10,65,.25,6);
        spawnSparks(x,y,col.secondary,10,360);
      },sp);
      return;
    }
    if (sp.type === "fan") {
      const cnt = sp.count || 3;
      const spread = sp.spread || 0.14;
      for (let i = 0; i < cnt; i++) {
        const ang = (i - (cnt - 1) / 2) * spread;
        world.projectiles.push({
          owner: f.slot,
          kind: "bolt",
          style: sp.vfx?.projStyle || null,
          x: ox,
          y: oy,
          vx: Math.cos(ang) * sp.speed * f.facing,
          vy: Math.sin(ang) * sp.speed,
          radius: sp.radius || 14,
          dmg: sp.dmg,
          kbX: sp.kbX,
          kbY: sp.kbY,
          guardDmg: sp.guardDmg || 10,
          pierce: !!sp.pierce,
          colors: col,
          life: 1.5,
        });
      }
    } else if (sp.type === "boomerang") {
      world.projectiles.push({
        owner: f.slot,
        kind: "boomerang",
        x: ox,
        y: oy,
        vx: sp.speed * f.facing,
        vy: 0,
        dir: f.facing,
        radius: sp.radius || 22,
        dmg: sp.dmg,
        kbX: sp.kbX,
        kbY: sp.kbY,
        guardDmg: sp.guardDmg || 14,
        colors: col,
        life: 1.8,
        hitTimer: 0,
        returning: false,
      });
    } else if (sp.type === "shockwave" || sp.type === "wave") {
      if (sp.vfx?.projStyle === "nine_rasengan") {
        const opp = world.fighters[f.slot === 0 ? 1 : 0];
        const tx = opp ? opp.x : f.x + f.facing * 380;
        const ty = opp ? opp.y - 68 : GROUND_Y - 68;
        const count = sp.count || 9;
        for (let i = 0; i < count; i++) {
          const fanAng = -Math.PI * 0.92 + (i / (count - 1)) * Math.PI * 0.84;
          const rX = f.x + Math.cos(fanAng) * 142 * -f.facing;
          const rY = f.y - 108 + Math.sin(fanAng) * 116;
          const dx = tx - rX;
          const dy = ty - rY;
          const d = Math.hypot(dx, dy) || 1;
          const spd = (sp.speed || 940) * (0.9 + (i % 3) * 0.08);
          world.projectiles.push({
            owner: f.slot,
            kind: "orb",
            style: "tail_rasengan",
            x: rX,
            y: rY,
            vx: (dx / d) * spd,
            vy: (dy / d) * spd,
            radius: 17,
            dmg: Math.round((sp.dmg || 26) * 1.0),
            kbX: sp.kbX || 190,
            kbY: sp.kbY || -120,
            guardDmg: sp.guardDmg || 8,
            heavy: false,
            colors: { primary: "#0ea5e9", secondary: "#ffffff" },
            life: 1.55,
            hitIds: [],
          });
        }
        spawnRing(f.x, f.y - 104, "#38bdf8", 24, 210, 0.36, 9);
        addShake(12);
        return;
      }
      const isKaminari = sp.vfx?.projStyle === "kaminari";
      let pOx = ox, pOy = sp.ground ? GROUND_Y - 26 : oy;
      let pVx = (sp.speed || 760) * f.facing, pVy = 0;
      if (isKaminari) {
        const opp = world.fighters[f.slot === 0 ? 1 : 0];
        pOx = f.x + f.facing * 36;
        pOy = Math.max(120, f.y - 165);
        const tx = opp ? opp.x : pOx + f.facing * 360;
        const ty = opp ? opp.y - 36 : GROUND_Y - 20;
        const dx = (tx - pOx) * f.facing > 40 ? tx - pOx : f.facing * 340;
        const dy = Math.max(140, ty - pOy);
        const dist = Math.hypot(dx, dy) || 1;
        const spd = sp.speed || 980;
        pVx = (dx / dist) * spd;
        pVy = (dy / dist) * spd;
      }
      world.projectiles.push({
        owner: f.slot,
        kind: "wave",
        crossed: sp.pose === "split",
        style: sp.vfx?.projStyle || null,
        x: pOx,
        y: pOy,
        vx: pVx,
        vy: pVy,
        radius: sp.radius || 30,
        dmg: sp.dmg,
        kbX: sp.kbX,
        kbY: sp.kbY,
        guardDmg: sp.guardDmg || 18,
        stoneDuration: sp.stoneDuration || 0,
        heavy: !!sp.heavy,
        pierce: !!sp.pierce,
        colors: col,
        life: isKaminari ? 1.2 : 1.4,
        hitIds: [],
      });
    } else if (sp.type === "dash_strike") {
      if (sp.swapBehind) {
        const opp = world.fighters[f.slot === 0 ? 1 : 0];
        if (opp && opp.state !== "ko") {
          f.x = Math.max(STAGE_LEFT + 28, Math.min(STAGE_RIGHT - 28, opp.x + opp.facing * -78));
          faceOpponent(f, opp);
          spawnRing(f.x, f.y - 60, col.primary, 10, 68, 0.22, 6);
        }
      }
      f.vx = f.facing * (sp.speed || 1080);
      f.invulnTimer = Math.max(f.invulnTimer, 0.22);
      spawnRing(f.x, f.y - 60, col.primary, 12, 86, 0.24, 8);
      spawnSparks(f.x + f.facing * 24, f.y - 66, col.secondary, 10, 460);
    } else if (sp.type === "barrage") {
      const cnt = sp.count || 3;
      for (let i = 0; i < cnt; i++) {
        world.projectiles.push({
          owner: f.slot,
          kind: "bolt",
          x: ox - f.facing * i * 26,
          y: oy + ((i % 2 === 0 ? -1 : 1) * 14),
          vx: (sp.speed || 940) * f.facing,
          vy: 0,
          radius: sp.radius || 14,
          dmg: sp.dmg,
          kbX: sp.kbX,
          kbY: sp.kbY,
          guardDmg: sp.guardDmg || 8,
          pierce: !!sp.pierce,
          colors: col,
          life: 1.4,
        });
      }
    } else {
      world.projectiles.push({
        owner: f.slot,
        kind: "orb",
        x: ox,
        y: oy,
        vx: sp.speed * f.facing,
        vy: 0,
        radius: sp.radius,
        dmg: sp.dmg,
        kbX: sp.kbX,
        kbY: sp.kbY,
        guardDmg: sp.guardDmg || 18,
        heavy: !!sp.heavy,
        pierce: !!sp.pierce,
        colors: col,
        life: 2.0,
        hitIds: [],
      });
    }
    spawnRing(ox, oy, col.secondary, 8, 52, 0.2, 6);
  }

  function startUlt(f, opp) {
    if (isChivalryBlocked(f, opp)) {
      triggerChivalryRefusal(f);
      return;
    }
    const reg = getReg();
    const ult = reg ? reg.getUlt(f.def, f.stage || 0) : f.def.ult;
    faceOpponent(f, opp);
    f.energy -= ult.cost;
    f.ultCooldown = ult.cooldown ?? rules.finalCooldown;
    f.activeUltDef = ult;
    f.strikeLimit = null;
    if (ult.type === "directed_strike" && !world.demo) AudioFX.playRecipe(ult.sfx);
    enterState(f, "ult");
    f.shotChecked = false;
    f.shotReturned = false;
    f.ultFired = false;
    f.vx = 0;
    f.vy = Math.min(0, f.vy * 0.2);
    f.invulnTimer = ult.startup + 0.14;
    const col = getCols(f);
    spawnRing(f.x, f.y - 68, col.primary, 12, 160, 0.35, 10);
    spawnText(f.x, f.y - 146, (ult.name || f.def.ultName).toUpperCase() + "!", col.secondary, 24);
    if (!world.demo && window.AudioFX.playVoice) window.AudioFX.playVoice(f.def, "ult");
  }

  function fireUlt(f, opp) {
    const ult = f.activeUltDef || f.def.ult;
    const col = getCols(f);
    if (ult.type === "directed_strike") return;
    if (ult.type === "beam") {
      const originX = f.x + f.facing * 56;
      const beam = {
        owner: f.slot,
        dir: f.facing,
        originX,
        endX: f.facing > 0 ? STAGE_RIGHT + 180 : STAGE_LEFT - 180,
        y: f.y - 76,
        thickness: ult.thickness,
        colors: col,
        life: ult.duration,
        tickTimer: 0,
        tickInterval: ult.duration / ult.totalTicks,
        tickDmg: ult.tickDmg,
        kbX: ult.kbX,
        kbY: ult.kbY,
      };
      f.beamRef = beam;
      world.beams.push(beam);
      addShake(14);
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(ult.sfx, "beamFire");
        else window.AudioFX.beamFire();
      }
    } else if (ult.type === "blink_pillar") {
      const targetX = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opp.x));
      f.x = Math.max(STAGE_LEFT + 32, Math.min(STAGE_RIGHT - 32, opp.x + opp.facing * -75));
      f.y = Math.min(opp.y, GROUND_Y);
      faceOpponent(f, opp);
      world.effects.push({ kind: "pillar", x: targetX, color: col.primary, width: ult.radius * 1.4, life: 0.48, maxLife: 0.48 });
      spawnRing(targetX, GROUND_Y - 12, col.secondary, 16, ult.radius * 1.5, 0.38, 12);
      spawnParticles(targetX, opp.y - 60, col.secondary, 36, 520);
      addShake(20);
      if (Math.abs(opp.x - targetX) < ult.radius + 32) {
        queueHit(f, opp, ult.dmg, ult.kbX, ult.kbY, 0.11, 45, true);
      }
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(ult.sfx, "nova");
        else window.AudioFX.nova();
      }
    } else if (ult.type === "slash_storm") {
      // Twin advancing cyclone waves + centered ring burst
      const cx = opp.x;
      const cy = opp.y - 64;
      world.effects.push({ kind: "nova", x: cx, y: cy, color: col.primary, radius: ult.radius || 210, life: 0.56, maxLife: 0.56 });
      for (let i = 0; i < 3; i++) {
        spawnRing(cx, cy, i === 1 ? col.secondary : col.primary, 18 + i * 24, (ult.radius || 210) * (0.9 + i * 0.2), 0.36 + i * 0.08, 10);
      }
      spawnSparks(cx, cy, col.secondary, 28, 620);
      addShake(22);
      world.screenFlash = 0.52;
      if (Math.hypot(opp.x - f.x, opp.y - f.y) <= (ult.radius || 240) + 180) {
        queueHit(f, opp, ult.dmg || 225, ult.kbX || 580, ult.kbY || -360, 0.12, 46, true);
      }
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(ult.sfx, "nova");
        else window.AudioFX.nova();
      }
    } else if (ult.type === "nova") {
      world.effects.push({ kind: "nova", x: f.x, y: f.y - 64, color: col.primary, radius: ult.radius, life: 0.56, maxLife: 0.56 });
      spawnRing(f.x, f.y - 64, col.secondary, 20, ult.radius * 1.15, 0.48, 14);
      spawnParticles(f.x, f.y - 64, col.secondary, 44, 560);
      addShake(22);
      world.screenFlash = 0.5;
      const dist = Math.hypot(opp.x - f.x, opp.y - f.y);
      if (dist <= ult.radius + 26) {
        queueHit(f, opp, ult.dmg, ult.kbX, ult.kbY, 0.12, 50, true);
      }
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(ult.sfx, "nova");
        else window.AudioFX.nova();
      }
    }
  }

  function updateAI(f, opp, dt) {
    // Training dummy modes
    if (world.mode === "training" && f.slot === 1) {
      if (world.trainingDummy === "idle") {
        return { left: false, right: false, up: false, down: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false };
      }
      if (world.trainingDummy === "guard") {
        return { left: false, right: false, up: false, down: false, attack: false, block: true, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false };
      }
    }

    const diff = DATA.DIFFICULTIES[world.difficulty] || DATA.DIFFICULTIES.rival;
    const out = { left: false, right: false, up: false, down: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false };
    const dx = opp.x - f.x;
    const dist = Math.abs(dx);
    const dirToOpp = dx > 0 ? 1 : -1;

    // Beam clash mashing
    if (world.clash) {
      const interval = world.difficulty === "apex" ? 0.14 : world.difficulty === "rival" ? 0.2 : 0.28;
      f.clashDelay = (f.clashDelay ?? interval) - dt;
      if (f.clashDelay <= 0) {
        out.attack = true;
        f.clashDelay = interval;
      }
      return out;
    }

    f.clashDelay = null;
    // Roll once per reaction interval instead of flickering guard on every tick.
    const aiUlt = getReg().getUlt(f.def, f.stage);
    const canUlt = eligible(f, opp, "ult");
    const incomingProj = world.projectiles.some((p) => p.owner !== f.slot && Math.abs(p.x - f.x) < 220 && Math.abs(p.y - (f.y - 68)) < 90);
    const incomingBeam = world.beams.some((b) => b.owner !== f.slot && Math.abs(b.y - (f.y - 68)) < 110);
    f.threatDelay = Math.max(0, (f.threatDelay || 0) - dt);
    f.guardHold = Math.max(0, (f.guardHold || 0) - dt);
    if (f.guardHold > 0) {
      out.block = true;
      return out;
    }
    if ((incomingProj || incomingBeam) && f.threatDelay <= 0) {
      f.threatDelay = diff.reactRate;
      if (incomingBeam && canUlt && Math.random() < 0.35 && aiUlt.type === "beam") {
        out.ult = true;
        return out;
      }
      if (Math.random() < diff.blockChance * 1.4) {
        f.guardHold = 0.22;
        out.block = true;
        return out;
      }
    }

    f.aiTimer -= dt;
    if (f.aiTimer <= 0) {
      f.aiTimer = diff.reactRate * (0.65 + Math.random() * 0.75);
      const r = Math.random();
      const available = f.def.specials.map((_, i) => i).filter(i => eligible(f, opp, Combat.slots[i]));
      const aiNextEv = f.def.evolutions?.[f.stage + 1];
      if (aiNextEv && !Combat.isEvolutionLocked(aiNextEv) && eligible(f, opp, "overdrive") && r < .14 * diff.aggression) {
        out.overdrive = true;
        return out;
      }
      const plan=f.def.traits?.combatPlan;
      const planned=plan ? available.filter(i=>{
        const m=getReg().getSpecial(f.def,i,f.stage), band=plan.bands[i];
        return band && dist>=band[0] && dist<=band[1] &&
          (m.type!=="field" || !world.fields?.some(z=>z.owner===f.slot) ||
            (m.type==="field" && world.fields.some(z=>z.owner===f.slot && !z.mode && SpatialField.contains(z,f) && SpatialField.contains(z,opp))));
      }) : [];
      if (canUlt && r < diff.ultChance * 0.32 && (dist < 420 || f.def.ult.type === "beam" || f.def.ult.type === "blink_pillar")) {
        f.aiAction = "ult";
      } else if (plan && planned.length && r < .48) {
        f.aiSlot=planned[Math.floor(Math.random()*planned.length)];f.aiAction="special";
      } else if (dist > 290 && f.energy < 50 && r < diff.chargeWill) {
        f.aiAction = "charge";
      } else if (f.def.elastic && dist > 105 && dist < 410 && r < .6 &&
                 available.some(i => getReg().getSpecial(f.def,i,f.stage).reach >= dist)) {
        const choices = available.filter(i => getReg().getSpecial(f.def,i,f.stage).reach >= dist);
        f.aiSlot = choices.includes(1) && opp.y < f.y-24 ? 1 : choices[Math.floor(Math.random()*choices.length)];
        f.aiAction = "special";
      } else if (!plan && !f.def.elastic && dist > 220 && available.length && r < 0.45) {
        f.aiSlot = available[Math.floor(Math.random() * available.length)];
        f.aiAction = "special";
      } else if (dist < 110 && opp.state === "attack" && r < diff.blockChance) {
        f.aiAction = r < diff.blockChance * .35 && eligible(f, opp, "dash") ? "dodge" : "block";
      } else if (plan && dist < plan.spacing*.7 && r < .45) {
        f.aiAction="retreat";
      } else if (dist < 115) {
        f.aiAction = r < diff.aggression ? "combo" : "retreat";
      } else {
        f.aiAction = r < diff.dashChance ? "dash_in" : "approach";
      }
    }

    if (f.aiAction === "approach") {
      if (dirToOpp > 0) out.right = true;
      else out.left = true;
      if (dist > 160 && dist < 320 && Math.random() < 0.025) out.up = true;
    } else if (f.aiAction === "dodge") {
      out.left = dirToOpp > 0;
      out.right = !out.left;
      out.dash = true;
      f.aiAction = "approach";
    } else if (f.aiAction === "dash_in") {
      if (eligible(f, opp, "speed")) out.speed = true;
      else out.dash = true;
      f.aiAction = "combo";
    } else if (f.aiAction === "combo") {
      if (dist > 95) {
        if (dirToOpp > 0) out.right = true;
        else out.left = true;
      }
      if (dist < 120 && Math.random() < diff.comboFollow) {
        if (Math.random() < (f.def.normals?.aiHeavy ?? .24)) out.heavy = true;
        else out.attack = true;
      }
    } else if (f.aiAction === "special") {
      const pick = f.aiSlot;
      if (pick === 1) out.special2 = true;
      else if (pick === 2) out.special3 = true;
      else out.special = true;
      f.aiAction = "approach";
    } else if (f.aiAction === "ult") {
      out.ult = true;
      f.aiAction = "approach";
    } else if (f.aiAction === "charge") {
      out.charge = dist > 230;
    } else if (f.aiAction === "block") {
      out.block = true;
    } else if (f.aiAction === "retreat") {
      if (dirToOpp > 0) out.left = true;
      else out.right = true;
    }

    return out;
  }

  function updateFighter(f, opp, inp, edge, dt) {
    f.stateTime += dt;
    f.dashCooldown = Math.max(0, f.dashCooldown - dt);
    f.speedCooldown = Math.max(0, f.speedCooldown - dt);
    f.recentSpeedTimer = Math.max(0, (f.recentSpeedTimer || 0) - dt);
    f.recentDashTimer = Math.max(0, (f.recentDashTimer || 0) - dt);
    if (f.state !== "hitstun") f.normalPressure = 0;
    if (f.specialCooldowns) {
      for (let ci = 0; ci < f.specialCooldowns.length; ci++) {
        if (f.specialCooldowns[ci] > 0) f.specialCooldowns[ci] = Math.max(0, f.specialCooldowns[ci] - dt);
      }
    }
    if (f.ultCooldown > 0) f.ultCooldown = Math.max(0, f.ultCooldown - dt);
    f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    f.flashTimer = Math.max(0, f.flashTimer - dt);
    f.hpGhost += (f.hp - f.hpGhost) * Math.min(1, dt * 6);

    if (f.comboTimer > 0) {
      f.comboTimer -= dt;
      if (f.comboTimer <= 0) {
        f.comboCount = 0;
        f.comboDamage = 0;
      }
    }

    if (f.chivalryTimer > 0) f.chivalryTimer = Math.max(0, f.chivalryTimer - dt);
    if (f.blushTimer > 0) f.blushTimer = Math.max(0, f.blushTimer - dt);
    // Petrification (STONE) state: completely freezes fighter until stone shatters into grey pebbles!
    if (f.state === "stone") {
      f.vx = 0;
      f.vy = 0;
      f.stoneTimer = Math.max(0, (f.stoneTimer || 0) - dt);
      if (f.stoneTimer <= 0) {
        spawnParticles(f.x, f.y - 68, "#94a3b8", 16, 260, false);
        spawnRing(f.x, f.y - 68, "#cbd5e1", 12, 86, 0.28, 6);
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
      return;
    }
    if (f.state === "block") {
      f.guard = Math.max(0, f.guard - dt * rules.guardDrain);
      if (!f.guard) guardBreak(f);
    } else if (f.state !== "guardbreak") {
      f.guard = Math.min(f.maxGuard, f.guard + dt * rules.guardRegen);
    }

    // Check the displayed EN threshold before charging this frame's upkeep.
    const upkeep = f.stage && world.mode !== "training" ? dt * (getEvo(f)?.drainRate ?? 7.5) : 0;
    if (world.mode === "training" && f.slot === 0) {
      f.energy = Math.min(f.maxEnergy, f.energy + dt * 25);
      f.hp = f.maxHp;
    }
    if (world.demo) {
      f.energy = Math.min(f.maxEnergy, f.energy + dt * 11);
    }

    const active = world.phase === "fighting";

    // Body afterimages globally disabled for ALL fighters and ALL forms (speed sparks & Sky Walk rings kept).
    if (f.state === "speed" || (f.state === "dash" && f.invulnTimer > 0)) {
      if ((f.state === "dash" || f.state === "speed") && Math.random() < 0.65) {
        world.effects.push({ kind: "spark", x: f.x - f.facing * 20, y: f.y - 40 - Math.random() * 52, vx: -f.facing * 320, vy: 0, len: 26, color: f.def.colors.secondary, life: 0.14, maxLife: 0.14 });
        if (f.def.rig === "black_leg" && f.state === "speed") {
          spawnRing(f.x - f.facing * 18, f.y - 16, "#f8fafc", 8, 28, 0.2, 3);
        }
      }
    }

    if (active && !world.clash) {
      for (const action of actionOrder) {
        if (!edge[action] || !eligible(f, opp, action)) continue;
        const press = guardPress[f.slot ? "p2" : "p1"];
        if (press) press.used = true;
        if (action === "overdrive") toggleOverdrive(f);
        else if (action === "dash") startDash(f, inp);
        else if (action === "speed") startSpeed(f, opp);
        else if (action === "ult") startUlt(f, opp);
        else if (action === "attack" || action === "heavy") startAttack(f, opp, action);
        else startSpecial(f, opp, Combat.slots.indexOf(action));
        break;
      }
    }

    if (upkeep > 0) {
      f.energy = Math.max(0, f.energy - upkeep);
      if (!f.energy) {
        f.stage = 0;
        f.overdrive = false;
      }
    }

    // State-specific logic
    if (f.state === "attack") {
      const m = f.activeMove;
      f.vx *= Math.pow(0.06, dt);
      if (f.stateTime >= m.startup + m.active + m.recovery) {
        if (f.comboBuffer) {
          let ctx = null;
          const ctxMap = f.def.normals?.contextual;
          const evOv = getEvo(f)?.moveOverrides;
          const hasCtx = (k) => {
            if (evOv?.[k]) return true;
            const b = ctxMap?.[k];
            return !!b && (f.stage || 0) >= (b.minStage ?? 0) && (f.stage || 0) <= (b.maxStage ?? 99);
          };
          if (f.normalKind === "attack" && f.comboStep === 1 && f.comboBuffer === "heavy" && hasCtx("comboHeavy")) {
            ctx = "comboHeavy";
          } else if (f.normalKind === "attack" && f.comboStep === 0 && f.comboBuffer === "heavy" && hasCtx("singleHitHeavy")) {
            ctx = "singleHitHeavy";
          }
          f.comboStep += 1;
          beginComboStep(f, f.comboBuffer, ctx);
        } else {
          enterState(f, f.y < GROUND_Y ? "fall" : "idle");
        }
      }
    } else if (f.state === "speed") {
      f.vx = 0; // approach() owns horizontal motion.
    } else if (f.state === "dash") {
      if (f.stateTime >= f.def.stats.dashDuration) f.vx = 0;
      if (f.stateTime >= f.def.stats.dashDuration + rules.dodgeRecovery) {
        f.recentDashTimer = 0.38;
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "transform") {
      f.vx *= Math.pow(0.02, dt);
      if (f.stateTime >= (getEvo(f)?.transformDuration || 0.36)) {
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "special") {
      const sp = f.activeSpecialDef || f.def.special;
      if (sp.type === "dash_strike" && f.specialFired) {
        f.vx *= Math.pow(0.18, dt);
        if (!f.dashStrikeHit && Math.hypot(opp.x - f.x, opp.y - f.y) < (sp.reach || 104)) {
          f.dashStrikeHit = true;
          queueHit(f, opp, sp.dmg, sp.kbX, sp.kbY, 0.07, sp.guardDmg || 18, !!sp.heavy);
          if (f.def.rig === "red_saber") {
            spawnRing(opp.x, opp.y - 68, "#ff2244", 12, 86, 0.24, 6);
            spawnParticles(opp.x, opp.y - 68, "#ff2244", 14, 340, false);
            world.effects.push({ kind: "spark", x: opp.x - f.facing * 26, y: opp.y - 96, vx: f.facing * 140, vy: 210, len: 52, color: "#ff2244", life: 0.24, maxLife: 0.24 });
            world.effects.push({ kind: "spark", x: opp.x - f.facing * 22, y: opp.y - 92, vx: f.facing * 140, vy: 210, len: 42, color: "#ffe08d", life: 0.18, maxLife: 0.18 });
          }
        }
      } else if ((f.def.rig === "king_of_hell" || f.def.rig === "black_leg") && sp.type === "blade_arc" && sp.step > 0 && f.specialFired) {
        // Real forward lunge velocity so forward-advancing strikes physically dash toward/through target!
        f.vx *= Math.pow(0.42, dt);
      } else {
        f.vx *= Math.pow(0.05, dt);
      }
      if (!f.specialFired && f.stateTime >= sp.startup) {
        f.specialFired = true;
        if (sp.step) f.vx = f.facing * sp.step;
        else if ((f.def.rig === "king_of_hell" || f.def.rig === "black_leg") && sp.type === "blade_arc") f.vx = f.facing * 380;
        if (!["blade_arc","stretch"].includes(sp.type)) fireSpecial(f);
      }
      if (f.stateTime >= sp.startup + (["blade_arc","stretch"].includes(sp.type) ? sp.active : 0) + sp.recovery) {
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "ult") {
      const ult = f.activeUltDef || f.def.ult;
      if ((f.def.rig === "king_of_hell" || (f.def.rig === "black_leg" && f.stage >= 1)) && !world.shot && f.stateTime < (ult.startup || 0.48)) {
        f.vx = f.facing * 420;
      } else {
        f.vx *= Math.pow(0.04, dt);
      }
      if (!f.ultFired && f.stateTime >= ult.startup) {
        f.ultFired = true;
        fireUlt(f, opp);
      }
      const total = ult.startup + ult.duration + ult.recovery;
      if (!world.clash && f.stateTime >= total) {
        f.beamRef = null;
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "hitstun" || f.state === "guardbreak") {
      f.vx *= Math.pow(0.18, dt);
      if (f.stateTime >= f.hitstunDuration) {
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "ko" || f.state === "victory") {
      f.vx *= Math.pow(0.25, dt);
    } else if (active && !world.clash) {
      // Controllable states
      if (inp.block && eligible(f, opp, "block")) {
        faceOpponent(f, opp);
        f.vx *= Math.exp(-24 * dt);
        enterState(f, "block");
      } else if (inp.charge && eligible(f, opp, "charge")) {
        faceOpponent(f, opp);
        f.vx *= Math.exp(-32 * dt);
        enterState(f, "charge");
        f.energy = Math.min(f.maxEnergy, f.energy + dt * rules.charge * f.def.stats.energyGainMul);
        f.chargeTick += dt;
        if (f.chargeTick >= 0.14) {
          f.chargeTick = 0;
          spawnParticles(f.x + (Math.random() - 0.5) * 44, f.y - 12, f.def.colors.secondary, 2, 160);
          if (f.def.rig === "emperor_straw" && f.stage === 2) {
            f.chargeBeat = ((f.chargeBeat || 0) + 1) % 3;
            if (f.chargeBeat === 0) {
              // Drums of Liberation heartbeat ring + slight rhythmic energy pulse
              f.energy = Math.min(f.maxEnergy, f.energy + 1.5);
              spawnRing(f.x, f.y - 68, "#fff9d6", 14, 96, 0.34, 4);
              spawnRing(f.x, f.y - 68, "#fde047", 8, 66, 0.28, 3);
            }
          }
          if (f.def.rig === "wind_clone" && f.stage === 2) {
            f.chargeBeat = ((f.chargeBeat || 0) + 1) % 3;
            if (f.chargeBeat === 0) {
              spawnRing(f.x, f.y - 96, "#ff7700", 22, 138, 0.34, 6);
              addShake(2.5);
            }
          }
          if (f.def.rig === "lightning_blade" && f.stage === 1) {
            f.chargeBeat = ((f.chargeBeat || 0) + 1) % 3;
            if (f.chargeBeat === 0) {
              spawnParticles(f.x + (Math.random() - 0.5) * 60, f.y - 36, "#4c1d95", 3, 210);
              spawnSparks(f.x + (Math.random() - 0.5) * 48, f.y - 68, "#f8fafc", 4, 340);
            }
          }
          if (!world.demo) AudioFX.playRecipe(f.def.sounds?.charge, "chargePulse");
        }
      } else {
        const ev = getEvo(f);
        const spdMul = (ev && ev.statMul && ev.statMul.speed) || (f.overdrive ? 1.18 : 1.0);
        const moveSpeed = f.def.stats.speed * spdMul;
        let dir = 0;
        if (inp.left) dir -= 1;
        if (inp.right) dir += 1;
        if (!f.isAI && f.slot === 0 && !inp.left && !inp.right) dir = stickX;
        if (dir !== 0) {
          f.vx = dir * moveSpeed;
          f.facing = Math.sign(dir);
        } else {
          // Brake quickly on the floor, retain a little more momentum in the air.
          f.vx *= Math.exp(-(f.y >= GROUND_Y ? 32 : 12) * dt);
          if (Math.abs(f.vx) < 8) {
            f.vx = 0;
            faceOpponent(f, opp);
          }
        }
        if (edge.up && f.jumpsLeft > 0) {
          f.vy = -f.def.stats.jumpVel;
          f.jumpsLeft -= 1;
          spawnRing(f.x, f.y - 4, f.def.colors.secondary, 6, 36, 0.18, 4);
          spawnDust(f.x, f.y, 0, 5);
          if (!world.demo) window.AudioFX.jump();
        }
        if (inp.down && f.y < GROUND_Y) {
          f.vy = Math.max(f.vy, 680);
        }

        if (f.y >= GROUND_Y - 2 && Math.abs(f.vx) > 180 && Math.random() < 0.28) {
          spawnDust(f.x, GROUND_Y, Math.sign(f.vx), 1);
          if (f.def.rig === "wind_clone" && f.stage === 2) {
            addShake(1.6);
            spawnParticles(f.x, GROUND_Y - 6, "#ff8800", 2, 160);
          }
        }

        if (f.y < GROUND_Y - 1) enterState(f, f.vy < 0 ? "jump" : "fall");
        else if (Math.abs(f.vx) > 25) enterState(f, "run");
        else enterState(f, "idle");
      }
    } else {
      f.vx *= Math.pow(0.01, dt);
      if (f.state !== "victory" && f.state !== "ko") enterState(f, "idle");
    }

    // Integrate physics
    const hovering = f.state === "ult" && f.y < GROUND_Y;
    if (!hovering) {
      f.vy += GRAVITY * dt;
    }
    f.x += f.vx * dt;
    f.y += f.vy * dt;

    // Ground clamp
    if (f.y >= GROUND_Y) {
      if (f.vy > 480 && (f.state === "hitstun" || f.state === "ko")) {
        spawnRing(f.x, GROUND_Y, f.def.colors.primary, 12, 68, 0.24, 6);
        spawnDust(f.x, GROUND_Y, 0, 7);
        addShake(7);
      } else if (f.vy > 280) {
        spawnDust(f.x, GROUND_Y, 0, 4);
        if (f.def.rig === "emperor_straw" && f.stage === 2 && world.rubberWaves) {
          if (world.rubberWaves.length >= 6) world.rubberWaves.shift();
          world.rubberWaves.push({ x: f.x, life: 0.42, maxLife: 0.42, amp: 14 });
        }
      }
      f.y = GROUND_Y;
      f.vy = 0;
      f.jumpsLeft = 2;
    }
    // Ceiling & Stage bounds
    if (f.y < 140) { f.y = 140; f.vy = Math.max(0, f.vy); }
    f.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, f.x));
  }

  // Test melee against both final positions, independent of player update order.
  function checkMelee(f, opp) {
    if (f.state === "special" && ["blade_arc","stretch"].includes(f.activeSpecialDef?.type)) {
      const m = f.activeSpecialDef;
      const sample = Techniques.sample(m, f.stateTime);
      if (sample.beat !== f.strikeBeat) f.strikeLimit = null;
      if (m.hits > 1 && sample.live && f.soundedBeat !== sample.beat) {
        f.soundedBeat = sample.beat;
        if (!world.demo) AudioFX.playRecipe(f.def.sounds?.pulse);
      }
      if (!sample.live || sample.beat === f.strikeBeat) return;
      const dx = (opp.x - f.x) * f.facing;
      const dist = m.radial ? Math.abs(dx) : dx;
      if ((!m.radial && dx < 0) || dist > sample.x + 14 || Math.abs(opp.y - 68 - f.y - sample.height) > m.tolerance) return;
      f.strikeBeat = sample.beat;
      f.strikeLimit = dist;
      const last = sample.beat === m.hits - 1;
      queueHit(f, opp, m.dmg, last ? m.kbX : 38, last ? m.kbY : -35, m.hitstop, m.guardDmg, last && m.heavy);
      return;
    }
    if (f.state !== "attack") return;
    const m = f.activeMove;
    if (m.hits > 1 && window.FighterRigs?.usesTipSampling(f.def)) {
      const sample = Techniques.sample(m, f.stateTime);
      if (sample.beat !== f.strikeBeat) f.strikeLimit = null;
      if (sample.live && f.soundedBeat !== sample.beat) {
        f.soundedBeat = sample.beat;
        if (!world.demo) AudioFX.playRecipe(m.impact || f.def.sounds?.pulse);
      }
      if (!sample.live || sample.beat === f.strikeBeat) return;
      const dx = (opp.x - f.x) * f.facing;
      if (dx >= 0 && dx <= sample.x + 14 && Math.abs(opp.y - 68 - f.y - sample.height) <= (m.tolerance || 68)) {
        f.strikeBeat = sample.beat;
        f.strikeLimit = dx;
        const last = sample.beat === m.hits - 1;
        queueHit(f, opp, last ? (m.finalDmg || m.dmg) : m.dmg, last ? m.kbX : 34, last ? m.kbY : -32, m.hitstop, m.guardDmg, last && !!m.heavy, true);
      }
      return;
    }
    if (f.moveHitDone) return;
    if (f.stateTime < m.startup || f.stateTime > m.startup + m.active) return;
    if (m.pose && window.FighterRigs?.usesTipSampling(f.def)) {
      const sample = Techniques.sample(m, f.stateTime);
      const dx = (opp.x - f.x) * f.facing;
      if (dx >= 0 && dx <= sample.x + 14 && Math.abs(opp.y - 68 - f.y - sample.height) <= 65) {
        f.strikeLimit = dx;
        f.moveHitDone = true;
        queueHit(f, opp, m.dmg, m.kbX, m.kbY, m.hitstop, m.guardDmg, !!m.heavy, true);
      }
      return;
    }
    const hitX = f.x + f.facing * m.reach * 0.65;
    const hitY = f.y + m.hitY;
    if (Math.abs(opp.x - hitX) < m.reach * 0.62 + 26 && Math.abs(opp.y - 60 - hitY) < 72) {
      f.moveHitDone = true;
      queueHit(f, opp, m.dmg, m.kbX, m.kbY, m.hitstop, m.guardDmg, !!m.heavy, true);
    }
  }

  function updateProjectiles(dt) {
    for (let i = world.projectiles.length - 1; i >= 0; i--) {
      const p = world.projectiles[i];
      p.life -= dt;
      if (p.kind === "boomerang") {
        p.hitTimer = Math.max(0, p.hitTimer - dt);
        if (p.life < 1.0) p.returning = true;
        if (p.returning) {
          const owner = world.fighters[p.owner];
          const dx = owner.x - p.x;
          const dy = (owner.y - 68) - p.y;
          const d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * 2400 * dt;
          p.vy += (dy / d) * 2400 * dt;
          const spd = Math.hypot(p.vx, p.vy);
          if (spd > 920) { p.vx = (p.vx / spd) * 920; p.vy = (p.vy / spd) * 920; }
          if (d < 36) { world.projectiles.splice(i, 1); continue; }
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (Math.random() < 0.6) {
        world.particles.push({
          x: p.x,
          y: p.y,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          r: 2.5 + Math.random() * 2.5,
          color: p.colors.primary,
          life: 0.18,
          maxLife: 0.18,
          glow: true,
        });
      }

      const opp = world.fighters[p.owner === 0 ? 1 : 0];
      const hitDist = Math.hypot(p.x - opp.x, p.y - (opp.y - 68));
      const alreadyHit = Array.isArray(p.hitIds) && p.hitIds.includes(opp.slot);
      if (hitDist < p.radius + 32 && (p.kind !== "boomerang" || p.hitTimer <= 0) && !alreadyHit) {
        const attacker = world.fighters[p.owner];
        if (isChivalryBlocked(attacker, opp)) {
          if (p.pierce) {
            p.hitIds = p.hitIds || [];
            p.hitIds.push(opp.slot);
          }
          continue;
        }
        queueHit(attacker, opp, p.dmg, p.kbX, p.kbY, p.heavy ? 0.08 : 0.045, p.guardDmg, !!p.heavy);
        if (p.stoneDuration > 0) applyStone(opp, p.stoneDuration);
        if (p.style === "wind_disc") {
          world.effects.push({ kind: "wind_vortex", x: p.x, y: p.y, radius: 112, color: "#38bdf8", life: 0.46, maxLife: 0.46 });
          spawnRing(p.x, p.y, "#e0f7ff", 14, 138, 0.34, 8);
          spawnRing(p.x, p.y, "#38bdf8", 22, 104, 0.28, 5);
          spawnParticles(p.x, p.y, "#bae6fd", 14, 420);
        } else if (p.style === "water_rasengan") {
          spawnRing(p.x, p.y, "#67e8f9", 14, 108, 0.34, 7);
          spawnParticles(p.x, p.y, "#bae6fd", 14, 380, true);
        } else if (p.style === "tso_orb") {
          spawnRing(p.x, p.y, "#ff8c1a", 10, 74, 0.28, 8);
          spawnParticles(p.x, p.y, "#18141c", 10, 300, false);
        } else if (p.style === "amaterasu_arrow" || p.style === "amaterasu_wave") {
          spawnRing(p.x, p.y, "#9333ea", 16, 128, 0.36, 9);
          spawnRing(p.x, p.y, "#09090d", 10, 88, 0.3, 8);
          spawnParticles(p.x, p.y, "#09090d", 18, 360, false);
          spawnParticles(p.x, p.y, "#c084fc", 12, 420, true);
          addShake(12);
        } else if (p.style === "susanoo_wave") {
          spawnRing(p.x, p.y, "#c084fc", 14, 96, 0.3, 7);
          spawnSparks(p.x, p.y, "#f3e8ff", 10, 420);
        }
        if (p.kind === "boomerang") {
          p.hitTimer = 0.4;
        } else if (p.pierce) {
          if (!Array.isArray(p.hitIds)) p.hitIds = [];
          p.hitIds.push(opp.slot);
        } else {
          world.projectiles.splice(i, 1);
          continue;
        }
      }

      if (p.style === "beast_bomb" && p.y >= GROUND_Y - 24) {
        spawnRing(p.x, GROUND_Y - 10, "#ff5500", 16, 138, 0.36, 10);
        spawnRing(p.x, GROUND_Y - 10, "#fff3b0", 10, 88, 0.28, 6);
        spawnParticles(p.x, GROUND_Y - 12, "#ff8800", 22, 460);
        addShake(14);
        world.projectiles.splice(i, 1);
        continue;
      }
      if (p.style === "kaminari" && p.y >= GROUND_Y - 8) {
        spawnRing(p.x, GROUND_Y - 6, "#bae6fd", 14, 118, 0.32, 7);
        spawnRing(p.x, GROUND_Y - 6, "#fef08a", 8, 76, 0.26, 4);
        spawnSparks(p.x, GROUND_Y - 12, "#e0f7ff", 14, 480);
        if (world.decals) {
          if (world.decals.length >= 8) world.decals.shift();
          world.decals.push({ x: p.x, r: 42, color: "#38bdf8", life: 4.5, maxLife: 4.5 });
        }
        world.projectiles.splice(i, 1);
        continue;
      }
      if (p.life <= 0 || p.x < STAGE_LEFT - 140 || p.x > STAGE_RIGHT + 140) {
        if (p.style === "wind_disc" && p.life <= 0) {
          world.effects.push({ kind: "wind_vortex", x: p.x, y: p.y, radius: 88, color: "#38bdf8", life: 0.36, maxLife: 0.36 });
        }
        world.projectiles.splice(i, 1);
      }
    }
  }

  function updateBeams(dt, edge1, edge2) {
    // Check head-on beam clash!
    if (world.beams.length >= 2 && !world.clash) {
      const b0 = world.beams[0];
      const b1 = world.beams[1];
      if (b0.owner !== b1.owner && b0.dir !== b1.dir && Math.abs(b0.y - b1.y) < 120) {
        world.clash = {
          p1Power: 50,
          timer: 4.5,
          x: (b0.originX + b1.originX) * 0.5,
          y: (b0.y + b1.y) * 0.5,
        };
        if (callbacks.onClashStart) callbacks.onClashStart();
      }
    }

    if (world.clash) {
      const c = world.clash;
      c.timer -= dt;
      if (edge1.attack || edge1.heavy || edge1.special || edge1.ult) {
        c.p1Power += 6.5;
        spawnParticles(c.x, c.y, world.fighters[0].def.colors.secondary, 4, 300);
        window.AudioFX.clashPulse();
      }
      if (edge2.attack || edge2.heavy || edge2.special || edge2.ult) {
        c.p1Power -= 6.5;
        spawnParticles(c.x, c.y, world.fighters[1].def.colors.secondary, 4, 300);
        window.AudioFX.clashPulse();
      }
      // AI already presses attack through updateAI, just like a human opponent.
      c.p1Power = Math.max(0, Math.min(100, c.p1Power));
      const [p1, p2] = world.fighters;
      c.x = p1.x + (p2.x - p1.x) * (c.p1Power / 100);
      addShake(9);

      for (const b of world.beams) {
        b.endX = c.x;
        b.life = Math.max(b.life, 0.35);
      }

      if (callbacks.onClashUpdate) callbacks.onClashUpdate(c.p1Power);

      if (c.p1Power >= 100 || c.p1Power <= 0 || c.timer <= 0) {
        const winner = c.p1Power >= 50 ? p1 : p2;
        const loser = winner === p1 ? p2 : p1;
        // The losing beam's startup immunity must not swallow the clash result.
        loser.invulnTimer = 0;
        queueHit(winner, loser, 240, 720, -340, 0.14, 60, true);
        spawnRing(c.x, c.y, winner.def.colors.secondary, 22, 260, 0.55, 16);
        spawnSparks(c.x, c.y, "#fff7cc", 24, 640);
        world.screenFlash = 0.7;
        addShake(24);
        p1.beamRef = null;
        p2.beamRef = null;
        if (winner.state === "ult") enterState(winner, winner.y < GROUND_Y ? "fall" : "idle");
        world.beams = [];
        world.clash = null;
        if (callbacks.onClashEnd) callbacks.onClashEnd();
        if (!world.demo) window.AudioFX.nova();
      }
      return;
    }

    for (let i = world.beams.length - 1; i >= 0; i--) {
      const b = world.beams[i];
      const owner = world.fighters[b.owner];
      if (owner && owner.beamRef === b) {
        const isKurama = owner.def.rig === "wind_clone" && owner.stage === 2;
        b.originX = owner.x + owner.facing * (isKurama ? 88 : 56);
        b.y = owner.y - (isKurama ? 92 : 76);
        b.dir = owner.facing;
      }
      b.life -= dt;
      b.tickTimer -= dt;
      const opp = world.fighters[b.owner === 0 ? 1 : 0];
      const inPath = (b.dir > 0 && opp.x >= b.originX - 10) || (b.dir < 0 && opp.x <= b.originX + 10);
      const yHit = Math.abs((opp.y - 68) - b.y) < b.thickness * 0.7 + 44;

      if (inPath && yHit) {
        b.endX = opp.x;
        if (Math.random() < 0.65) {
          spawnSparks(b.endX, b.y, b.colors.beamOuter, 2, 380);
        }
        if (b.tickTimer <= 0) {
          b.tickTimer = b.tickInterval;
          queueHit(owner, opp, b.tickDmg, b.kbX * 0.25, b.kbY * 0.25, 0.02, 8, false);
        }
      } else {
        b.endX = b.dir > 0 ? STAGE_RIGHT + 180 : STAGE_LEFT - 180;
      }

      if (b.life <= 0) {
        if (owner && owner.beamRef === b) owner.beamRef = null;
        world.beams.splice(i, 1);
      }
    }
  }

  function updateVFX(dt) {
    for (const ap of world.ambient) {
      ap.x += ap.vx * dt;
      ap.y += ap.vy * dt;
      if (ap.y < -10) ap.y = GROUND_Y - 10;
      if (ap.y > GROUND_Y) ap.y = 0;
      if (ap.x < 0) ap.x = WORLD_WIDTH;
      if (ap.x > WORLD_WIDTH) ap.x = 0;
    }

    for (let i = world.particles.length - 1; i >= 0; i--) {
      const pt = world.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 380 * dt;
      if (pt.life <= 0) world.particles.splice(i, 1);
    }

    for (let i = world.effects.length - 1; i >= 0; i--) {
      const fx = world.effects[i];
      fx.life -= dt;
      if (fx.kind === "text") fx.y += fx.vy * dt;
      if (fx.kind === "spark") {
        fx.x += fx.vx * dt;
        fx.y += fx.vy * dt;
        fx.vx *= Math.pow(0.08, dt);
        fx.vy *= Math.pow(0.08, dt);
      }
      if (fx.life <= 0) world.effects.splice(i, 1);
    }

    for (let i = world.afterimages.length - 1; i >= 0; i--) {
      const img = world.afterimages[i];
      img.alpha -= dt * 2.4;
      if (img.alpha <= 0) world.afterimages.splice(i, 1);
    }
    if (world.decals) {
      for (let i = world.decals.length - 1; i >= 0; i--) {
        world.decals[i].life -= dt;
        if (world.decals[i].life <= 0) world.decals.splice(i, 1);
      }
    }
    if (world.rubberWaves) {
      for (let i = world.rubberWaves.length - 1; i >= 0; i--) {
        world.rubberWaves[i].life -= dt;
        if (world.rubberWaves[i].life <= 0) world.rubberWaves.splice(i, 1);
      }
    }
    const nikaActive = world.fighters.some((ft) => ft.def.rig === "emperor_straw" && ft.stage === 2);
    const nikaTarget = nikaActive ? 1 : 0;
    world.nikaAlpha = (world.nikaAlpha || 0) + (nikaTarget - (world.nikaAlpha || 0)) * Math.min(1, dt * 3.2);
    // 15-second Tsukuyomi special environment timer & smooth fade!
    if ((world.tsukuyomiTimer || 0) > 0) world.tsukuyomiTimer = Math.max(0, world.tsukuyomiTimer - dt);
    const tsuTarget = (world.tsukuyomiTimer || 0) > 0 ? 1 : 0;
    world.tsukuyomiAlpha = (world.tsukuyomiAlpha || 0) + (tsuTarget - (world.tsukuyomiAlpha || 0)) * Math.min(1, dt * 3.5);

    world.screenFlash = Math.max(0, world.screenFlash - dt * 2.4);
  }

  function updateCamera(dt) {
    const [p1, p2] = world.fighters;
    const midX = (p1.x + p2.x) * 0.5;
    const midY = Math.min(410, (p1.y + p2.y) * 0.5 - 110);
    const dist = Math.abs(p1.x - p2.x);
    const baseZoom = world.clash ? 1.18 : Math.max(0.95, Math.min(1.22, 1.24 - dist / 1650));
    const kuramaActive = world.fighters.some((ft) => ((ft.def.rig === "wind_clone" || ft.def.rig === "lightning_blade") && ft.stage === 2) || (ft.def.rig === "crimson_crow" && ft.stage === 1));
    const targetZoom = world.clash ? baseZoom : (kuramaActive ? Math.min(baseZoom, 0.84) : baseZoom);

    world.cam.x += (Math.max(430, Math.min(850, midX)) - world.cam.x) * Math.min(1, dt * 6);
    world.cam.y += (midY - world.cam.y) * Math.min(1, dt * 6);
    world.cam.zoom += (targetZoom - world.cam.zoom) * Math.min(1, dt * 5);

    if (world.cam.shake > 0.2) {
      world.cam.shakeX = (Math.random() - 0.5) * world.cam.shake * 2;
      world.cam.shakeY = (Math.random() - 0.5) * world.cam.shake * 2;
      world.cam.shake *= Math.pow(0.002, dt);
    } else {
      world.cam.shake = 0;
      world.cam.shakeX = 0;
      world.cam.shakeY = 0;
    }
  }

  function finishMatch(winner, loser) {
    enterState(winner, "victory");
    world.phase = "match_over";
    if (!world.demo) AudioFX.playRecipe(winner.def.sounds?.victory, "victory");
    if (callbacks.onMatchEnd) {
      callbacks.onMatchEnd({
        winner,
        loser,
        mode: world.mode,
        elapsed: Math.round((performance.now() - world.matchStartTime) / 1000),
        arcadeIndex: world.arcadeIndex,
        arcadeTotal: world.arcadeOpponents.length,
      });
    }
  }

  function resolveShotImpact(actor, target, m) {
    if (isChivalryBlocked(actor, target)) return;
    applyDamage(actor, target, m.dmg, m.kbX, m.kbY, m.hitstop, m.guardDmg, true);
    if (m.stoneDuration > 0) applyStone(target, m.stoneDuration);
    if (m.tsukuyomi) world.tsukuyomiTimer = 15.0; // Exact 15-second Tsukuyomi Sky arena override!
    if (m.groundCrack && world.decals) {
      if (world.decals.length >= 8) world.decals.shift();
      world.decals.push({ x: target.x, r: m.groundBounce ? 82 : 58, color: m.groundBounce ? "#ffffff" : "#ff2442", life: 5.5, maxLife: 5.5, crack: true });
      spawnDust(target.x, GROUND_Y, actor.facing, m.groundBounce ? 14 : 9);
    }
    if (m.groundBounce && world.rubberWaves) {
      if (world.rubberWaves.length >= 6) world.rubberWaves.shift();
      world.rubberWaves.push({ x: target.x, life: 0.78, maxLife: 0.78, amp: 34 });
      spawnRing(target.x, GROUND_Y - 8, "#ffffff", 22, 230, 0.5, 10);
    }
    if (m.id === "doffy_ult") {
      world.fields ||= [];
      world.fields.push({
        owner: actor.slot,
        x: target.x,
        y: target.y - 60,
        radius: 165,
        life: 2.2,
        maxLife: 2.2,
        mode: "cage",
        pulse: 0,
        damage: 12,
        color: "#f4a8d2",
      });
    }
  }

  function handleRoundOutcome() {
    if (world.teams) {
      for (const s of [0, 1]) {
        const team = world.teams[s];
        const cur = world.fighters[s];
        const alt = team.members[1 - team.activeIdx];
        if (cur.hp <= 0 && alt && alt.hp > 0) tagSwitch(s, "ko");
      }
    }
    if (world.fighters[0].hp <= 0 && world.fighters[1].hp <= 0) { endRound(null, null); return true; }
    if (world.fighters[0].hp <= 0) { endRound(world.fighters[1], world.fighters[0]); return true; }
    if (world.fighters[1].hp <= 0) { endRound(world.fighters[0], world.fighters[1]); return true; }
    return false;
  }

  function confirmShot(actor, target) {
    const m = actor.activeUltDef;
    if (actor.state !== "ult" || !actor.ultFired || m?.type !== "directed_strike" || actor.shotChecked) return;
    actor.shotChecked = true;
    const dx = (target.x - actor.x) * actor.facing;
    if (world.shot || world.clash || dx < 0 || dx > m.reach ||
        Math.abs(target.y - actor.y) > m.tolerance) return;
    if (target.invulnTimer > 0) { avoided(target); return; }
    actor.strikeLimit = dx;
    if (target.state === "block") {
      applyDamage(actor, target, m.dmg, m.kbX, m.kbY, m.hitstop, m.guardDmg, true);
      return;
    }
    if (!specialEffectEnabled) {
      const col = getCols(actor);
      actor.shotReturned = true;
      resolveShotImpact(actor, target, m);
      if (m.cinematic?.style === "bajrang") {
        world.effects.push({
          kind: "bajrang_drop",
          x: target.x,
          y: GROUND_Y,
          life: 0.78,
          maxLife: 0.78,
        });
      }
      if (!world.demo && m.cinematic?.swing) AudioFX.playRecipe(m.cinematic.swing);
      spawnRing(target.x, target.y - 68, col.secondary, 16, 175, 0.38, 12);
      spawnSparks(target.x, target.y - 68, col.primary, 22, 580);
      spawnParticles(target.x, target.y - 68, col.secondary, 26, 520);
      world.screenFlash = Math.max(world.screenFlash, 0.34);
      world.cam.zoom = Math.max(world.cam.zoom, 1.18);
      addShake(18);
      return;
    }
    clearInputs();
    Techniques.start(world, actor, target, m);
  }

  function step(dt) {
    if (!world || world.paused || world.phase === "match_over") return;

    if (world.shot) {
      Techniques.tick(world, resolveShotImpact);
      if (!world.shot) {
        clearInputs();
        const [a, b] = world.fighters;
        for (const f of [a, b]) {
          if (f.state === "ult" && f.activeUltDef?.cinematic) f.shotReturned = true;
        }
        handleRoundOutcome();
      }
      return;
    }
    if (world.hitstop > 0) {
      world.hitstop = Math.max(0, world.hitstop - dt);
      updateCamera(dt * 0.25);
      return;
    }

    if (world.slowMoTimer > 0) {
      world.slowMoTimer = Math.max(0, world.slowMoTimer - dt);
      if (world.slowMoTimer <= 0) world.timeScale = 1;
      else world.timeScale = 0.28 + (1 - world.slowMoTimer / 0.62) * 0.72;
      dt *= world.timeScale;
    }
    if (world.demo && world.demoSwapTimer > 0) {
      world.demoSwapTimer -= dt;
      if (world.demoSwapTimer <= 0) {
        pickRandomDemo();
        return;
      }
    }
    world.time += dt;
    // Intro / KO / Round flow
    if (!world.demo) {
      if (world.phase === "intro") {
        world.phaseTimer -= dt;
        if (world.phaseTimer <= 0) {
          world.phase = "fighting";
          if (callbacks.onBanner) callbacks.onBanner("FIGHT!", "", 0.65);
        }
      } else if (world.phase === "fighting" && world.mode !== "training") {
        world.timer = Math.max(0, world.timer - dt);
        if (world.timer <= 0) {
          const [p1, p2] = world.fighters;
          if (p1.hp === p2.hp) endRound(null, null);
          else if (p1.hp > p2.hp) endRound(p1, p2);
          else endRound(p2, p1);
        }
      } else if (world.phase === "ko") {
        world.phaseTimer -= dt;
        if (world.phaseTimer <= 0) {
          const [p1, p2] = world.fighters;
          if (p1.roundsWon >= DATA.ROUNDS_TO_WIN) {
            finishMatch(p1, p2);
          } else if (p2.roundsWon >= DATA.ROUNDS_TO_WIN) {
            finishMatch(p2, p1);
          } else {
            world.round += 1;
            resetRound(true);
          }
        }
      }
    }

    if (world.phase === "match_over") return;
    const [p1, p2] = world.fighters;
    world.inputTick++;
    callbacks.onInputTick?.(world.inputTick);
    contacts.length = 0;
    const raw1 = p1.isAI ? updateAI(p1, p2, dt) : inputState.p1;
    const raw2 = p2.isAI ? updateAI(p2, p1, dt) : inputState.p2;
    const edge1 = consumeInputs("p1", p1, raw1);
    const edge2 = consumeInputs("p2", p2, raw2);

    updateFighter(p1, p2, raw1, edge1, dt);
    updateFighter(p2, p1, raw2, edge2, dt);
    approach(p1, p2, dt);
    for (const f of world.fighters) window.FighterRigs?.advance(f, dt);

    // Prevent exact body overlap on the ground
    const dx = p2.x - p1.x;
    if (Math.abs(dx) < 38 && Math.abs(p1.y - p2.y) < 70 && p1.state !== "dash" && p2.state !== "dash") {
      const push = (38 - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      const left = dir > 0 ? p1 : p2;
      const right = dir > 0 ? p2 : p1;
      left.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 60, left.x - push));
      right.x = left.x + 38;
    }

    checkMelee(p1, p2);
    checkMelee(p2, p1);
    SpatialField.tick(world,dt,(a,b,dmg)=>queueHit(a,b,dmg,35,-25,.035,8,false));
    updateProjectiles(dt);
    updateBeams(dt, edge1, edge2);
    if (world.phase === "fighting") {
      for (const hit of contacts) applyDamage(...hit);
      if (!handleRoundOutcome()) {
        confirmShot(world.fighters[0], world.fighters[1]);
        confirmShot(world.fighters[1], world.fighters[0]);
        if (!world.shot) handleRoundOutcome();
      }
    }
    if (world.teams) {
      for (const t of world.teams) t.tagCd = Math.max(0, t.tagCd - dt);
    }
    updateVFX(dt);
    updateCamera(dt);
  }

  function loop(ts) {
    // Cap catch-up after a stalled or backgrounded frame. Never advance on pause.
    const elapsed = lastTs === null ? 0 : Math.max(0, (ts - lastTs) / 1000);
    lastTs = ts;
    accumulator += Math.min(0.1, elapsed);
    let stepped = false;
    while (accumulator + 1e-9 >= STEP) {
      accumulator -= STEP;
      step(STEP);
      stepped = true;
    }
    if (stepped && world && !world.paused) callbacks.onHudUpdate?.(world);
    if (world && ctx && canvas) {
      window.Renderer.renderWorld(ctx, window.innerWidth, window.innerHeight, world);
    }
    if (callbacks.onTick) callbacks.onTick(ts / 1000);
    rafId = requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Held state belongs to each physical source. A short tap must outlive its keyup.
  const buffered = new Set(["attack","heavy","speed",...Combat.slots,"ult","dash","overdrive","up"]);
  function setAction(action, isDown, side = "p1", source = "direct", cancelled = false) {
    const target = inputState[side];
    if (!target || !Object.hasOwn(target, action) || world?.shot) return false;
    const held = sources[side];
    if (!held.has(action)) held.set(action, new Set());
    const keys = held.get(action);
    if (isDown && !keys.has(source)) {
      if (action === "block" && !keys.size && world?.phase === "fighting") {
        guardPress[side] = { tick: world.inputTick, used: false };
      }
      if (action === "dash" && guardPress[side]) guardPress[side].used = true;
      keys.add(source);
      if (buffered.has(action) && world && !world.paused && !world.demo && (side === "p1" || world.mode === "versus" || (world.mode === "tag" && !world.fighters[1]?.isAI)) &&
          (world.phase === "fighting" || (world.phase === "intro" && world.phaseTimer <= 0.12))) {
        const queue = pending[side];
        if (queue.length < 8) queue.push({ action, source, expires: world.inputTick + rules.bufferTicks });
      }
    } else if (!isDown && keys.delete(source)) {
      if (cancelled) pending[side] = pending[side].filter(t => t.source !== source);
      if (action === "block" && !keys.size) {
        const press = guardPress[side];
        guardPress[side] = null;
        if (!cancelled && press && !press.used && world.inputTick - press.tick <= rules.tapTicks) {
          setAction("dash", true, side, "tap");
          setAction("dash", false, side, "tap");
        }
      }
    }
    target[action] = keys.size > 0;
    return true;
  }

  function consumeInputs(side, f, raw) {
    const edge = {};
    if (f.isAI) {
      for (const k of Object.keys(raw)) edge[k] = raw[k] && !pressed[side][k];
      pressed[side] = { ...raw };
      return edge;
    }
    if (world.phase !== "fighting") return edge;
    const queue = pending[side];
    for (let i = queue.length - 1; i >= 0; i--) {
      const tap = queue[i];
      // Let a deliberate follow-up survive travel, but never carry it through a hit.
      if ((f.state === "speed" || f.state === "dash") && (tap.action === "attack" || tap.action === "heavy")) {
        tap.expires = world.inputTick + 1;
      }
      if (tap.expires < world.inputTick) queue.splice(i, 1);
    }
    if (world.clash) {
      const tap = queue.shift();
      if (tap) edge[tap.action] = true;
      return edge;
    }
    const opp = world.fighters[1 - f.slot];
    const index = queue.findIndex(({ action }) =>
      !(action === "up" && (raw.block || raw.charge)) && eligible(f, opp, action));
    if (index >= 0) edge[queue.splice(index, 1)[0].action] = true;
    return edge;
  }

  const keys1 = {
    KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down",
    KeyQ: "charge", KeyE: "block", ShiftLeft: "dash", ShiftRight: "dash",
    KeyR: "special", KeyC: "special2", Space: "special3", KeyF: "ult", KeyT: "overdrive",
    KeyZ: "attack", KeyX: "heavy", KeyB: "speed",
  };
  const keys2 = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    KeyJ: "attack", KeyH: "heavy", Comma: "speed", KeyK: "block", KeyL: "dash", KeyU: "charge",
    KeyI: "special", KeyY: "special2", KeyN: "special3", KeyO: "ult", KeyP: "overdrive",
  };
  function tagSwitch(slot, reason = "manual") {
    if (!world || !world.teams || world.phase !== "fighting" || world.shot || world.clash) return false;
    const team = world.teams[slot];
    const outgoing = team.members[team.activeIdx];
    const nextIdx = 1 - team.activeIdx;
    const incoming = team.members[nextIdx];
    if (!incoming || incoming.hp <= 0) return false;
    if (reason === "manual" && team.tagCd > 0) return false;
    const opp = world.fighters[1 - slot];
    incoming.x = Math.max(STAGE_LEFT + 32, Math.min(STAGE_RIGHT - 32, outgoing.x + (reason === "ko" ? -outgoing.facing * 42 : 0)));
    incoming.y = GROUND_Y;
    incoming.vx = incoming.facing * 240;
    incoming.vy = 0;
    incoming.facing = opp && opp.x >= incoming.x ? 1 : -1;
    incoming.energy = Math.max(incoming.energy, Math.min(60, Math.round(outgoing.energy * 0.55 + 20)));
    incoming.roundsWon = outgoing.roundsWon;
    incoming.totalDamageDealt = outgoing.totalDamageDealt;
    incoming.maxComboHit = outgoing.maxComboHit;
    incoming.state = "idle";
    incoming.stateTime = 0;
    incoming.invulnTimer = reason === "ko" ? 0.72 : 0.45;
    incoming.specialCooldowns = [0, 0, 0];
    incoming.ultCooldown = 0;
    incoming.beamRef = null;
    team.activeIdx = nextIdx;
    team.tagCd = 8.0;
    world.fighters[slot] = incoming;
    clearInputs();
    spawnRing(incoming.x, incoming.y - 60, incoming.def.colors.primary, 16, 128, 0.34, 10);
    spawnParticles(incoming.x, incoming.y - 60, incoming.def.colors.secondary, 18, 420);
    spawnText(incoming.x, incoming.y - 142, reason === "ko" ? "PARTNER IN!" : "TAG IN!", incoming.def.colors.secondary, 22);
    if (!world.demo) AudioFX.overdrive();
    return true;
  }

  function pickRandomDemo() {
    clearInputs();
    const ids = DATA.FIGHTERS.map((f) => f.id);
    const i1 = Math.floor(Math.random() * ids.length);
    let i2 = Math.floor(Math.random() * ids.length);
    if (i2 === i1) i2 = (i1 + 1) % ids.length;
    const arena = DATA.ARENAS[Math.floor(Math.random() * DATA.ARENAS.length)] || DATA.ARENAS[0];
    world = createWorld({ p1Id: ids[i1], p2Id: ids[i2], arenaId: arena.id, mode: "quick", demo: true, difficulty: "apex" });
  }

  function mapKey(code, isDown) {
    if (isDown && world?.mode === "tag" && world?.phase === "fighting") {
      if (code === "KeyV") { tagSwitch(0, "manual"); return; }
      if (code === "KeyM") { tagSwitch(1, "manual"); return; }
    }
    const singleArrow = code.startsWith("Arrow") && world?.mode !== "versus" &&
      !(world?.mode === "tag" && !world.fighters[1].isAI);
    if (keys1[code] || singleArrow) setAction(keys1[code] || keys2[code], isDown, "p1", code);
    else if (keys2[code]) setAction(keys2[code], isDown, "p2", code);
  }

  return {
    init(canvasEl, cbs) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      callbacks = cbs || {};
      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("blur", clearInputs);
      lastTs = null;
      rafId = requestAnimationFrame(loop);
    },
    startDemo() {
      pickRandomDemo();
    },
    tagSwitch(slot = 0) {
      return tagSwitch(slot, "manual");
    },
    startMatch(opts) {
      clearInputs();
      world = createWorld(opts);
      const [p1, p2] = world.fighters;
      if (callbacks.onBanner) callbacks.onBanner(`ROUND 1`, `${p1.def.name} VS ${p2.def.name}`, 1.15);
      window.AudioFX.roundStart();
    },
    restartMatch() {
      if (!world) return;
      clearInputs();
      world.round = 1;
      world.matchStartTime = performance.now();
      world.paused = false;
      resetRound(false);
    },
    setPaused(flag) {
      clearInputs();
      accumulator = 0;
      lastTs = null;
      if (world) world.paused = !!flag;
    },
    setDummyMode(m) {
      if (world) world.trainingDummy = m;
    },
    setSpecialEffect(flag) {
      specialEffectEnabled = !!flag;
    },
    getSpecialEffect() {
      return specialEffectEnabled;
    },
    setInputKey(code, isDown) {
      mapKey(code, isDown);
    },
    setStickX(value) {
      stickX = Math.max(-1, Math.min(1, value));
    },
    setAction(action, isDown, side = "p1", source, cancelled = false) {
      return setAction(action, isDown, side, source, cancelled);
    },
    clearInputs() {
      clearInputs();
    },
    getWorld: () => world,
    stop() {
      cancelAnimationFrame(rafId);
    },
  };
})();
