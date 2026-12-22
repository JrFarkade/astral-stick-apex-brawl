# Character creation system

This file describes inherited tooling. See [production pipeline](CHARACTER_CREATION_PIPELINE.md) for proposed extensions and [visual direction](CHARACTER_VISUAL_SYSTEM.md) for the five founder palettes.

For new work, see the [combat foundation](COMBAT_FOUNDATION.md) and optional normals fields in [the schema](pipeline/SCHEMA.md). The 30-fighter game resolves Normal 2 and form overrides in both Studio and combat. The ten entries below describe the inherited subset.

Use CHARACTER_PROMPT_TEMPLATE.md for intake and pipeline/SCHEMA.md for the v2 data contract. PROJECT_CONTEXT.md records the active mappings.

## Existing sources

| Source | IDs | Kit |
|---|---|---|
| src/data.js | ignis, volt, titan, kage | One special and one ultimate, normalized at load |
| src/characters/gami_roster.js | kurogami, akagami, shirogami, kigami, midorigami | Three specials and one ultimate each |
| pipeline/specs/kuro_gale/character.spec.json → src/characters/kuro_gale.js | kuro_gale | Three specials and one ultimate |

All ten expose three stages with energy thresholds 0, 50 and 85. The six manifest entries are prototypes. Studio can preview poses, moves, audio and JSON. Applying JSON changes the live preview. Exporting a file does not install it into both pages.

## Approved fighter workflow

1. Define an original silhouette, palette, movement identity, strengths, weaknesses and counterplay. Document at least three originality transformations. Use original or authorized material. Record decisions in reference_notes.md.
2. Copy pipeline/templates/character.spec.template.json into pipeline/specs/<id>/character.spec.json. Use a unique lowercase snake_case ID. Compare with the Kuro Gale example, including asset_manifest.json. Check the live roster for collisions, including built-ins.
3. Define stats, traits, modular parts, rgba aura, Base/Awakened/Apex stages, costs, drain, stat multipliers, colors and move overrides. Confirm each proposed field is consumed by the renderer or engine. A spec alone does not implement a new animation or attack type.
4. Define 2–5 combo steps with pose, startup, active time, recovery, reach, hit height, damage, knockback, hitstop and guard damage. Add three specials and an ultimate with strictly increasing costs. Current modern defaults are 20/35/55/80 energy and 0.6/1.4/2.8/5 seconds cooldown. Melee is free.
5. Choose specials from orb, fan, boomerang, shockwave, wave, dash_strike and barrage. Ultimates support beam, blink_pillar, nova and slash_storm. Verify hit timing and counterplay independently of visuals.
6. Label procedural art, synthesized_recipe sounds, spec_only scripts, missing assets and recorded_file assets accurately. Recorded lines require real paths and matching cues such as special1, evolve1 or ult. Kuro Gale lists nine planned lines and no recordings.

## Validation and integration

Run from the game folder, substituting the intended ID for kuro_gale. The first command is read-only. The second writes the runtime pack, shared manifest and integration.md. Only build during approved work with recoverable copies of affected files. The builder assumes the exact directory depth and can fall back to an empty manifest if parsing fails.

```powershell
node pipeline/tools/validate_character.mjs pipeline/specs/kuro_gale/character.spec.json
node pipeline/tools/build_character_js.mjs pipeline/specs/kuro_gale/character.spec.json
node --check src/characters/kuro_gale.js
```

Review all outputs for lost entries and metadata. Keep generated edits in the source spec. Include the pack once in both index.html and studio.html after the manifest and before consumers. Maintain classic scripts without runtime JSON fetches.

Check roster count, filters, portraits, every stage, move icons and audio in Studio. Then test both player slots, AI, air and ground attacks, guard, cooldowns, transformation drain, KO and rematch in the game. Record failures and evidence before marking a prototype verified.
