# Phase 9 production pipeline

[Existing commands and paths](CHARACTER_CREATION_SYSTEM.md) · [Visual requirements](CHARACTER_VISUAL_SYSTEM.md) · [Animation](ANIMATION_SYSTEM_PLAN.md) · [Cinematics](CINEMATIC_ATTACK_ENGINE.md)

Current combat authoring must check both free normals, the allowed branches, tap and swipe variants of Signature, and Final in every stage. See [the shared rules](COMBAT_FOUNDATION.md) and [schema](pipeline/SCHEMA.md). Keep previously equipped moves accessible through the existing slots.

Keep schema v2 readable. The following is a proposed extension, not a description of current validator coverage. Build the reusable runtime capabilities in Phases 5–8 before locking the authoring format. Do not finalize the five founders until this production process passes.

## From concept to release

|Gate|Authoring output|Reject or return for review when|
|---|---|---|
|Intake|Name, design intent, optional images or video timestamps, ownership and usage notes|Source provenance is unclear or observations and guesses are mixed|
|Original blueprint|Unique ID, role, counterplay, movement and range, three documented originality decisions|Existing silhouette, identity or signature move is reproduced|
|Visual|Front and mirrored lineup, head crop, parts, anchors, three form sheets and palette contrast|Only color separates forms or fighters|
|Motion|Stance, locomotion, reaction and attack clips with timing markers|Contact pose misses the intended target zone or grip detaches|
|Combat|Stats, normal chain, three specials, ultimate, AI profile and each form’s changes|Costs descend, abilities share one behavior or stage overrides break an existing move|
|Presentation|Original move names, individual icon silhouettes, effect and cinematic cue sheets, sound recipes and voice scripts|Missing IDs, placeholder assets presented as delivered, indistinguishable attacks|
|Integration|Validated source spec, provenance manifest, deterministic pack, registry and both HTML entry points|Duplicate ID, unexpected manifest loss or runtime fetch dependency|
|Verification|Studio turnarounds, both player slots, AI, training, reference device and browser evidence|Any unresolved major defect, unlicensed recording or broken fallback|

## Proposed extension fields

|Data location|Contract and consumers|
|---|---|
|appearance|Keep proportions, hair, gear, outfit, accessories, markings, weapons and aura. Add socket offsets, z-order and portrait crop. Renderer and Studio share the same resolver.|
|animations|Named clips and state overrides, normalized joint keys, contact markers, transition limits and permitted mirror behavior. Keep procedural defaults for older fighters.|
|combo, specials and ult|Stable move ID, localization key, role, behavior ID, timing, attack geometry, cost, cooldown, cancel rules, icon, animation, VFX, audio and optional sequence ID.|
|evolutions|Three ordered stages. Resolve immutable base plus stage-specific part replacements, movement, clip, move, aura and audio overrides. Validate each resulting kit independently.|
|presentation|Per-pack tracks for cinematics, effects and sounds keyed by stable IDs. Validate against registered primitives. Do not execute arbitrary scripts from imported JSON.|
|voice and assetManifest|Cue ID, locale, path, status, license, author and fallback. Distinguish generated runtime files, procedural graphics, recipes, scripts and actual recordings.|
|ai|Reaction range, preferred distance, approach, defense, energy reserve and move preferences. Use shared action eligibility.|
|qa|Record spec revision, supported devices, tested scenarios, unresolved issues and reviewer. Keep evidence out of runtime payloads.|

The registry should resolve IDs once on load, cache stage-specific definitions and report field paths for invalid references. Use named handlers for shared behavior. Adding content from existing primitives requires data only. A genuinely new mechanic requires one reviewed reusable handler and tests, with no fighter-name branches.

## Tooling safeguards

The current builder writes files before publication review and parses the old JS manifest using Function with an empty-list fallback. Avoid running it on untrusted input. Introduce a canonical data manifest, schema checks before writes, dry-run diffs and staging output. Fail closed on unreadable manifests, path escape, duplicate IDs or removed groups. Compare generated code against approved sources, including the shared Gami file. Keep script order and file-compatible runtime. Test two consecutive builds for identical output.

Maintain distinct compatibility and publication validation. Older fighters can load with warnings. Publication requires three distinct specials plus ultimate, strictly increasing costs, legal frame windows, valid cue references, monotonic evolution thresholds and truthful asset status. A missing optional recording may use a documented synthesized fallback. A nonexistent recorded_file fails.

For scale, compare each candidate with its closest existing fighter in silhouette, stance, range, combo rhythm, movement, defensive answer, attack shapes and audio motif. Require a human review of similarities. Test 100 lightweight synthetic records for indexing, filtering, selection and memory before expanding production. Use small approved batches with rollback checkpoints.
