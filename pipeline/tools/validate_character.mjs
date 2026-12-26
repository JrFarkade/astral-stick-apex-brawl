#!/usr/bin/env node
// Zero-dependency Character Spec Validator for Astral Stick: Apex Brawl
import fs from "node:fs";
import path from "node:path";

const specPath = process.argv[2];
if (!specPath) {
  console.error("Usage: node validate_character.mjs <path-to-character.spec.json>");
  process.exit(1);
}

const absSpec = path.resolve(specPath);
if (!fs.existsSync(absSpec)) {
  console.error(`File not found: ${absSpec}`);
  process.exit(1);
}

const gameRoot = path.resolve(path.dirname(absSpec), "../../..");
const spec = JSON.parse(fs.readFileSync(absSpec, "utf8"));
const errors = [];
const warnings = [];

const VALID_SPECIAL_TYPES = new Set(["field", "orb", "fan", "boomerang", "shockwave", "wave", "dash_strike", "barrage", "blade_arc","stretch"]);
const VALID_ULT_TYPES = new Set(["beam", "blink_pillar", "nova", "slash_storm", "directed_strike"]);
const VALID_STATUS = new Set(["draft", "spec_only", "prototype", "verified"]);
const VALID_ASSET_STATUS = new Set(["procedural", "synthesized_recipe", "spec_only", "recorded_file", "generated", "missing"]);

if (spec.schemaVersion !== 2) errors.push("schemaVersion must be 2");
if (!spec.id || !/^[a-z0-9_]+$/.test(spec.id)) errors.push("id must be lowercase snake_case");
if (!spec.name || typeof spec.name !== "string") errors.push("Missing name");
if (!spec.role || typeof spec.role !== "string") errors.push("Missing role");
if (!VALID_STATUS.has(spec.productionStatus)) errors.push(`Invalid productionStatus: ${spec.productionStatus}`);

// Originality Gate
if (!spec.inspiration || !Array.isArray(spec.inspiration.originalityTransformations) || spec.inspiration.originalityTransformations.length < 3) {
  errors.push("inspiration.originalityTransformations must list at least 3 original transformations");
}

// Color invariants (guard shield regex expects rgba())
const rgbaRe = /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)$/i;
if (!spec.colors || !spec.colors.primary || !spec.colors.secondary || !spec.colors.outline) {
  errors.push("Missing required colors (primary, secondary, outline)");
} else if (!rgbaRe.test(spec.colors.aura || "")) {
  errors.push(`colors.aura must use rgba(r, g, b, a) format, got: ${spec.colors.aura}`);
}

// Stats bounds
for (const key of ["hp", "speed", "jumpVel", "dashSpeed", "dashDuration", "attackMul", "energyGainMul", "guardMax"]) {
  const val = spec.stats && spec.stats[key];
  if (typeof val !== "number" || !Number.isFinite(val) || val <= 0) {
    errors.push(`stats.${key} must be a positive finite number`);
  }
}

// Evolutions (3 stages normally; 2 when spec explicitly sets twoFormOnly: true)
const expectedForms = spec.twoFormOnly ? 2 : 3;
if (!Array.isArray(spec.evolutions) || spec.evolutions.length !== expectedForms) {
  errors.push(`evolutions must contain exactly ${expectedForms} stages`);
} else {
  let lastCost = -1;
  spec.evolutions.forEach((ev, idx) => {
    if (ev.stage !== idx) errors.push(`evolutions[${idx}].stage must equal ${idx}`);
    if (typeof ev.energyCost !== "number" || ev.energyCost < lastCost || ev.energyCost > 100) {
      errors.push(`evolutions[${idx}].energyCost must ascend within 0..100`);
    }
    lastCost = ev.energyCost;
  });
}

// Combo
if (!Array.isArray(spec.combo) || spec.combo.length < 2 || spec.combo.length > 5) {
  errors.push("combo must contain 2 to 5 attacks");
} else {
  spec.combo.forEach((m, i) => {
    if (!m.name || !m.dmg || !m.reach) errors.push(`combo[${i}] missing name/dmg/reach`);
    if (m.sfx && m.sfx.status === "recorded_file") {
      if (!m.sfx.file || !fs.existsSync(path.join(gameRoot, m.sfx.file))) {
        errors.push(`combo[${i}].sfx marked recorded_file but file missing: ${m.sfx.file}`);
      }
    }
  });
}

// 3 Specials
if (!Array.isArray(spec.specials) || spec.specials.length !== 3) {
  errors.push("specials must contain exactly 3 special abilities");
} else {
  spec.specials.forEach((sp, i) => {
    if (!VALID_SPECIAL_TYPES.has(sp.type)) errors.push(`specials[${i}].type invalid: ${sp.type}`);
    if (typeof sp.cost !== "number" || sp.cost <= 0 || sp.cost > 100) errors.push(`specials[${i}].cost must be 1..100`);
    if (!sp.sfx || !Array.isArray(sp.sfx.recipe) || sp.sfx.recipe.length === 0) {
      warnings.push(`specials[${i}] has no Web Audio synth recipe`);
    }
  });
}

// Ultimate
if (!spec.ult || !VALID_ULT_TYPES.has(spec.ult.type)) {
  errors.push(`ult.type invalid: ${spec.ult && spec.ult.type}`);
} else if (typeof spec.ult.cost !== "number" || spec.ult.cost <= 0 || spec.ult.cost > 100) {
  errors.push("ult.cost must be 1..100");
} else if (Array.isArray(spec.specials) && spec.specials.length === 3) {
  const [c1, c2, c3] = spec.specials.map((s) => s.cost);
  const c4 = spec.ult.cost;
  if (!(c1 < c2 && c2 < c3 && c3 < c4)) {
    errors.push(`Permanent standard violation: energy costs must ascend strictly (ATK 1 < ATK 2 < ATK 3 < ATK 4), got ${c1}/${c2}/${c3}/${c4}`);
  }
}

// Voice honesty checks
if (spec.voice && Array.isArray(spec.voice.lines)) {
  let recordedCount = 0;
  for (const line of spec.voice.lines) {
    if (line.status === "recorded_file") {
      if (!line.file || !fs.existsSync(path.join(gameRoot, line.file))) {
        errors.push(`voice line "${line.cue}" marked recorded_file but file missing: ${line.file}`);
      } else {
        recordedCount++;
      }
    }
  }
  if (spec.voice.status === "recorded_file" && recordedCount < spec.voice.lines.length) {
    errors.push("voice.status is recorded_file, but not all voice lines exist on disk");
  }
}

if (spec.ult?.type === "directed_strike") {
  const track = spec.ult.cinematic;
  const marks = [track?.release, track?.impact, track?.return, track?.ticks];
  if (!marks.every((n,i) => Number.isInteger(n) && n > (marks[i-1] || 0)) || marks[3] > 300)
    errors.push("Cinematic ticks must ascend from release through impact, return and end");
}
for (const move of [...(Array.isArray(spec.specials) ? spec.specials : []), spec.ult]) {
  if (!["blade_arc","stretch","directed_strike"].includes(move?.type)) continue;
  if (!["dmg","startup","active","recovery","reach","tolerance","cooldown"].every(k => Number.isFinite(move[k]) && move[k]>0))
    errors.push("Incomplete strike timing, geometry or damage");
  if (move.hits > 1 && (!(move.interval>0) || move.interval*(move.hits-1) >= move.active))
    errors.push("Strike intervals must fit the active window");
}

// Manifest honesty checks
if (spec.assetManifest && Array.isArray(spec.assetManifest.items)) {
  for (const item of spec.assetManifest.items) {
    if (!VALID_ASSET_STATUS.has(item.status)) {
      errors.push(`assetManifest item "${item.type}" has invalid status: ${item.status}`);
    }
    if ((item.status === "recorded_file" || item.status === "generated") && item.path && !item.path.includes(":")) {
      const target = path.join(gameRoot, item.path);
      if (!fs.existsSync(target)) {
        warnings.push(`assetManifest item "${item.type}" marked ${item.status} but not yet on disk: ${item.path}`);
      }
    }
  }
}

console.log(`Validated: ${spec.id || path.basename(absSpec)} (${spec.name || "unnamed"})`);
if (warnings.length) {
  console.log(`Warnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`Errors (${errors.length}):`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  process.exit(1);
}
console.log("PASS: 0 errors.");
