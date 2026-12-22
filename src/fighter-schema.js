// Canonical v2 Fighter Schema, Validator & window.FighterRegistry (aliases window.CharacterRegistry)
window.FighterRegistry = (() => {
  const base = window.CharacterRegistry;
  if (!base) {
    throw new Error("src/registry.js must load before src/fighter-schema.js");
  }

  const VALID_SPECIAL_TYPES = new Set(["field", "orb", "fan", "boomerang", "shockwave", "wave", "dash_strike", "barrage", "blade_arc","stretch"]);
  const VALID_ULT_TYPES = new Set(["beam", "blink_pillar", "nova", "slash_storm", "directed_strike"]);

  function validateBlueprint(def) {
    const errors = [];
    const warnings = [];
    if (!def || typeof def !== "object") return { valid: false, errors: ["Blueprint must be an object"], warnings };
    if (!def.id || !/^[a-z0-9_]+$/.test(def.id)) errors.push("id must be lowercase snake_case");
    if (!def.name || typeof def.name !== "string") errors.push("Missing name");
    if (!def.colors || !def.colors.primary || !def.colors.secondary || !def.colors.outline) {
      errors.push("Missing required colors (primary, secondary, outline)");
    }
    if (!/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/i.test((def.colors && def.colors.aura) || "")) {
      errors.push("colors.aura must use rgba(r, g, b, a) format");
    }
    if (!Array.isArray(def.combo) || def.combo.length < 2) errors.push("combo must contain at least 2 hits");
    const specials = Array.isArray(def.specials) ? def.specials : (def.special ? [def.special] : []);
    if (specials.length === 0) errors.push("Must define at least 1 special (recommended: 3)");
    specials.forEach((sp, i) => {
      if (!VALID_SPECIAL_TYPES.has(sp.type)) errors.push(`specials[${i}].type invalid: ${sp.type}`);
    });
    if (!def.ult || !VALID_ULT_TYPES.has(def.ult.type)) errors.push(`ult.type invalid: ${def.ult && def.ult.type}`);
    // Permanent standard: escalating energy costs ATK 1 < ATK 2 < ATK 3 < ATK 4 (when 3 specials exist)
    if (specials.length === 3 && def.ult) {
      const c1 = specials[0].cost, c2 = specials[1].cost, c3 = specials[2].cost, c4 = def.ult.cost;
      if (!(c1 < c2 && c2 < c3 && c3 < c4)) {
        errors.push(`Energy cost must escalate strictly (ATK 1 < ATK 2 < ATK 3 < ATK 4), got ${c1} / ${c2} / ${c3} / ${c4}`);
      }
    }
    if (def.ult?.type === "directed_strike") {
      const track = def.ult.cinematic;
      const marks = [track?.release, track?.impact, track?.return, track?.ticks];
      if (!marks.every((n,i) => Number.isInteger(n) && n > (marks[i-1] || 0)) || marks[3] > 300)
        errors.push("Cinematic ticks must ascend from release through impact, return and end");
    }
    for (const move of [...specials, def.ult]) {
      if (!["blade_arc","stretch","directed_strike"].includes(move?.type)) continue;
      if (!["dmg","startup","active","recovery","reach","tolerance","cooldown"].every(k => Number.isFinite(move[k]) && move[k]>0))
        errors.push("Incomplete strike timing, geometry or damage");
      if (move.hits > 1 && (!(move.interval>0) || move.interval*(move.hits-1) >= move.active))
        errors.push("Strike intervals must fit the active window");
    }
    if (!Array.isArray(def.evolutions) || def.evolutions.length < 3) {
      warnings.push("Recommended: 3 evolution stages (Base, Awakened, Apex)");
    }
    if (!def.voice || !Array.isArray(def.voice.lines) || def.voice.lines.length === 0) {
      warnings.push("voice.lines spec is empty");
    }
    return { valid: errors.length === 0, errors, warnings };
  }

  function exportAsScriptModule(def) {
    const clean = JSON.parse(JSON.stringify(def));
    delete clean._normalized;
    return `// Generated Fighter Module for Astral Stick: Apex Brawl\n(function () {\n  const reg = window.FighterRegistry || window.CharacterRegistry;\n  if (!reg) throw new Error("FighterRegistry must load first");\n  reg.register(${JSON.stringify(clean, null, 2)});\n})();\n`;
  }

  function getFoundationalRoster() {
    base.normalizeAll();
    return window.GAME_DATA.FIGHTERS.filter((f) => Array.isArray(f.tags) && f.tags.includes("foundational"));
  }

  return Object.assign({}, base, {
    validateBlueprint,
    exportAsScriptModule,
    getFoundationalRoster,
    VALID_SPECIAL_TYPES: Array.from(VALID_SPECIAL_TYPES),
    VALID_ULT_TYPES: Array.from(VALID_ULT_TYPES),
  });
})();
