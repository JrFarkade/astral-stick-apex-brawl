// Core fighting game simulation engine: state machine, hitboxes, beams, clashes, AI, modes
window.GameEngine = (() => {
  const DATA = window.GAME_DATA;
  const { WORLD_WIDTH, WORLD_HEIGHT, GROUND_Y, STAGE_LEFT, STAGE_RIGHT } = DATA;
  const GRAVITY = 1750;

  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let lastTs = 0;
  let callbacks = {};

  const inputState = {
    p1: { left: false, right: false, up: false, down: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false },
    p2: { left: false, right: false, up: false, down: false, attack: false, block: false, dash: false, charge: false, special: false, special2: false, special3: false, ult: false, overdrive: false },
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
    };
  }

  function makeAmbient(arena) {
    const arr = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * GROUND_Y,
        vx: (Math.random() - 0.5) * 18,
        vy: arena.ambient === "embers" ? -20 - Math.random() * 28 : arena.ambient === "sparks" ? 30 + Math.random() * 40 : -6 + Math.random() * 12,
        r: 1.5 + Math.random() * 2.8,
        alpha: 0.25 + Math.random() * 0.55,
        color: arena.accent,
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

    return {
      mode,
      demo: isDemo,
      difficulty: opts.difficulty || "rival",
      paused: false,
      phase: isDemo ? "fighting" : "intro",
      phaseTimer: isDemo ? 0 : 1.25,
      round: 1,
      timer: DATA.ROUND_TIME,
      time: 0,
      hitstop: 0,
      screenFlash: 0,
      arena,
      fighters: [
        makeFighter(p1Def, 0, 360, 1, isDemo),
        makeFighter(p2Def, 1, 920, -1, isDemo || mode !== "versus"),
      ],
      projectiles: [],
      beams: [],
      clash: null,
      particles: [],
      effects: [],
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
    for (const side of ["p1", "p2"]) {
      for (const k of Object.keys(inputState[side])) inputState[side][k] = false;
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

  function canAct(f) {
    return f.state === "idle" || f.state === "run" || f.state === "jump" || f.state === "fall" || f.state === "block" || f.state === "charge";
  }

  function resetRound(keepScore = true) {
    const [p1, p2] = world.fighters;
    const wins1 = keepScore ? p1.roundsWon : 0;
    const wins2 = keepScore ? p2.roundsWon : 0;
    const dmg1 = keepScore ? p1.totalDamageDealt : 0;
    const dmg2 = keepScore ? p2.totalDamageDealt : 0;
    const mc1 = keepScore ? p1.maxComboHit : 0;
    const mc2 = keepScore ? p2.maxComboHit : 0;

    world.fighters[0] = makeFighter(p1.def, 0, 360, 1, p1.isAI);
    world.fighters[1] = makeFighter(p2.def, 1, 920, -1, p2.isAI);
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

    world.projectiles = [];
    world.beams = [];
    world.clash = null;
    world.particles = [];
    world.effects = [];
    world.afterimages = [];
    world.timer = DATA.ROUND_TIME;
    world.phase = "intro";
    world.phaseTimer = 1.25;
    world.hitstop = 0;
    world.screenFlash = 0;

    if (callbacks.onBanner) callbacks.onBanner(`ROUND ${world.round}`, `${p1.def.name} VS ${p2.def.name}`, 1.15);
    window.AudioFX.roundStart();
  }

  function applyDamage(attacker, defender, amount, kbX, kbY, hitstop, guardDmg, heavy = false) {
    if (defender.state === "ko" || defender.invulnTimer > 0) return false;

    const ev = getEvo(attacker);
    const atkMul = (ev && ev.statMul && ev.statMul.atk) || (attacker.overdrive ? 1.22 : 1.0);
    const dmgScale = attacker.def.stats.attackMul * atkMul;
    const rawDmg = Math.round(amount * dmgScale);

    // Check guard & Perfect Block (Parry!)
    const blocking = defender.state === "block" && (defender.x - attacker.x) * defender.facing < 0;
    if (blocking) {
      // Parry window: first 0.17s of raising block against non-beam hits
      if (defender.stateTime < 0.17 && !attacker.beamRef) {
        defender.energy = Math.min(defender.maxEnergy, defender.energy + 15);
        defender.flashTimer = 0.08;
        attacker.vx = -attacker.facing * 240;
        if (attacker.state === "attack") {
          enterState(attacker, "hitstun");
          attacker.hitstunDuration = 0.34;
        }
        world.hitstop = Math.max(world.hitstop, 0.09);
        world.screenFlash = 0.28;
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
      spawnSparks(defender.x + defender.facing * 22, defender.y - 68, defender.def.colors.secondary, 5, 300);
      spawnText(defender.x, defender.y - 118, "BLOCKED", "#93c5fd", 17);
      if (!world.demo) window.AudioFX.block();

      if (defender.guard <= 0) {
        defender.guard = defender.maxGuard * 0.5;
        enterState(defender, "guardbreak");
        defender.hitstunDuration = 0.72;
        spawnRing(defender.x, defender.y - 66, "#ff476e", 16, 120, 0.35, 10);
        spawnText(defender.x, defender.y - 138, "GUARD BREAK!", "#ff476e", 22);
        addShake(12);
        if (!world.demo) window.AudioFX.guardBreak();
      }
      return true;
    }

    // Apply clean hit
    const isTrainingDummy = world.mode === "training" && defender.slot === 1;
    defender.hp = Math.max(isTrainingDummy ? 1 : 0, defender.hp - rawDmg);
    defender.flashTimer = 0.1;

    // Data-driven overdrive armor trait (e.g. Titan's Iron Core)
    const hasArmor = !!(defender.def.traits && defender.def.traits.overdriveArmor);
    const armor = hasArmor && defender.overdrive && !heavy && defender.state === "attack";
    if (!armor) {
      enterState(defender, "hitstun");
      defender.hitstunDuration = heavy ? 0.48 : 0.28;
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

    world.hitstop = Math.max(world.hitstop, hitstop || (heavy ? 0.08 : 0.04));
    addShake(heavy ? 14 : 6);
    spawnParticles(defender.x, defender.y - 68, aCol.secondary, heavy ? 22 : 10, heavy ? 460 : 280);
    spawnSparks(defender.x, defender.y - 68, aCol.secondary, heavy ? 16 : 8, heavy ? 560 : 380);
    spawnRing(defender.x, defender.y - 68, aCol.primary, 10, heavy ? 95 : 54, 0.22, heavy ? 8 : 4);
    spawnText(defender.x + (Math.random() - 0.5) * 26, defender.y - 110, `${rawDmg}`, heavy ? "#ffd166" : "#ffffff", heavy ? 28 : 20);
    if (!world.demo) window.AudioFX.hit(heavy);

    // KO check
    if (defender.hp <= 0 && !isTrainingDummy) {
      if (world.demo) {
        defender.hp = defender.maxHp;
      } else {
        triggerKO(attacker, defender);
      }
    }
    return true;
  }

  function triggerKO(winner, loser) {
    enterState(loser, "ko");
    loser.vx = -loser.facing * 420;
    loser.vy = -340;
    winner.roundsWon += 1;
    world.beams = [];
    world.clash = null;
    world.phase = "ko";
    world.phaseTimer = 2.0;
    world.screenFlash = 0.85;
    addShake(22);
    spawnRing(loser.x, loser.y - 60, "#ffd166", 20, 220, 0.55, 14);
    spawnParticles(loser.x, loser.y - 60, winner.def.colors.secondary, 36, 520);
    if (callbacks.onBanner) callbacks.onBanner("K.O.!", `${winner.def.name} takes the round`, 1.8);
    window.AudioFX.ko();
  }

  function startAttack(f, opp) {
    if (f.state === "attack") {
      // Generous combo buffering from frame 0
      if (f.comboStep < f.def.combo.length - 1) f.comboBuffer = true;
      return;
    }
    if (!canAct(f)) return;
    faceOpponent(f, opp);
    f.comboStep = 0;
    beginComboStep(f);
  }

  function beginComboStep(f) {
    const move = f.def.combo[f.comboStep] || f.def.combo[0];
    enterState(f, "attack");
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
  }

  function startDash(f, inp) {
    if (f.dashCooldown > 0) return;
    if (!canAct(f) && f.state !== "attack") return;
    let dx = 0;
    if (inp.left) dx -= 1;
    if (inp.right) dx += 1;
    if (dx === 0) dx = f.facing;
    f.facing = dx;
    const ev = getEvo(f);
    const col = getCols(f);
    const dashMul = (ev && ev.statMul && ev.statMul.dash) || (f.overdrive ? 1.18 : 1.0);
    enterState(f, "dash");
    f.vx = dx * f.def.stats.dashSpeed * dashMul;
    f.vy = Math.min(0, f.vy * 0.2);
    f.invulnTimer = f.def.stats.dashDuration + 0.04;
    const ovrCd = (f.def.traits && f.def.traits.overdriveDashCooldown) || 0.38;
    f.dashCooldown = f.overdrive ? ovrCd : 0.42;
    spawnRing(f.x, f.y - 54, col.primary, 10, 56, 0.22, 5);
    if (f.y >= GROUND_Y - 4) spawnDust(f.x, GROUND_Y, dx, 6);
    if (!world.demo) window.AudioFX.dash();
  }

  function toggleOverdrive(f) {
    if (!canAct(f)) return;
    const evs = f.def.evolutions || [];
    const maxStage = Math.max(0, evs.length - 1);
    const nextStage = f.stage + 1;
    const nextEv = nextStage <= maxStage ? evs[nextStage] : null;

    if (nextEv && f.energy >= nextEv.energyCost) {
      f.stage = nextStage;
      f.overdrive = f.stage > 0;
      const col = getCols(f);
      enterState(f, "transform");
      f.vx = 0;
      f.vy = Math.min(0, f.vy * 0.2);
      f.invulnTimer = 0.42;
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
      if (!world.demo) {
        if (window.AudioFX.playRecipe) window.AudioFX.playRecipe(nextEv.sfx, "overdrive");
        else window.AudioFX.overdrive();
        if (window.AudioFX.playVoice) window.AudioFX.playVoice(f.def, `evolve${nextStage}`);
      }
      return;
    }

    if (f.stage > 0) {
      f.stage = 0;
      f.overdrive = false;
      spawnText(f.x, f.y - 130, "BASE FORM", "#cbd5e1", 16);
    }
  }

  function startSpecial(f, opp, slotIndex = 0) {
    const reg = getReg();
    const sp = reg ? reg.getSpecial(f.def, slotIndex, f.stage || 0) : (slotIndex === 0 ? f.def.special : null);
    if (!sp || f.energy < sp.cost) return;
    if (f.specialCooldowns && f.specialCooldowns[slotIndex] > 0) return;
    if (!canAct(f) && f.state !== "attack") return;
    faceOpponent(f, opp);
    f.energy -= sp.cost;
    const defaultCds = [0.6, 1.4, 2.8];
    if (f.specialCooldowns) f.specialCooldowns[slotIndex] = sp.cooldown ?? defaultCds[slotIndex] ?? 1.0;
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
    if (sp.type === "fan") {
      const cnt = sp.count || 3;
      const spread = sp.spread || 0.14;
      for (let i = 0; i < cnt; i++) {
        const ang = (i - (cnt - 1) / 2) * spread;
        world.projectiles.push({
          owner: f.slot,
          kind: "bolt",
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
      world.projectiles.push({
        owner: f.slot,
        kind: "wave",
        x: ox,
        y: sp.ground ? GROUND_Y - 26 : oy,
        vx: (sp.speed || 760) * f.facing,
        vy: 0,
        radius: sp.radius || 30,
        dmg: sp.dmg,
        kbX: sp.kbX,
        kbY: sp.kbY,
        guardDmg: sp.guardDmg || 18,
        heavy: !!sp.heavy,
        pierce: !!sp.pierce,
        colors: col,
        life: 1.4,
        hitIds: [],
      });
    } else if (sp.type === "dash_strike") {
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
    const reg = getReg();
    const ult = reg ? reg.getUlt(f.def, f.stage || 0) : f.def.ult;
    if (!ult || f.energy < ult.cost) return;
    if ((f.ultCooldown || 0) > 0) return;
    if (!canAct(f) && f.state !== "attack") return;
    faceOpponent(f, opp);
    f.energy -= ult.cost;
    f.ultCooldown = ult.cooldown ?? 5.0;
    f.activeUltDef = ult;
    enterState(f, "ult");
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
        applyDamage(f, opp, ult.dmg, ult.kbX, ult.kbY, 0.11, 45, true);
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
        applyDamage(f, opp, ult.dmg || 225, ult.kbX || 580, ult.kbY || -360, 0.12, 46, true);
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
        applyDamage(f, opp, ult.dmg, ult.kbX, ult.kbY, 0.12, 50, true);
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
      if (Math.random() < (world.difficulty === "apex" ? 0.34 : world.difficulty === "rival" ? 0.22 : 0.14)) {
        out.attack = true;
      }
      return out;
    }

    // Immediate defensive reaction against incoming projectiles/beams
    const incomingProj = world.projectiles.some((p) => p.owner !== f.slot && Math.abs(p.x - f.x) < 220 && Math.abs(p.y - (f.y - 68)) < 90);
    const incomingBeam = world.beams.some((b) => b.owner !== f.slot && Math.abs(b.y - (f.y - 68)) < 110);
    if ((incomingProj || incomingBeam) && Math.random() < diff.blockChance * 1.4) {
      if (incomingBeam && f.energy >= 65 && Math.random() < 0.35 && f.def.ult.type === "beam") {
        out.ult = true;
      } else {
        out.block = true;
      }
      return out;
    }

    f.aiTimer -= dt;
    if (f.aiTimer <= 0) {
      f.aiTimer = diff.reactRate * (0.65 + Math.random() * 0.75);
      const r = Math.random();
      const ultCost = (f.def.ult && f.def.ult.cost) || 80;
      const sp1Cost = (f.def.specials && f.def.specials[0] && f.def.specials[0].cost) || 20;
      if (f.energy >= 50 && !f.overdrive && r < 0.14 * diff.aggression) {
        out.overdrive = true;
      }
      if (f.energy >= ultCost && (f.ultCooldown || 0) <= 0 && r < diff.ultChance * 0.32 && (dist < 420 || f.def.ult.type === "beam" || f.def.ult.type === "blink_pillar")) {
        f.aiAction = "ult";
      } else if (dist > 290 && f.energy < 50 && r < diff.chargeWill) {
        f.aiAction = "charge";
      } else if (dist > 220 && f.energy >= sp1Cost && r < 0.45) {
        f.aiAction = "special";
      } else if (dist < 110 && opp.state === "attack" && r < diff.blockChance) {
        f.aiAction = "block";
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
    } else if (f.aiAction === "dash_in") {
      if (dirToOpp > 0) out.right = true;
      else out.left = true;
      out.dash = true;
      f.aiAction = "combo";
    } else if (f.aiAction === "combo") {
      if (dist > 95) {
        if (dirToOpp > 0) out.right = true;
        else out.left = true;
      }
      if (dist < 120 && Math.random() < diff.comboFollow) out.attack = true;
    } else if (f.aiAction === "special") {
      const spCount = (f.def.specials && f.def.specials.length) || 1;
      const pick = Math.floor(Math.random() * spCount);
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

    if (f.state !== "block") {
      f.guard = Math.min(f.maxGuard, f.guard + dt * 11);
    }

    if (f.stage > 0 && world.mode !== "training") {
      const ev = getEvo(f);
      const drain = (ev && ev.drainRate) || 7.5;
      f.energy -= dt * drain;
      if (f.energy <= 0) {
        f.energy = 0;
        f.stage = 0;
        f.overdrive = false;
      }
    }
    if (world.mode === "training" && f.slot === 0) {
      f.energy = Math.min(f.maxEnergy, f.energy + dt * 25);
      f.hp = f.maxHp;
    }
    if (world.demo) {
      f.energy = Math.min(f.maxEnergy, f.energy + dt * 11);
    }

    const active = world.phase === "fighting";

    // Dash afterimages
    if (f.state === "dash" || (f.overdrive && Math.abs(f.vx) > 360 && Math.random() < 0.35)) {
      world.afterimages.push({
        def: f.def,
        slot: f.slot,
        x: f.x,
        y: f.y,
        facing: f.facing,
        state: f.state,
        pose: window.Renderer.getPose(f, world.time),
        alpha: 0.42,
      });
    }

    if (active && !world.clash) {
      if (edge.overdrive) toggleOverdrive(f);
      if (edge.dash) startDash(f, inp);
      if (edge.ult) startUlt(f, opp);
      if (edge.special) startSpecial(f, opp, 0);
      if (edge.special2) startSpecial(f, opp, 1);
      if (edge.special3) startSpecial(f, opp, 2);
      if (edge.attack) startAttack(f, opp);
    }

    // State-specific logic
    if (f.state === "attack") {
      const m = f.activeMove;
      f.vx *= Math.pow(0.06, dt);
      if (!f.moveHitDone && f.stateTime >= m.startup && f.stateTime <= m.startup + m.active) {
        const hitX = f.x + f.facing * (m.reach * 0.65);
        const hitY = f.y + m.hitY;
        const dx = Math.abs(opp.x - hitX);
        const dy = Math.abs((opp.y - 60) - hitY);
        if (dx < m.reach * 0.62 + 26 && dy < 72) {
          f.moveHitDone = true;
          applyDamage(f, opp, m.dmg, m.kbX, m.kbY, m.hitstop, m.guardDmg, !!m.heavy);
        }
      }
      if (f.stateTime >= m.startup + m.active + m.recovery) {
        if (f.comboBuffer && f.comboStep < f.def.combo.length - 1) {
          f.comboStep += 1;
          beginComboStep(f);
        } else {
          enterState(f, f.y < GROUND_Y ? "fall" : "idle");
        }
      }
    } else if (f.state === "dash") {
      if (f.stateTime >= f.def.stats.dashDuration) {
        f.vx *= 0.45;
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "transform") {
      f.vx *= Math.pow(0.02, dt);
      if (f.stateTime >= 0.36) {
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "special") {
      const sp = f.activeSpecialDef || f.def.special;
      if (sp.type === "dash_strike" && f.specialFired) {
        f.vx *= Math.pow(0.18, dt);
        if (!f.dashStrikeHit && Math.hypot(opp.x - f.x, opp.y - f.y) < (sp.reach || 104)) {
          f.dashStrikeHit = true;
          applyDamage(f, opp, sp.dmg, sp.kbX, sp.kbY, 0.07, sp.guardDmg || 18, !!sp.heavy);
        }
      } else {
        f.vx *= Math.pow(0.05, dt);
      }
      if (!f.specialFired && f.stateTime >= sp.startup) {
        f.specialFired = true;
        fireSpecial(f);
      }
      if (f.stateTime >= sp.startup + sp.recovery) {
        enterState(f, f.y < GROUND_Y ? "fall" : "idle");
      }
    } else if (f.state === "ult") {
      const ult = f.activeUltDef || f.def.ult;
      f.vx *= Math.pow(0.04, dt);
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
      if (inp.block && f.y >= GROUND_Y - 2) {
        faceOpponent(f, opp);
        f.vx *= Math.pow(0.02, dt);
        enterState(f, "block");
      } else if (inp.charge && f.y >= GROUND_Y - 2) {
        faceOpponent(f, opp);
        f.vx *= Math.pow(0.02, dt);
        enterState(f, "charge");
        f.energy = Math.min(f.maxEnergy, f.energy + dt * 32 * f.def.stats.energyGainMul);
        f.chargeTick += dt;
        if (f.chargeTick >= 0.14) {
          f.chargeTick = 0;
          spawnParticles(f.x + (Math.random() - 0.5) * 44, f.y - 12, f.def.colors.secondary, 2, 160);
          if (!world.demo) window.AudioFX.chargePulse();
        }
      } else {
        const ev = getEvo(f);
        const spdMul = (ev && ev.statMul && ev.statMul.speed) || (f.overdrive ? 1.18 : 1.0);
        const moveSpeed = f.def.stats.speed * spdMul;
        let dir = 0;
        if (inp.left) dir -= 1;
        if (inp.right) dir += 1;
        if (dir !== 0) {
          f.vx = dir * moveSpeed;
          f.facing = dir;
        } else {
          f.vx *= Math.pow(0.001, dt);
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
      }
      f.y = GROUND_Y;
      f.vy = 0;
      f.jumpsLeft = 2;
    }
    // Ceiling & Stage bounds
    if (f.y < 140) { f.y = 140; f.vy = Math.max(0, f.vy); }
    f.x = Math.max(STAGE_LEFT + 22, Math.min(STAGE_RIGHT - 22, f.x));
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
        applyDamage(world.fighters[p.owner], opp, p.dmg, p.kbX, p.kbY, p.heavy ? 0.08 : 0.045, p.guardDmg, !!p.heavy);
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

      if (p.life <= 0 || p.x < STAGE_LEFT - 140 || p.x > STAGE_RIGHT + 140) {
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
      if (edge1.attack || edge1.special || edge1.ult) {
        c.p1Power += 6.5;
        spawnParticles(c.x, c.y, world.fighters[0].def.colors.secondary, 4, 300);
        window.AudioFX.clashPulse();
      }
      if (edge2.attack || edge2.special || edge2.ult) {
        c.p1Power -= 6.5;
        spawnParticles(c.x, c.y, world.fighters[1].def.colors.secondary, 4, 300);
        window.AudioFX.clashPulse();
      }
      // Subtle AI tension in non-2P modes
      if (world.fighters[1].isAI && Math.random() < (world.difficulty === "apex" ? 0.32 : world.difficulty === "rival" ? 0.2 : 0.12)) {
        c.p1Power -= 2.9;
      }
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
        applyDamage(winner, loser, 240, 720, -340, 0.14, 60, true);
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
        b.originX = owner.x + owner.facing * 56;
        b.y = owner.y - 76;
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
          applyDamage(owner, opp, b.tickDmg, b.kbX * 0.25, b.kbY * 0.25, 0.02, 8, false);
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

    world.screenFlash = Math.max(0, world.screenFlash - dt * 2.4);
  }

  function updateCamera(dt) {
    const [p1, p2] = world.fighters;
    const midX = (p1.x + p2.x) * 0.5;
    const midY = Math.min(410, (p1.y + p2.y) * 0.5 - 110);
    const dist = Math.abs(p1.x - p2.x);
    const targetZoom = world.clash ? 1.18 : Math.max(0.95, Math.min(1.22, 1.24 - dist / 1650));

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
    if (!world.demo) window.AudioFX.victory();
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

  function step(dt) {
    if (!world || world.paused) return;

    world.time += dt;

    if (world.hitstop > 0) {
      world.hitstop = Math.max(0, world.hitstop - dt);
      updateCamera(dt * 0.25);
      return;
    }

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
          const winner = p1.hp >= p2.hp ? p1 : p2;
          const loser = winner === p1 ? p2 : p1;
          triggerKO(winner, loser);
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

    const [p1, p2] = world.fighters;
    const prev1 = pressed.p1;
    const prev2 = pressed.p2;
    const raw1 = p1.isAI ? updateAI(p1, p2, dt) : inputState.p1;
    const raw2 = p2.isAI ? updateAI(p2, p1, dt) : inputState.p2;

    const edge1 = {};
    const edge2 = {};
    for (const k of Object.keys(raw1)) {
      edge1[k] = raw1[k] && !prev1[k];
      prev1[k] = raw1[k];
      edge2[k] = raw2[k] && !prev2[k];
      prev2[k] = raw2[k];
    }

    updateFighter(p1, p2, raw1, edge1, dt);
    updateFighter(p2, p1, raw2, edge2, dt);

    // Prevent exact body overlap on the ground
    const dx = p2.x - p1.x;
    if (Math.abs(dx) < 38 && Math.abs(p1.y - p2.y) < 70 && p1.state !== "dash" && p2.state !== "dash") {
      const push = (38 - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      p1.x = Math.max(STAGE_LEFT + 22, p1.x - dir * push);
      p2.x = Math.min(STAGE_RIGHT - 22, p2.x + dir * push);
    }

    updateProjectiles(dt);
    updateBeams(dt, edge1, edge2);
    updateVFX(dt);
    updateCamera(dt);

    if (callbacks.onHudUpdate) callbacks.onHudUpdate(world);
  }

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    step(dt);
    if (world && ctx && canvas) {
      window.Renderer.renderWorld(ctx, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1), world);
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

  function setAction(action, isDown, side = "p1") {
    const target = inputState[side];
    if (!target || !(action in target)) return false;
    target[action] = !!isDown;
    return true;
  }

  function mapKey(code, isDown) {
    // P1 PC Keyboard Mapping:
    // WASD Move | Q (Hold) Stamina/Charge | E Block/Parry | Shift Dash/Dodge
    // R ATK 1 (20 EN) | C ATK 2 (35 EN) | Space ATK 3 (55 EN) | F ATK 4 Ultimate (80 EN) | T Evolve
    // (Left Click = Normal Attack, Right Click = Punch / ATK 1)
    switch (code) {
      case "KeyA": inputState.p1.left = isDown; break;
      case "KeyD": inputState.p1.right = isDown; break;
      case "KeyW": inputState.p1.up = isDown; break;
      case "KeyS": inputState.p1.down = isDown; break;
      case "KeyQ": inputState.p1.charge = isDown; break;
      case "KeyE": inputState.p1.block = isDown; break;
      case "ShiftLeft": case "ShiftRight": inputState.p1.dash = isDown; break;
      case "KeyR": inputState.p1.special = isDown; break;
      case "KeyC": inputState.p1.special2 = isDown; break;
      case "Space": inputState.p1.special3 = isDown; break;
      case "KeyF": inputState.p1.ult = isDown; break;
      case "KeyT": inputState.p1.overdrive = isDown; break;
      // P2 keys (2P Local)
      case "ArrowLeft": inputState.p2.left = isDown; break;
      case "ArrowRight": inputState.p2.right = isDown; break;
      case "ArrowUp": inputState.p2.up = isDown; break;
      case "ArrowDown": inputState.p2.down = isDown; break;
      case "KeyJ": inputState.p2.attack = isDown; break;
      case "KeyK": inputState.p2.block = isDown; break;
      case "KeyL": inputState.p2.dash = isDown; break;
      case "KeyU": inputState.p2.charge = isDown; break;
      case "KeyI": inputState.p2.special = isDown; break;
      case "KeyY": inputState.p2.special2 = isDown; break;
      case "KeyN": inputState.p2.special3 = isDown; break;
      case "KeyO": inputState.p2.ult = isDown; break;
      case "KeyP": inputState.p2.overdrive = isDown; break;
    }

    // In single-player modes, let Arrow keys also drive P1 for comfort
    if (world && world.mode !== "versus" && !world.demo) {
      if (code === "ArrowLeft") inputState.p1.left = isDown;
      if (code === "ArrowRight") inputState.p1.right = isDown;
      if (code === "ArrowUp") inputState.p1.up = isDown;
      if (code === "ArrowDown") inputState.p1.down = isDown;
    }
  }

  return {
    init(canvasEl, cbs) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      callbacks = cbs || {};
      resize();
      window.addEventListener("resize", resize);
      window.addEventListener("blur", clearInputs);
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    },
    startDemo() {
      clearInputs();
      const f1 = DATA.FIGHTERS[0] ? DATA.FIGHTERS[0].id : "ignis";
      const f2 = DATA.FIGHTERS[1] ? DATA.FIGHTERS[1].id : f1;
      world = createWorld({ p1Id: f1, p2Id: f2, arenaId: "spire", mode: "quick", demo: true, difficulty: "apex" });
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
      if (world) world.paused = !!flag;
    },
    setDummyMode(m) {
      if (world) world.trainingDummy = m;
    },
    setInputKey(code, isDown) {
      mapKey(code, isDown);
    },
    setAction(action, isDown, side = "p1") {
      return setAction(action, isDown, side);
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
