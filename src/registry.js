// Character Registry & v2 schema normalizer (zero-build, file:// safe)
window.CharacterRegistry = (() => {
  const DATA = window.GAME_DATA;

  function ensureRgba(color, fallback = "rgba(255, 255, 255, 0.45)") {
    if (typeof color !== "string") return fallback;
    const trimmed = color.trim();
    if (/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/i.test(trimmed)) return trimmed;
    if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
      const r = parseInt(trimmed.slice(1, 3), 16);
      const g = parseInt(trimmed.slice(3, 5), 16);
      const b = parseInt(trimmed.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, 0.55)`;
    }
    return fallback;
  }

  function inferLegacyAppearance(def) {
    if (def.appearance && typeof def.appearance === "object") {
      return {
        silhouette: def.appearance.silhouette || def.silhouette || "modular",
        proportions: Object.assign(
          { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9, torsoW: 13, headR: 13, shoulderW: 1.0 },
          def.appearance.proportions || {}
        ),
        eyeStyle: def.appearance.eyeStyle || "sharp",
        hair: def.appearance.hair || null,
        headgear: def.appearance.headgear || null,
        outfit: def.appearance.outfit || null,
        accessories: Array.isArray(def.appearance.accessories) ? def.appearance.accessories : [],
        markings: Array.isArray(def.appearance.markings) ? def.appearance.markings : [],
        weapons: Array.isArray(def.appearance.weapons) ? def.appearance.weapons : [],
        aura: Object.assign({ style: "plasma", streaks: 5, sparks: false, orbiters: 0 }, def.appearance.aura || {}),
        customDrawNotes: def.appearance.customDrawNotes || "",
      };
    }

    const sil = def.silhouette || "solar";
    if (sil === "titan") {
      return {
        silhouette: "titan",
        proportions: { scale: 1.12, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 12, torsoW: 18, headR: 14, shoulderW: 1.15 },
        eyeStyle: "fierce",
        hair: null,
        headgear: { preset: "horns_pair", color: def.colors.secondary },
        outfit: null,
        accessories: [],
        markings: [],
        weapons: [],
        aura: { style: "obsidian", streaks: 5, sparks: false, orbiters: 0 },
        customDrawNotes: "Legacy titan silhouette via drawHeroExtras()",
      };
    }
    if (sil === "storm") {
      return {
        silhouette: "storm",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9, torsoW: 13, headR: 13, shoulderW: 1.0 },
        eyeStyle: "sharp",
        hair: null,
        headgear: null,
        outfit: null,
        accessories: [],
        markings: [],
        weapons: [],
        aura: { style: "electric", streaks: 6, sparks: true, orbiters: 0 },
        customDrawNotes: "Legacy storm silhouette via drawHeroExtras()",
      };
    }
    if (sil === "wraith") {
      return {
        silhouette: "wraith",
        proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9, torsoW: 13, headR: 13, shoulderW: 1.0 },
        eyeStyle: "mask_slit",
        hair: null,
        headgear: null,
        outfit: null,
        accessories: [],
        markings: [],
        weapons: [],
        aura: { style: "void", streaks: 5, sparks: false, orbiters: 0 },
        customDrawNotes: "Legacy wraith silhouette via drawHeroExtras()",
      };
    }
    return {
      silhouette: sil,
      proportions: { scale: 1.0, heightMul: 1.0, torsoLen: 1.0, limbLen: 1.0, limbW: 9, torsoW: 13, headR: 13, shoulderW: 1.0 },
      eyeStyle: "sharp",
      hair: null,
      headgear: null,
      outfit: null,
      accessories: [],
      markings: [],
      weapons: [],
      aura: { style: "flame", streaks: 5, sparks: false, orbiters: 0 },
      customDrawNotes: "Legacy solar silhouette via drawHeroExtras()",
    };
  }

  function inferLegacyTraits(def) {
    if (def.traits && typeof def.traits === "object") {
      return Object.assign(
        { overdriveArmor: false, overdriveDashCooldown: 0.42, airDash: false, doubleProj: false },
        def.traits
      );
    }
    return {
      overdriveArmor: def.id === "titan",
      overdriveDashCooldown: def.id === "volt" ? 0.24 : 0.42,
      airDash: false,
      doubleProj: false,
    };
  }

  function inferEvolutions(def) {
    if (Array.isArray(def.evolutions) && def.evolutions.length >= 2) {
      return def.evolutions.map((ev, idx) => Object.assign({
        stage: idx,
        id: idx === 0 ? "base" : idx === 1 ? "awakened" : "apex",
        name: ev.name || (idx === 0 ? "Base" : idx === 1 ? "Awakened" : "Apex"),
        energyCost: ev.energyCost ?? (idx === 0 ? 0 : idx === 1 ? 50 : 85),
        drainRate: ev.drainRate ?? (idx === 0 ? 0 : idx === 1 ? 6.0 : 9.0),
        statMul: Object.assign({ atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 }, ev.statMul || {}),
        colorOverrides: ev.colorOverrides || {},
        auraOverride: ev.auraOverride || null,
        extraParts: Array.isArray(ev.extraParts) ? ev.extraParts : [],
        moveOverrides: ev.moveOverrides || {},
        transformFx: ev.transformFx || null,
      }, ev));
    }

    const baseName = def.overdriveName || `${def.name} Surge`;
    return [
      {
        stage: 0,
        id: "base",
        name: "Base",
        energyCost: 0,
        drainRate: 0,
        statMul: { atk: 1.0, speed: 1.0, dash: 1.0, energyGain: 1.0 },
        colorOverrides: {},
        auraOverride: null,
        extraParts: [],
        moveOverrides: {},
        transformFx: null,
      },
      {
        stage: 1,
        id: "awakened",
        name: baseName,
        energyCost: 50,
        drainRate: 6.5,
        statMul: { atk: 1.22, speed: 1.18, dash: 1.18, energyGain: 1.1 },
        colorOverrides: { outline: "#fff7cc" },
        auraOverride: { style: (def.appearance && def.appearance.aura && def.appearance.aura.style) || (def.id === "volt" ? "electric" : "plasma"), streaks: 8, sparks: true, orbiters: 0 },
        extraParts: [],
        moveOverrides: {},
        transformFx: { vfx: "stage_burst", zoom: 1.16, flash: 0.45 },
      },
      {
        stage: 2,
        id: "apex",
        name: `Apex ${def.name}`,
        energyCost: 85,
        drainRate: 9.5,
        statMul: { atk: 1.34, speed: 1.24, dash: 1.24, energyGain: 1.2 },
        colorOverrides: { outline: "#ffffff", eye: "#ffffff" },
        auraOverride: { style: "apex_storm", streaks: 12, sparks: true, orbiters: 3 },
        extraParts: [{ preset: "halo_ring", anchor: "back", color: def.colors.secondary }],
        moveOverrides: {},
        transformFx: { vfx: "apex_ascend", zoom: 1.24, flash: 0.65 },
      },
    ];
  }

  function normalizeSpecials(def) {
    if (Array.isArray(def.specials) && def.specials.length > 0) {
      return def.specials.map((sp, idx) => Object.assign({
        slot: sp.slot || idx + 1,
        id: sp.id || `sp${idx + 1}`,
        name: sp.name || (idx === 0 ? def.specialName : `Special ${idx + 1}`),
        icon: sp.icon || { kind: "procedural", preset: sp.type || "orb", status: "procedural" },
        vfx: sp.vfx || { preset: sp.type || "orb", color: def.colors.primary, scale: 1.0, callout: true },
        sfx: sp.sfx || null,
      }, sp));
    }
    if (def.special) {
      return [Object.assign({
        slot: 1,
        id: "sp1",
        name: def.specialName || "Special",
        icon: { kind: "procedural", preset: def.special.type || "orb", status: "procedural" },
        vfx: { preset: def.special.type || "orb", color: def.colors.primary, scale: 1.0, callout: false },
        sfx: null,
      }, def.special)];
    }
    return [];
  }

  function normalize(def) {
    if (!def || !def.id) throw new Error("Character definition missing required id");
    def.schemaVersion = def.schemaVersion || 1;
    def.colors = Object.assign({
      body: "#14141c",
      outline: "#ffffff",
      primary: "#38bdf8",
      secondary: "#e0f2fe",
      eye: "#ffffff",
      accent: "#ffd166",
      aura: "rgba(56, 189, 248, 0.55)",
      beamCore: "#ffffff",
      beamOuter: "#38bdf8",
    }, def.colors || {});
    def.colors.aura = ensureRgba(def.colors.aura, ensureRgba(def.colors.primary));
    if (!def.colors.accent) def.colors.accent = def.colors.secondary;

    def.tags = Array.isArray(def.tags) ? def.tags : [String(def.role || "fighter").toLowerCase().split(" ")[0]];
    def.title = def.title || def.role || "Arena Fighter";
    def.rarity = def.rarity || "standard";
    def.productionStatus = def.productionStatus || (def.schemaVersion >= 2 ? "prototype" : "verified");
    def.appearance = inferLegacyAppearance(def);
    def.traits = inferLegacyTraits(def);
    def.isFemale = Boolean(def.isFemale);
    def.characterGroup = def.characterGroup || (/luffy/i.test(def.id || "") || /luffy/i.test(def.name || "") ? "luffy" : null);
    def.evolutions = inferEvolutions(def);
    def.specials = normalizeSpecials(def);

    // Keep backward-compatible singular aliases
    if (!def.special && def.specials[0]) def.special = def.specials[0];
    if (!def.specialName && def.specials[0]) def.specialName = def.specials[0].name;
    if (!def.overdriveName && def.evolutions[1]) def.overdriveName = def.evolutions[1].name;
    if (!def.ultName && def.ult && def.ult.name) def.ultName = def.ult.name;
    if (!def.silhouette) def.silhouette = def.appearance.silhouette || "modular";

    if (def.ult) {
      def.ult.name = def.ult.name || def.ultName || "Ultimate";
      def.ult.icon = def.ult.icon || { kind: "procedural", preset: def.ult.type || "beam", status: "procedural" };
      def.ult.vfx = def.ult.vfx || { preset: def.ult.type || "beam", color: def.colors.primary, scale: 1.0, callout: true };
    }
    if (Array.isArray(def.combo)) {
      def.combo = def.combo.map((mv, i) => Object.assign({
        id: mv.id || `hit${i + 1}`,
        icon: mv.icon || { kind: "procedural", preset: mv.heavy ? "kick" : "slash_h", status: "procedural" },
        vfx: mv.vfx || { preset: mv.heavy ? "heavy_arc" : "slash", color: def.colors.secondary, scale: 1.0, callout: false },
      }, mv));
    }
    def.voice = def.voice || { status: "missing", toneNotes: "", lines: [] };
    def._normalized = true;
    return def;
  }

  function register(def) {
    const normalized = normalize(def);
    const idx = DATA.FIGHTERS.findIndex((f) => f.id === normalized.id);
    if (idx >= 0) DATA.FIGHTERS[idx] = normalized;
    else DATA.FIGHTERS.push(normalized);
    return normalized;
  }

  function normalizeAll() {
    for (let i = 0; i < DATA.FIGHTERS.length; i++) {
      if (!DATA.FIGHTERS[i]._normalized) normalize(DATA.FIGHTERS[i]);
    }
    return DATA.FIGHTERS;
  }

  function getById(id) {
    normalizeAll();
    return DATA.FIGHTERS.find((f) => f.id === id) || DATA.FIGHTERS[0];
  }

  function getEvolution(def, stage = 0) {
    if (!def._normalized) normalize(def);
    const evs = def.evolutions;
    const clamped = Math.max(0, Math.min(evs.length - 1, stage | 0));
    return evs[clamped];
  }

  function resolveColors(def, stage = 0) {
    const ev = getEvolution(def, stage);
    if (!ev || !ev.colorOverrides || Object.keys(ev.colorOverrides).length === 0) return def.colors;
    const merged = Object.assign({}, def.colors, ev.colorOverrides);
    merged.aura = ensureRgba(merged.aura, def.colors.aura);
    return merged;
  }

  function resolveAura(def, stage = 0) {
    const baseAura = (def.appearance && def.appearance.aura) || { style: "plasma", streaks: 5, sparks: false, orbiters: 0 };
    const ev = getEvolution(def, stage);
    if (!ev || !ev.auraOverride) return baseAura;
    return Object.assign({}, baseAura, ev.auraOverride);
  }

  function getSpecial(def, slotIndex = 0, stage = 0) {
    if (!def._normalized) normalize(def);
    const sp = def.specials[slotIndex];
    if (!sp) return null;
    const ev = getEvolution(def, stage);
    const ov = ev && ev.moveOverrides && (ev.moveOverrides[sp.id] || ev.moveOverrides[`special${slotIndex + 1}`]);
    return ov ? Object.assign({}, sp, ov) : sp;
  }

  function getUlt(def, stage = 0) {
    if (!def._normalized) normalize(def);
    const ult = def.ult;
    if (!ult) return null;
    const ev = getEvolution(def, stage);
    const ov = ev && ev.moveOverrides && ev.moveOverrides.ult;
    return ov ? Object.assign({}, ult, ov) : ult;
  }

  function getAllTags() {
    normalizeAll();
    const counts = new Map();
    for (const f of DATA.FIGHTERS) {
      for (const t of f.tags || []) {
        const key = String(t).toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
  }

  function filter({ query = "", tag = "all" } = {}) {
    normalizeAll();
    const q = query.trim().toLowerCase();
    const t = String(tag || "all").toLowerCase();
    return DATA.FIGHTERS.filter((f) => {
      if (t !== "all" && !(f.tags || []).some((x) => String(x).toLowerCase() === t)) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.role.toLowerCase().includes(q) ||
        (f.title || "").toLowerCase().includes(q) ||
        (f.tags || []).some((x) => String(x).toLowerCase().includes(q))
      );
    });
  }

  function validateLite(def) {
    const errors = [];
    if (!def || typeof def !== "object") return ["Definition is not an object"];
    if (!def.id || !/^[a-z0-9_]+$/.test(def.id)) errors.push("Invalid or missing snake_case id");
    if (!def.name) errors.push("Missing name");
    if (!def.colors || !def.colors.primary || !def.colors.secondary) errors.push("Missing colors.primary/secondary");
    if (!Array.isArray(def.combo) || def.combo.length === 0) errors.push("Missing combo moves");
    if ((!Array.isArray(def.specials) || def.specials.length === 0) && !def.special) errors.push("Missing specials/special");
    if (!def.ult || !def.ult.type) errors.push("Missing ult.type");
    return errors;
  }

  // Auto-normalize built-in roster on load
  normalizeAll();

  return {
    normalize,
    normalizeAll,
    register,
    getById,
    getEvolution,
    resolveColors,
    resolveAura,
    getSpecial,
    getUlt,
    getAllTags,
    filter,
    validateLite,
    ensureRgba,
  };
})();
