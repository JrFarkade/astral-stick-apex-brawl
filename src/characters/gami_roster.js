// The 5 Foundational Colour Fighters of Astral Stick: Apex Brawl
// 100% original IP, zero external assets, classic <script> safe.
// Color rule: main color drives body/clothing/markings; lighter shade drives aura, trails, and transform glow.
(function () {
  const reg = window.FighterRegistry || window.CharacterRegistry;
  if (!reg) throw new Error("FighterRegistry / CharacterRegistry must load before gami_roster.js");

  const FOUNDATIONAL = [
    // 1. KUROGAMI — Black (Darkness, shadows, mysterious energy)
    {
      schemaVersion: 2,
      id: "kurogami",
      name: "KUROGAMI",
      title: "Shadow Sovereign",
      role: "Darkness Assassin",
      element: "shadow",
      summary: "Tall, silent shadow stalker with long reach, piercing void waves, and a crushing eclipse nova.",
      tags: ["foundational", "shadow", "dark", "technical"],
      rarity: "apex",
      productionStatus: "prototype",
      colors: {
        body: "#171717",
        outline: "#777777",
        primary: "#2a2a2e",
        secondary: "#d4d4d8",
        eye: "#e4e4e7",
        accent: "#777777",
        aura: "rgba(119, 119, 119, 0.52)",
        beamCore: "#f4f4f5",
        beamOuter: "#52525b",
      },
      appearance: {
        silhouette: "modular",
        proportions: { scale: 1.08, heightMul: 1.06, torsoLen: 1.06, limbLen: 1.08, limbW: 7.6, torsoW: 11.2, headR: 13, shoulderW: 0.96 },
        eyeStyle: "sharp",
        hair: null,
        headgear: null,
        outfit: { torsoPreset: "dark_collar", primary: "#101012", secondary: "#777777", belt: null },
        accessories: [
          { preset: "torn_cape", anchor: "shoulder", layer: "back", color: "#121214", accent: "#777777" },
        ],
        markings: [],
        weapons: [],
        aura: { style: "shadow_flame", streaks: 7, sparks: false, orbiters: 0 },
        customDrawNotes: "Tall slender Jet Black (#171717) silhouette wreathed in Smoky Silver (#777777) rising shadows.",
      },
      stats: {
        hp: 960, speed: 412, jumpVel: 690, dashSpeed: 1120, dashDuration: 0.155,
        attackMul: 1.04, energyGainMul: 1.15, guardMax: 92,
        display: { power: 86, speed: 90, range: 94, defense: 72 },
      },
      traits: { overdriveArmor: false, overdriveDashCooldown: 0.27, airDash: false, doubleProj: false },
      evolutions: [
        { stage: 0, id: "base", name: "Base", energyCost: 0, drainRate: 0, statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, colorOverrides: {}, auraOverride: null, extraParts: [], moveOverrides: {} },
        { stage: 1, id: "awakened", name: "Nightfall Veil", energyCost: 50, drainRate: 6.0, statMul: { atk: 1.18, speed: 1.12, dash: 1.15, energyGain: 1.12 }, colorOverrides: { outline: "#a1a1aa", eye: "#ffffff" }, auraOverride: { style: "shadow_flame", streaks: 10, sparks: false, orbiters: 2 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#777777" }], moveOverrides: { sp1: { dmg: 86, speed: 1180 } }, transformFx: { vfx: "shadow_burst", zoom: 1.18, flash: 0.42 } },
        { stage: 2, id: "apex", name: "Apex Umbra", energyCost: 85, drainRate: 9.0, statMul: { atk: 1.34, speed: 1.2, dash: 1.22, energyGain: 1.2 }, colorOverrides: { outline: "#e4e4e7", primary: "#3f3f46", eye: "#ffffff" }, auraOverride: { style: "shadow_flame", streaks: 13, sparks: true, orbiters: 4 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#d4d4d8" }, { preset: "wing_blades", anchor: "shoulder", color: "#52525b" }], moveOverrides: { ult: { dmg: 275, radius: 265 } }, transformFx: { vfx: "apex_umbra", zoom: 1.26, flash: 0.65 } },
      ],
      combo: [
        { id: "hit1", name: "Shade Reach", pose: "slash_h", startup: 0.055, active: 0.09, recovery: 0.145, dmg: 32, kbX: 145, kbY: -80, reach: 100, hitY: -68, hitstop: 0.04, guardDmg: 10, energy: 7, lunge: 205, icon: { preset: "slash_h" }, sfx: { recipe: [{ type: "noise", freq: 620, dur: 0.12, vol: 0.1, q: 1.8 }, { type: "tone", wave: "sine", f1: 165, f2: 72, dur: 0.12, vol: 0.08 }] } },
        { id: "hit2", name: "Rift Claw", pose: "slash_arc", startup: 0.065, active: 0.095, recovery: 0.16, dmg: 40, kbX: 180, kbY: -125, reach: 108, hitY: -66, hitstop: 0.05, guardDmg: 12, energy: 8, lunge: 235, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "noise", freq: 540, dur: 0.14, vol: 0.11, q: 1.5 }] } },
        { id: "hit3", name: "Abyss Fang", pose: "heavy_slash", startup: 0.095, active: 0.12, recovery: 0.24, dmg: 74, kbX: 520, kbY: -290, reach: 122, hitY: -62, hitstop: 0.09, guardDmg: 24, energy: 13, lunge: 310, heavy: true, icon: { preset: "slash_h" }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 150, f2: 46, dur: 0.24, vol: 0.15 }, { type: "noise", freq: 440, dur: 0.2, vol: 0.14, q: 1.1 }] } },
      ],
      specials: [
        { slot: 1, id: "sp1", name: "Shadow Lunge", type: "dash_strike", cost: 20, cooldown: 0.6, startup: 0.075, recovery: 0.22, dmg: 64, speed: 1120, reach: 114, kbX: 300, kbY: -130, guardDmg: 15, icon: { preset: "dash_strike" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 520, dur: 0.22, vol: 0.14, q: 1.5 }, { type: "tone", wave: "sawtooth", f1: 190, f2: 60, dur: 0.22, vol: 0.12 }] } },
        { slot: 2, id: "sp2", name: "Gloom Orb", type: "orb", cost: 35, cooldown: 1.4, startup: 0.125, recovery: 0.21, dmg: 96, speed: 800, radius: 28, kbX: 360, kbY: -165, guardDmg: 22, pierce: true, heavy: true, icon: { preset: "orb" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "sine", f1: 140, f2: 52, dur: 0.34, vol: 0.16 }, { type: "noise", freq: 420, dur: 0.26, vol: 0.1, q: 1.1 }] } },
        { slot: 3, id: "sp3", name: "Dusk Crescent", type: "wave", cost: 55, cooldown: 2.8, startup: 0.13, recovery: 0.24, dmg: 138, speed: 880, radius: 42, kbX: 460, kbY: -220, guardDmg: 28, pierce: true, heavy: true, icon: { preset: "wave" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 720, dur: 0.26, vol: 0.16, q: 1.5 }, { type: "tone", wave: "triangle", f1: 220, f2: 78, dur: 0.28, vol: 0.14 }] } },
      ],
      ult: { id: "ult", name: "Silent Eclipse", type: "nova", cost: 80, cooldown: 5.0, startup: 0.24, duration: 0.72, recovery: 0.32, dmg: 255, radius: 245, kbX: 620, kbY: -380, icon: { preset: "nova" }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 110, f2: 34, dur: 0.72, vol: 0.22 }, { type: "noise", freq: 380, dur: 0.65, vol: 0.2, q: 0.7 }] } },
      voice: { status: "spec_only", toneNotes: "Low, whisper-calm, minimal words.", lines: [
        { cue: "select", text: "Silence claims all.", file: null, status: "spec_only" },
        { cue: "special1", text: "Fade.", file: null, status: "spec_only" },
        { cue: "ult", text: "Silent Eclipse.", file: null, status: "spec_only" },
        { cue: "evolve2", text: "Look into the dark.", file: null, status: "spec_only" },
      ]},
    },

    // 2. AKAGAMI — Red (Fire, explosive power, aggression)
    {
      schemaVersion: 2,
      id: "akagami",
      name: "AKAGAMI",
      title: "Crimson Blaze",
      role: "Explosive Fire Brawler",
      element: "fire",
      summary: "Fearless rushdown fighter with flaming fists, fierce combo pressure, and a massive inferno beam.",
      tags: ["foundational", "fire", "brawler", "power"],
      rarity: "apex",
      productionStatus: "prototype",
      colors: {
        body: "#c51f32",
        outline: "#ff7777",
        primary: "#c51f32",
        secondary: "#ff7777",
        eye: "#fff1c1",
        accent: "#ffd166",
        aura: "rgba(255, 119, 119, 0.55)",
        beamCore: "#fff5f5",
        beamOuter: "#c51f32",
      },
      appearance: {
        silhouette: "modular",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9.6, torsoW: 13.5, headR: 13, shoulderW: 1.05 },
        eyeStyle: "fierce",
        hair: { preset: "long_ponytail", color: "#1c1917", highlight: "#ff7777", length: 1.05 },
        headgear: null,
        outfit: { torsoPreset: "wrap_haori", primary: "#1a1414", secondary: "#1a1414", belt: { preset: "sash", color: "#1a1414", tails: 2 } },
        accessories: [
          { preset: "flame_fists", anchor: "hands", layer: "front", color: "#c51f32", accent: "#ffd166" },
        ],
        markings: [
          { preset: "eye_mask", anchor: "head", layer: "front", color: "#171717" },
        ],
        weapons: [],
        aura: { style: "inferno", streaks: 8, sparks: false, orbiters: 0 },
        customDrawNotes: "Crimson Red (#C51F32) brawler with dark eye-mask band, dark waist sash, flaming gauntlets, and Light Scarlet (#FF7777) aura.",
      },
      stats: {
        hp: 1040, speed: 392, jumpVel: 665, dashSpeed: 1010, dashDuration: 0.155,
        attackMul: 1.1, energyGainMul: 1.08, guardMax: 104,
        display: { power: 95, speed: 84, range: 78, defense: 80 },
      },
      traits: { overdriveArmor: true, overdriveDashCooldown: 0.36, airDash: false, doubleProj: false },
      evolutions: [
        { stage: 0, id: "base", name: "Base", energyCost: 0, drainRate: 0, statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, colorOverrides: {}, auraOverride: null, extraParts: [], moveOverrides: {} },
        { stage: 1, id: "awakened", name: "Scarlet Ignition", energyCost: 50, drainRate: 6.2, statMul: { atk: 1.2, speed: 1.12, dash: 1.12, energyGain: 1.12 }, colorOverrides: { outline: "#ffd166", secondary: "#ff9b7a" }, auraOverride: { style: "inferno", streaks: 10, sparks: true, orbiters: 2 }, extraParts: [], moveOverrides: { sp1: { dmg: 94, radius: 30 } }, transformFx: { vfx: "fire_burst", zoom: 1.17, flash: 0.5 } },
        { stage: 2, id: "apex", name: "Apex Inferno", energyCost: 85, drainRate: 9.2, statMul: { atk: 1.35, speed: 1.2, dash: 1.2, energyGain: 1.22 }, colorOverrides: { outline: "#fff3b0", primary: "#ef4444", eye: "#ffffff" }, auraOverride: { style: "inferno", streaks: 14, sparks: true, orbiters: 4 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#ff7777" }], moveOverrides: { ult: { thickness: 76, tickDmg: 34 } }, transformFx: { vfx: "apex_inferno", zoom: 1.25, flash: 0.72 } },
      ],
      combo: [
        { id: "hit1", name: "Blaze Jab", pose: "slash_h", startup: 0.055, active: 0.09, recovery: 0.15, dmg: 38, kbX: 165, kbY: -90, reach: 84, hitY: -66, hitstop: 0.045, guardDmg: 12, energy: 7, lunge: 205, icon: { preset: "attack" }, sfx: { recipe: [{ type: "noise", freq: 980, dur: 0.12, vol: 0.12, q: 0.9 }, { type: "tone", wave: "sawtooth", f1: 240, f2: 88, dur: 0.12, vol: 0.09 }] } },
        { id: "hit2", name: "Cinder Upper", pose: "slash_up", startup: 0.07, active: 0.1, recovery: 0.17, dmg: 48, kbX: 210, kbY: -175, reach: 90, hitY: -68, hitstop: 0.055, guardDmg: 15, energy: 8, lunge: 250, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "noise", freq: 860, dur: 0.14, vol: 0.13, q: 0.8 }] } },
        { id: "hit3", name: "Meteor Hook", pose: "finisher_kick", startup: 0.1, active: 0.125, recovery: 0.27, dmg: 82, kbX: 560, kbY: -320, reach: 102, hitY: -58, hitstop: 0.095, guardDmg: 26, energy: 13, lunge: 325, heavy: true, icon: { preset: "kick" }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 210, f2: 48, dur: 0.24, vol: 0.18 }, { type: "noise", freq: 680, dur: 0.22, vol: 0.18, q: 0.6 }] } },
      ],
      specials: [
        { slot: 1, id: "sp1", name: "Crimson Flare", type: "orb", cost: 20, cooldown: 0.6, startup: 0.11, recovery: 0.2, dmg: 66, speed: 880, radius: 24, kbX: 290, kbY: -130, guardDmg: 16, icon: { preset: "orb" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 860, dur: 0.22, vol: 0.14, q: 0.7 }, { type: "tone", wave: "sawtooth", f1: 300, f2: 110, dur: 0.22, vol: 0.11 }] } },
        { slot: 2, id: "sp2", name: "Blazing Drive", type: "dash_strike", cost: 35, cooldown: 1.4, startup: 0.08, recovery: 0.23, dmg: 102, speed: 1080, reach: 112, kbX: 430, kbY: -210, guardDmg: 26, heavy: true, icon: { preset: "dash_strike" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 920, dur: 0.24, vol: 0.17, q: 0.8 }, { type: "tone", wave: "sawtooth", f1: 260, f2: 75, dur: 0.22, vol: 0.14 }] } },
        { slot: 3, id: "sp3", name: "Ember Ground", type: "shockwave", cost: 55, cooldown: 2.8, startup: 0.14, recovery: 0.26, dmg: 146, speed: 740, radius: 42, ground: true, kbX: 500, kbY: -280, guardDmg: 32, heavy: true, icon: { preset: "shockwave" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 180, f2: 48, dur: 0.36, vol: 0.2 }, { type: "noise", freq: 620, dur: 0.3, vol: 0.18, q: 0.6 }] } },
      ],
      ult: { id: "ult", name: "Crimson Supernova", type: "beam", cost: 80, cooldown: 5.0, startup: 0.26, duration: 0.96, recovery: 0.34, tickDmg: 32, totalTicks: 9, thickness: 64, kbX: 590, kbY: -190, icon: { preset: "beam" }, sfx: { recipe: [{ type: "noise", freq: 720, dur: 0.68, vol: 0.22, q: 0.5 }, { type: "tone", wave: "sawtooth", f1: 220, f2: 58, dur: 0.72, vol: 0.18 }] } },
      voice: { status: "spec_only", toneNotes: "Fierce, loud, fearless energy.", lines: [
        { cue: "select", text: "Turn up the heat!", file: null, status: "spec_only" },
        { cue: "special1", text: "Crimson Flare!", file: null, status: "spec_only" },
        { cue: "ult", text: "Crimson Supernova!", file: null, status: "spec_only" },
        { cue: "evolve2", text: "Unbreakable flame!", file: null, status: "spec_only" },
      ]},
    },

    // 3. SHIROGAMI — White (Light, ice, precision)
    {
      schemaVersion: 2,
      id: "shirogami",
      name: "SHIROGAMI",
      title: "Frost Sovereign",
      role: "Precision Ice Striker",
      element: "frost",
      summary: "Luminous white duelist with sweeping crystalline crest, icy shard fans, and surgical beam precision.",
      tags: ["foundational", "frost", "light", "speed"],
      rarity: "apex",
      productionStatus: "prototype",
      colors: {
        body: "#f2f2f2",
        outline: "#8ad4f5",
        primary: "#bae6fd",
        secondary: "#ddf7ff",
        eye: "#38bdf8",
        accent: "#27272a",
        aura: "rgba(221, 247, 255, 0.58)",
        beamCore: "#ffffff",
        beamOuter: "#7dd3fc",
      },
      appearance: {
        silhouette: "modular",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 8.8, torsoW: 12.6, headR: 13, shoulderW: 1.0 },
        eyeStyle: "sharp",
        hair: { preset: "ice_crest", color: "#f2f2f2", highlight: "#7dd3fc", length: 1.05 },
        headgear: null,
        outfit: { torsoPreset: "dark_collar", primary: "#1f242d", secondary: "#ddf7ff", belt: null },
        accessories: [
          { preset: "torn_cape", anchor: "shoulder", layer: "back", color: "#1c1f26", accent: "#ddf7ff" },
        ],
        markings: [],
        weapons: [],
        aura: { style: "frost_spark", streaks: 7, sparks: true, orbiters: 0 },
        customDrawNotes: "Pure White (#F2F2F2) stickman with crystalline ice-crest hair, dark collar, torn dark mantle, and Ice White (#DDF7FF) spark aura.",
      },
      stats: {
        hp: 960, speed: 418, jumpVel: 695, dashSpeed: 1090, dashDuration: 0.145,
        attackMul: 1.0, energyGainMul: 1.18, guardMax: 96,
        display: { power: 80, speed: 92, range: 88, defense: 74 },
      },
      traits: { overdriveArmor: false, overdriveDashCooldown: 0.28, airDash: false, doubleProj: false },
      evolutions: [
        { stage: 0, id: "base", name: "Base", energyCost: 0, drainRate: 0, statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, colorOverrides: {}, auraOverride: null, extraParts: [], moveOverrides: {} },
        { stage: 1, id: "awakened", name: "Glacial Halo", energyCost: 50, drainRate: 5.8, statMul: { atk: 1.17, speed: 1.14, dash: 1.14, energyGain: 1.16 }, colorOverrides: { outline: "#ddf7ff", eye: "#ffffff" }, auraOverride: { style: "frost_spark", streaks: 10, sparks: true, orbiters: 2 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#ddf7ff" }], moveOverrides: { sp1: { count: 5, dmg: 30 } }, transformFx: { vfx: "frost_burst", zoom: 1.16, flash: 0.52 } },
        { stage: 2, id: "apex", name: "Apex Zero", energyCost: 85, drainRate: 8.8, statMul: { atk: 1.31, speed: 1.22, dash: 1.22, energyGain: 1.25 }, colorOverrides: { outline: "#ffffff", primary: "#ddf7ff", eye: "#38bdf8" }, auraOverride: { style: "apex_storm", streaks: 14, sparks: true, orbiters: 4 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#ffffff" }, { preset: "wing_blades", anchor: "shoulder", color: "#ddf7ff" }], moveOverrides: { ult: { thickness: 68, tickDmg: 31 } }, transformFx: { vfx: "apex_zero", zoom: 1.25, flash: 0.72 } },
      ],
      combo: [
        { id: "hit1", name: "Frost Needle", pose: "slash_h", startup: 0.048, active: 0.085, recovery: 0.135, dmg: 31, kbX: 140, kbY: -75, reach: 92, hitY: -68, hitstop: 0.036, guardDmg: 9, energy: 7, lunge: 215, icon: { preset: "slash_h" }, sfx: { recipe: [{ type: "noise", freq: 2900, dur: 0.08, vol: 0.09, q: 2.2 }, { type: "tone", wave: "sine", f1: 1040, f2: 520, dur: 0.08, vol: 0.06 }] } },
        { id: "hit2", name: "Glacier Arc", pose: "slash_arc", startup: 0.055, active: 0.09, recovery: 0.15, dmg: 38, kbX: 170, kbY: -115, reach: 96, hitY: -66, hitstop: 0.045, guardDmg: 11, energy: 8, lunge: 235, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "tone", wave: "triangle", f1: 1180, f2: 640, dur: 0.1, vol: 0.08 }] } },
        { id: "hit3", name: "Crystal Lance", pose: "heavy_slash", startup: 0.085, active: 0.115, recovery: 0.23, dmg: 68, kbX: 500, kbY: -275, reach: 110, hitY: -62, hitstop: 0.085, guardDmg: 20, energy: 12, lunge: 300, heavy: true, icon: { preset: "dash_strike" }, sfx: { recipe: [{ type: "tone", wave: "triangle", f1: 1320, f2: 420, dur: 0.18, vol: 0.12 }, { type: "noise", freq: 3200, dur: 0.16, vol: 0.11, q: 2.0 }] } },
      ],
      specials: [
        { slot: 1, id: "sp1", name: "Icicle Fan", type: "fan", cost: 20, cooldown: 0.6, startup: 0.1, recovery: 0.19, dmg: 24, speed: 990, radius: 13, count: 3, spread: 0.14, kbX: 160, kbY: -75, guardDmg: 9, icon: { preset: "fan" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "triangle", f1: 1240, f2: 720, dur: 0.18, vol: 0.09 }, { type: "noise", freq: 3400, dur: 0.16, vol: 0.09, q: 2.4 }] } },
        { slot: 2, id: "sp2", name: "Frost Wave", type: "wave", cost: 35, cooldown: 1.4, startup: 0.12, recovery: 0.21, dmg: 94, speed: 880, radius: 34, kbX: 350, kbY: -165, guardDmg: 20, pierce: true, heavy: true, icon: { preset: "wave" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 2600, dur: 0.22, vol: 0.12, q: 2.1 }, { type: "tone", wave: "sine", f1: 880, f2: 1420, dur: 0.2, vol: 0.1 }] } },
        { slot: 3, id: "sp3", name: "Mirror Blink", type: "dash_strike", cost: 55, cooldown: 2.8, startup: 0.075, recovery: 0.24, dmg: 136, speed: 1220, reach: 116, kbX: 460, kbY: -240, guardDmg: 28, heavy: true, icon: { preset: "dash_strike" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "sine", f1: 1480, f2: 420, dur: 0.22, vol: 0.13 }, { type: "noise", freq: 3600, dur: 0.2, vol: 0.13, q: 2.3 }] } },
      ],
      ult: { id: "ult", name: "Absolute Ray", type: "beam", cost: 80, cooldown: 5.0, startup: 0.24, duration: 0.94, recovery: 0.32, tickDmg: 30, totalTicks: 9, thickness: 58, kbX: 560, kbY: -180, icon: { preset: "beam" }, sfx: { recipe: [{ type: "tone", wave: "triangle", f1: 1480, f2: 460, dur: 0.62, vol: 0.14 }, { type: "noise", freq: 2900, dur: 0.56, vol: 0.14, q: 1.8 }] } },
      voice: { status: "spec_only", toneNotes: "Crisp, composed, serene precision.", lines: [
        { cue: "select", text: "Clarity defeats chaos.", file: null, status: "spec_only" },
        { cue: "special1", text: "Shatter.", file: null, status: "spec_only" },
        { cue: "ult", text: "Absolute Ray.", file: null, status: "spec_only" },
        { cue: "evolve2", text: "Zero imperfection.", file: null, status: "spec_only" },
      ]},
    },

    // 4. KIGAMI — Yellow (Lightning, speed, electricity)
    {
      schemaVersion: 2,
      id: "kigami",
      name: "KIGAMI",
      title: "Golden Voltage",
      role: "Lightning Speedster",
      element: "lightning",
      summary: "Hyper-fast golden striker with electrified spiked hair, 4-hit chain combos, and a thunder-drop ultimate.",
      tags: ["foundational", "lightning", "speed", "brawler"],
      rarity: "apex",
      productionStatus: "prototype",
      colors: {
        body: "#e5b323",
        outline: "#fff0a6",
        primary: "#e5b323",
        secondary: "#fff0a6",
        eye: "#ffffff",
        accent: "#f8fafc",
        aura: "rgba(255, 240, 166, 0.56)",
        beamCore: "#ffffff",
        beamOuter: "#e5b323",
      },
      appearance: {
        silhouette: "modular",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9.2, torsoW: 12.8, headR: 13, shoulderW: 1.02 },
        eyeStyle: "sharp",
        hair: { preset: "bolt_spikes", color: "#e5b323", highlight: "#fff0a6", length: 1.05 },
        headgear: null,
        outfit: { torsoPreset: "armored_greaves", primary: "#e5b323", secondary: "#f8fafc", belt: null },
        accessories: [
          { preset: "lightning_fists", anchor: "hands", layer: "front", color: "#e5b323", accent: "#fff0a6" },
        ],
        markings: [],
        weapons: [],
        aura: { style: "gold_volt", streaks: 9, sparks: true, orbiters: 0 },
        customDrawNotes: "Golden Yellow (#E5B323) lightning fighter with jagged spiky hair, crisp white waist armor, crackling fists, and Pale Gold (#FFF0A6) bolts.",
      },
      stats: {
        hp: 935, speed: 446, jumpVel: 705, dashSpeed: 1160, dashDuration: 0.135,
        attackMul: 0.96, energyGainMul: 1.2, guardMax: 90,
        display: { power: 76, speed: 99, range: 76, defense: 66 },
      },
      traits: { overdriveArmor: false, overdriveDashCooldown: 0.22, airDash: false, doubleProj: false },
      evolutions: [
        { stage: 0, id: "base", name: "Base", energyCost: 0, drainRate: 0, statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, colorOverrides: {}, auraOverride: null, extraParts: [], moveOverrides: {} },
        { stage: 1, id: "awakened", name: "Surge Overdrive", energyCost: 50, drainRate: 6.0, statMul: { atk: 1.18, speed: 1.14, dash: 1.16, energyGain: 1.15 }, colorOverrides: { outline: "#ffffff", eye: "#ffffff" }, auraOverride: { style: "gold_volt", streaks: 12, sparks: true, orbiters: 2 }, extraParts: [], moveOverrides: { sp2: { count: 5, dmg: 30 } }, transformFx: { vfx: "volt_burst", zoom: 1.17, flash: 0.55 } },
        { stage: 2, id: "apex", name: "Apex Fulminate", energyCost: 85, drainRate: 9.2, statMul: { atk: 1.32, speed: 1.24, dash: 1.25, energyGain: 1.25 }, colorOverrides: { outline: "#ffffff", primary: "#facc15", secondary: "#ffffff" }, auraOverride: { style: "gold_volt", streaks: 15, sparks: true, orbiters: 4 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#fff0a6" }], moveOverrides: { ult: { dmg: 265, radius: 145 } }, transformFx: { vfx: "apex_volt", zoom: 1.26, flash: 0.74 } },
      ],
      combo: [
        { id: "hit1", name: "Spark Jab", pose: "slash_h", startup: 0.042, active: 0.078, recovery: 0.125, dmg: 26, kbX: 125, kbY: -70, reach: 80, hitY: -68, hitstop: 0.03, guardDmg: 8, energy: 6, lunge: 215, icon: { preset: "attack" }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 920, f2: 280, dur: 0.06, vol: 0.06 }, { type: "noise", freq: 3400, dur: 0.06, vol: 0.09, q: 1.6 }] } },
        { id: "hit2", name: "Static Twin", pose: "slash_arc", startup: 0.048, active: 0.082, recovery: 0.135, dmg: 32, kbX: 145, kbY: -95, reach: 84, hitY: -64, hitstop: 0.036, guardDmg: 9, energy: 7, lunge: 235, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 1120, f2: 320, dur: 0.07, vol: 0.06 }] } },
        { id: "hit3", name: "Bolt Upper", pose: "slash_up", startup: 0.055, active: 0.09, recovery: 0.15, dmg: 38, kbX: 185, kbY: -225, reach: 88, hitY: -72, hitstop: 0.044, guardDmg: 11, energy: 8, lunge: 260, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 860, f2: 1420, dur: 0.09, vol: 0.07 }] } },
        { id: "hit4", name: "Flash Heel", pose: "finisher_kick", startup: 0.08, active: 0.11, recovery: 0.24, dmg: 64, kbX: 490, kbY: -270, reach: 102, hitY: -56, hitstop: 0.08, guardDmg: 19, energy: 12, lunge: 355, heavy: true, icon: { preset: "kick" }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 1420, f2: 160, dur: 0.18, vol: 0.12 }, { type: "noise", freq: 2800, dur: 0.16, vol: 0.14, q: 1.1 }] } },
      ],
      specials: [
        { slot: 1, id: "sp1", name: "Thunder Fan", type: "fan", cost: 20, cooldown: 0.6, startup: 0.095, recovery: 0.18, dmg: 24, speed: 1020, radius: 13, count: 3, spread: 0.14, kbX: 160, kbY: -75, guardDmg: 9, icon: { preset: "fan" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 1320, f2: 240, dur: 0.16, vol: 0.09 }, { type: "noise", freq: 3600, dur: 0.14, vol: 0.1, q: 1.4 }] } },
        { slot: 2, id: "sp2", name: "Volt Barrage", type: "barrage", cost: 35, cooldown: 1.4, startup: 0.11, recovery: 0.2, dmg: 30, speed: 1080, radius: 13, count: 4, kbX: 185, kbY: -90, guardDmg: 10, icon: { preset: "barrage" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 3800, dur: 0.08, vol: 0.1, q: 1.8 }, { type: "noise", freq: 3400, dur: 0.08, vol: 0.1, q: 1.8, delay: 0.06 }] } },
        { slot: 3, id: "sp3", name: "Flash Dash", type: "dash_strike", cost: 55, cooldown: 2.8, startup: 0.065, recovery: 0.23, dmg: 138, speed: 1260, reach: 116, kbX: 470, kbY: -250, guardDmg: 28, heavy: true, icon: { preset: "dash_strike" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 1620, f2: 200, dur: 0.2, vol: 0.14 }, { type: "noise", freq: 3600, dur: 0.18, vol: 0.15, q: 1.2 }] } },
      ],
      ult: { id: "ult", name: "Tempest Strike", type: "blink_pillar", cost: 80, cooldown: 5.0, startup: 0.19, duration: 0.68, recovery: 0.28, dmg: 252, radius: 130, kbX: 290, kbY: -550, icon: { preset: "blink_pillar" }, sfx: { recipe: [{ type: "tone", wave: "square", f1: 1680, f2: 140, dur: 0.44, vol: 0.16 }, { type: "noise", freq: 2400, dur: 0.45, vol: 0.2, q: 0.9 }] } },
      voice: { status: "spec_only", toneNotes: "Energetic, fast-talking, electric confidence.", lines: [
        { cue: "select", text: "Try keeping up!", file: null, status: "spec_only" },
        { cue: "special1", text: "Zapped!", file: null, status: "spec_only" },
        { cue: "ult", text: "Tempest Strike!", file: null, status: "spec_only" },
        { cue: "evolve2", text: "Max voltage!", file: null, status: "spec_only" },
      ]},
    },

    // 5. MIDORIGAMI — Green (Nature, life energy, growth)
    {
      schemaVersion: 2,
      id: "midorigami",
      name: "MIDORIGAMI",
      title: "Emerald Blade",
      role: "Nature Flame Swordsman",
      element: "nature",
      summary: "Patient emerald warrior wreathed in mint flame, wielding a glowing broadsword and boomerang crescents.",
      tags: ["foundational", "nature", "blade", "technical"],
      rarity: "apex",
      productionStatus: "prototype",
      colors: {
        body: "#16864a",
        outline: "#9af2b5",
        primary: "#16864a",
        secondary: "#9af2b5",
        eye: "#e6fff0",
        accent: "#d8fff0",
        aura: "rgba(154, 242, 181, 0.56)",
        beamCore: "#f0fff4",
        beamOuter: "#16864a",
      },
      appearance: {
        silhouette: "modular",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9.2, torsoW: 13, headR: 13.5, shoulderW: 1.0 },
        eyeStyle: "fierce",
        hair: null,
        headgear: null,
        outfit: null,
        accessories: [],
        markings: [],
        weapons: [
          { preset: "flame_sword", anchor: "rHand", length: 62, color: "#e2f5ec", edge: "#9af2b5" },
        ],
        aura: { style: "emerald_flame", streaks: 8, sparks: false, orbiters: 0 },
        customDrawNotes: "Emerald Green (#16864A) flame-wreathed stickman warrior holding a steel broadsword wrapped in Light Mint (#9AF2B5) flame.",
      },
      stats: {
        hp: 1020, speed: 398, jumpVel: 675, dashSpeed: 1030, dashDuration: 0.15,
        attackMul: 1.04, energyGainMul: 1.14, guardMax: 106,
        display: { power: 86, speed: 84, range: 92, defense: 86 },
      },
      traits: { overdriveArmor: false, overdriveDashCooldown: 0.34, airDash: false, doubleProj: false },
      evolutions: [
        { stage: 0, id: "base", name: "Base", energyCost: 0, drainRate: 0, statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, colorOverrides: {}, auraOverride: null, extraParts: [], moveOverrides: {} },
        { stage: 1, id: "awakened", name: "Verdant Flare", energyCost: 50, drainRate: 5.8, statMul: { atk: 1.18, speed: 1.12, dash: 1.12, energyGain: 1.15 }, colorOverrides: { outline: "#d8fff0" }, auraOverride: { style: "emerald_flame", streaks: 10, sparks: false, orbiters: 2 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#9af2b5" }], moveOverrides: { sp1: { dmg: 70, radius: 28 } }, transformFx: { vfx: "nature_burst", zoom: 1.17, flash: 0.46 } },
        { stage: 2, id: "apex", name: "Apex Blossom", energyCost: 85, drainRate: 8.8, statMul: { atk: 1.32, speed: 1.2, dash: 1.2, energyGain: 1.24 }, colorOverrides: { outline: "#ffffff", primary: "#22c55e", eye: "#ffffff" }, auraOverride: { style: "emerald_flame", streaks: 14, sparks: true, orbiters: 4 }, extraParts: [{ preset: "halo_ring", anchor: "back", color: "#d8fff0" }, { preset: "wing_blades", anchor: "shoulder", color: "#9af2b5" }], moveOverrides: { ult: { dmg: 268, radius: 255 } }, transformFx: { vfx: "apex_blossom", zoom: 1.25, flash: 0.68 } },
      ],
      combo: [
        { id: "hit1", name: "Verdant Cut", pose: "slash_h", startup: 0.055, active: 0.09, recovery: 0.145, dmg: 35, kbX: 155, kbY: -85, reach: 94, hitY: -66, hitstop: 0.04, guardDmg: 10, energy: 8, lunge: 205, icon: { preset: "slash_h" }, sfx: { recipe: [{ type: "noise", freq: 1400, dur: 0.11, vol: 0.09, q: 1.5 }, { type: "tone", wave: "triangle", f1: 420, f2: 210, dur: 0.11, vol: 0.07 }] } },
        { id: "hit2", name: "Emerald Arc", pose: "slash_arc", startup: 0.065, active: 0.1, recovery: 0.165, dmg: 44, kbX: 195, kbY: -125, reach: 102, hitY: -64, hitstop: 0.048, guardDmg: 13, energy: 9, lunge: 235, icon: { preset: "slash_arc" }, sfx: { recipe: [{ type: "noise", freq: 1200, dur: 0.12, vol: 0.1, q: 1.2 }] } },
        { id: "hit3", name: "Sylvan Cleave", pose: "heavy_slash", startup: 0.095, active: 0.12, recovery: 0.25, dmg: 74, kbX: 500, kbY: -285, reach: 116, hitY: -60, hitstop: 0.088, guardDmg: 22, energy: 13, lunge: 295, heavy: true, icon: { preset: "slash_h" }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 240, f2: 88, dur: 0.2, vol: 0.14 }, { type: "noise", freq: 1100, dur: 0.18, vol: 0.13, q: 1.0 }] } },
      ],
      specials: [
        { slot: 1, id: "sp1", name: "Emerald Disc", type: "boomerang", cost: 20, cooldown: 0.6, startup: 0.11, recovery: 0.19, dmg: 52, speed: 780, radius: 22, kbX: 200, kbY: -115, guardDmg: 13, icon: { preset: "boomerang" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "triangle", f1: 380, f2: 760, dur: 0.22, vol: 0.1 }, { type: "noise", freq: 1600, dur: 0.2, vol: 0.1, q: 1.3 }] } },
        { slot: 2, id: "sp2", name: "Vine Wave", type: "wave", cost: 35, cooldown: 1.4, startup: 0.12, recovery: 0.21, dmg: 96, speed: 840, radius: 36, kbX: 360, kbY: -165, guardDmg: 22, pierce: true, heavy: true, icon: { preset: "wave" }, vfx: { callout: true }, sfx: { recipe: [{ type: "noise", freq: 1500, dur: 0.22, vol: 0.12, q: 1.4 }, { type: "tone", wave: "triangle", f1: 320, f2: 520, dur: 0.22, vol: 0.1 }] } },
        { slot: 3, id: "sp3", name: "Root Quake", type: "shockwave", cost: 55, cooldown: 2.8, startup: 0.14, recovery: 0.25, dmg: 142, speed: 720, radius: 44, ground: true, kbX: 480, kbY: -280, guardDmg: 30, heavy: true, icon: { preset: "shockwave" }, vfx: { callout: true }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 160, f2: 52, dur: 0.34, vol: 0.18 }, { type: "noise", freq: 920, dur: 0.28, vol: 0.16, q: 0.9 }] } },
      ],
      ult: { id: "ult", name: "Verdant Cataclysm", type: "slash_storm", cost: 80, cooldown: 5.0, startup: 0.24, duration: 0.76, recovery: 0.32, dmg: 256, radius: 240, kbX: 610, kbY: -380, icon: { preset: "slash_storm" }, sfx: { recipe: [{ type: "tone", wave: "sawtooth", f1: 220, f2: 540, dur: 0.36, vol: 0.15 }, { type: "noise", freq: 1100, dur: 0.56, vol: 0.18, q: 0.8, delay: 0.06 }] } },
      voice: { status: "spec_only", toneNotes: "Calm, grounded, strategic determination.", lines: [
        { cue: "select", text: "Patience cuts deepest.", file: null, status: "spec_only" },
        { cue: "special1", text: "Return!", file: null, status: "spec_only" },
        { cue: "ult", text: "Verdant Cataclysm!", file: null, status: "spec_only" },
        { cue: "evolve2", text: "Life unbroken!", file: null, status: "spec_only" },
      ]},
    },
  ];

  // Register foundational 5 at the front so they headline the title duel & roster grid
  for (let i = FOUNDATIONAL.length - 1; i >= 0; i--) {
    const def = reg.normalize(FOUNDATIONAL[i]);
    const list = window.GAME_DATA.FIGHTERS;
    const existing = list.findIndex((x) => x.id === def.id);
    if (existing >= 0) list.splice(existing, 1);
    list.unshift(def);
  }
})();
